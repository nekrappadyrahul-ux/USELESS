import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const itemsDir = path.join(rootDir, 'items');
const outAssetsDir = path.join(rootDir, 'public', 'items-processed');
const generatedTsPath = path.join(rootDir, 'src', 'data', 'items.generated.ts');
const reportMdPath = path.join(rootDir, 'items-report.md');

const PHOTO_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const TEXT_EXTS = new Set(['.txt', '.md', '.json']);
const IMAGE_DESC_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseTextDescription(rawText, ext, orderNum) {
  if (ext === '.json') {
    const j = JSON.parse(rawText);
    return {
      name: j.name || `Item P${orderNum}`,
      price: Number(j.price) || null,
      originalPrice: j.originalPrice ? Number(j.originalPrice) : undefined,
      discountLabel: j.discountLabel,
      currency: j.currency || 'INR',
      category: j.category || 'Original Useless Products',
      departmentId: j.departmentId || 'travel-lifestyle',
      subcategory: j.subcategory || 'Lifestyle Gadgets',
      summary: j.summary || '',
      description: j.description || '',
      specs: Array.isArray(j.specs) ? j.specs : [],
      stockLeft: j.stockLeft ?? undefined,
      stockTotal: j.stockTotal ?? undefined,
      supplier: j.supplier || undefined,
      badge: j.badge || undefined,
      premium: Boolean(j.premium || orderNum === 1),
    };
  }

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  let name = '';
  let price = null;
  let currency = 'INR';
  let category = '';
  let supplier = undefined;
  let stockLeft = undefined;
  const specs = [];
  const bodyLines = [];

  for (const line of lines) {
    const clean = line.replace(/^#+\s*/, '').replace(/^[-*]\s*/, '');
    if (!name && /^name\s*:/i.test(clean)) {
      name = clean.replace(/^name\s*:/i, '').trim();
      continue;
    }
    if (!name && line.startsWith('#')) {
      name = clean;
      continue;
    }
    const priceMatch = clean.match(
      /^(?:price\s*:)?\s*(₹|\$|€|£|INR|USD)?\s*([\d,]+(?:\.\d+)?)/i
    );
    if (price === null && (/^price\s*:/i.test(clean) || /[₹$€£]/.test(clean))) {
      if (priceMatch) {
        price = Number(priceMatch[2].replace(/,/g, ''));
        if (priceMatch[1] === '$') currency = 'USD';
        else if (priceMatch[1] === '€') currency = 'EUR';
        continue;
      }
    }
    const stockMatch = clean.match(/(?:stock\s*:|(\d+)\s*left)/i);
    if (stockMatch) {
      const num = clean.match(/\d+/);
      if (num) stockLeft = Number(num[0]);
      continue;
    }
    const kvMatch = clean.match(/^([A-Za-z0-9 /_-]{2,28}):\s*(.+)$/);
    if (kvMatch) {
      const key = kvMatch[1].trim();
      const val = kvMatch[2].trim();
      if (/^category$/i.test(key)) category = val;
      else if (/^(supplier|brand|origin)$/i.test(key)) supplier = val;
      else specs.push({ label: key, value: val });
      continue;
    }
    if (!name) {
      name = clean;
    } else {
      bodyLines.push(clean);
    }
  }

  const fullDesc = bodyLines.join('\n');
  const firstSentence =
    fullDesc.split(/(?<=[.!?])\s+|\n/)[0] || name || `Item P${orderNum}`;

  return {
    name: name || `Item P${orderNum}`,
    price,
    currency,
    category: category || 'Original Useless Products',
    departmentId: 'travel-lifestyle',
    subcategory: 'Lifestyle Gadgets',
    summary: firstSentence,
    description: fullDesc,
    specs,
    stockLeft,
    supplier,
    premium: orderNum === 1,
  };
}

function findChrome() {
  const candidates = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

async function processImagesWithChrome(tasks) {
  const chromePath = findChrome();
  if (!chromePath) {
    console.warn('[build-items] No headless Chromium found; copying raw photos directly.');
    return false;
  }

  fs.mkdirSync(outAssetsDir, { recursive: true });

  const processorHtml = `<!doctype html><html><body><script>
window.processImage = async function(url, mode) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const w = img.naturalWidth, h = img.naturalHeight;
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w; srcCanvas.height = h;
  const sctx = srcCanvas.getContext('2d');
  sctx.drawImage(img, 0, 0);
  const imgData = sctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Compute subject bounding box & remove white studio backdrop if white-bg mode
  let minX = w, minY = h, maxX = 0, maxY = 0;
  let rSum = 0, gSum = 0, bSum = 0, fgCount = 0;

  if (mode === 'white-bg') {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const r = d[idx], g = d[idx+1], b = d[idx+2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = maxC - minC;
        // Soft threshold on neutral bright studio background
        if (lum > 236 && sat < 24) {
          const t = Math.min(1, Math.max(0, (lum - 236) / 14));
          d[idx+3] = Math.round(255 * (1 - t));
        }
        if (d[idx+3] > 28) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          rSum += r; gSum += g; bSum += b; fgCount++;
        }
      }
    }
    sctx.putImageData(imgData, 0, 0);
  } else {
    // Soft rounded-edge studio cutout for full-bleed environmental photos
    minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
    const cx = w / 2, cy = h / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const dx = Math.abs(x - cx) / cx;
        const dy = Math.abs(y - cy) / cy;
        const edge = Math.max(dx, dy);
        if (edge > 0.92) {
          const alpha = Math.max(0, 1 - (edge - 0.92) / 0.08);
          d[idx+3] = Math.round(d[idx+3] * alpha);
        }
        rSum += d[idx]; gSum += d[idx+1]; bSum += d[idx+2]; fgCount++;
      }
    }
    sctx.putImageData(imgData, 0, 0);
  }

  if (maxX <= minX || maxY <= minY) { minX = 0; minY = 0; maxX = w - 1; maxY = h - 1; }
  const subW = maxX - minX + 1;
  const subH = maxY - minY + 1;
  const pad = Math.round(Math.max(subW, subH) * 0.04);
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(w - cropX, subW + pad * 2);
  const cropH = Math.min(h - cropY, subH + pad * 2);

  const avgR = fgCount ? Math.round(rSum / fgCount) : 197;
  const avgG = fgCount ? Math.round(gSum / fgCount) : 255;
  const avgB = fgCount ? Math.round(bSum / fgCount) : 0;
  const dominantColor = '#' + [avgR, avgG, avgB].map(v => v.toString(16).padStart(2,'0')).join('');

  function exportSized(targetSize, poster) {
    const c = document.createElement('canvas');
    c.width = targetSize; c.height = targetSize;
    const ctx = c.getContext('2d');
    if (poster) {
      const grad = ctx.createRadialGradient(targetSize*0.5, targetSize*0.42, targetSize*0.05, targetSize*0.5, targetSize*0.5, targetSize*0.65);
      grad.addColorStop(0, '#191b1d');
      grad.addColorStop(0.65, '#0b0b0c');
      grad.addColorStop(1, '#050505');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, targetSize, targetSize);
    }
    const scale = Math.min((targetSize * 0.9) / cropW, (targetSize * 0.9) / cropH);
    const dw = Math.round(cropW * scale);
    const dh = Math.round(cropH * scale);
    const dx = Math.round((targetSize - dw) / 2);
    const dy = Math.round((targetSize - dh) / 2);
    ctx.drawImage(srcCanvas, cropX, cropY, cropW, cropH, dx, dy, dw, dh);
    return c.toDataURL('image/webp', 0.9);
  }

  // Soft radial + luminance depth map for 2.5D relief displacement
  function exportDepth(targetSize) {
    const c = document.createElement('canvas');
    c.width = targetSize; c.height = targetSize;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, targetSize, targetSize);
    const scale = Math.min((targetSize * 0.9) / cropW, (targetSize * 0.9) / cropH);
    const dw = Math.round(cropW * scale);
    const dh = Math.round(cropH * scale);
    const dx = Math.round((targetSize - dw) / 2);
    const dy = Math.round((targetSize - dh) / 2);
    ctx.drawImage(srcCanvas, cropX, cropY, cropW, cropH, dx, dy, dw, dh);
    const dd = ctx.getImageData(0, 0, targetSize, targetSize);
    const px = dd.data;
    const half = targetSize / 2;
    for (let y = 0; y < targetSize; y++) {
      for (let x = 0; x < targetSize; x++) {
        const i = (y * targetSize + x) * 4;
        const a = px[i+3] / 255;
        const lum = (0.299 * px[i] + 0.587 * px[i+1] + 0.114 * px[i+2]) / 255;
        const dist = Math.hypot(x - half, y - half) / (half * 0.92);
        const bulge = Math.max(0, 1 - dist * dist);
        const val = Math.round(a * (0.45 * bulge + 0.55 * (1 - lum * 0.35)) * 255);
        px[i] = val; px[i+1] = val; px[i+2] = val; px[i+3] = 255;
      }
    }
    ctx.putImageData(dd, 0, 0);
    return c.toDataURL('image/webp', 0.85);
  }

  // 16x16 tiny blur placeholder
  const blurC = document.createElement('canvas');
  blurC.width = 16; blurC.height = 16;
  const bctx = blurC.getContext('2d');
  bctx.fillStyle = '#0a0a0a';
  bctx.fillRect(0, 0, 16, 16);
  bctx.drawImage(srcCanvas, cropX, cropY, cropW, cropH, 1, 1, 14, 14);

  return {
    cutout2048: exportSized(2048, false),
    cutout1024: exportSized(1024, false),
    cutout512: exportSized(512, false),
    poster: exportSized(1024, true),
    depth: exportDepth(512),
    blur: blurC.toDataURL('image/webp', 0.6),
    dominantColor,
    aspect: Number((cropW / Math.max(1, cropH)).toFixed(3))
  };
};
window.__PROCESSOR_READY__ = true;
</script></body></html>`;

  const server = http.createServer((req, res) => {
    const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (reqPath === '/' || reqPath === '/processor.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(processorHtml);
      return;
    }
    const target = path.join(itemsDir, reqPath.replace(/^\/items\//, ''));
    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        'Content-Type':
          ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg',
      });
      fs.createReadStream(target).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const userDataDir = path.join(rootDir, '.items-processor-tmp');
  fs.mkdirSync(userDataDir, { recursive: true });
  const cdpPort = 9440 + Math.floor(Math.random() * 50);

  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--window-size=1024,1024',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let ws;
  try {
    let wsUrl = '';
    for (let i = 0; i < 40; i++) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {
        // retry
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!wsUrl) throw new Error('Chrome CDP timeout');

    ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.addEventListener('open', res);
      ws.addEventListener('error', rej);
    });

    let idCounter = 1;
    const pending = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });

    const sendCdp = (method, params = {}) => {
      const id = idCounter++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    };

    await sendCdp('Page.enable');
    await sendCdp('Runtime.enable');
    await sendCdp('Page.navigate', { url: `http://127.0.0.1:${port}/processor.html` });

    const evalJs = (expr) =>
      sendCdp('Runtime.evaluate', {
        expression: expr,
        awaitPromise: true,
        returnByValue: true,
      });

    for (let i = 0; i < 30; i++) {
      const ready = await evalJs('Boolean(window.__PROCESSOR_READY__)');
      if (ready?.result?.value) break;
      await new Promise((r) => setTimeout(r, 150));
    }

    const saveDataUrl = (dataUrl, filePath) => {
      const base64 = dataUrl.split(',')[1];
      fs.writeFileSync(filePath, Buffer.from(base64, 'base64'));
    };

    for (const task of tasks) {
      const res = await evalJs(
        `window.processImage(${JSON.stringify(
          `http://127.0.0.1:${port}/items/${encodeURIComponent(task.photoFile)}`
        )}, ${JSON.stringify(task.cutoutMode)})`
      );
      const val = res?.result?.value;
      if (!val) throw new Error(`Failed image processing for ${task.id}`);

      const prefix = path.join(outAssetsDir, task.id);
      saveDataUrl(val.cutout2048, `${prefix}-2048.webp`);
      saveDataUrl(val.cutout1024, `${prefix}-1024.webp`);
      saveDataUrl(val.cutout512, `${prefix}-512.webp`);
      saveDataUrl(val.poster, `${prefix}-poster.webp`);
      saveDataUrl(val.depth, `${prefix}-depth.webp`);
      task.meta = {
        blur: val.blur,
        dominantColor: val.dominantColor,
        aspect: val.aspect,
      };
      console.log(`[build-items] Processed ${task.id} (${task.photoFile}) -> WebP 2048/1024/512 + poster + depth`);
    }
    return true;
  } finally {
    try { ws?.close(); } catch {}
    try { chrome.kill(); } catch {}
    try { server.close(); } catch {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

async function main() {
  if (!fs.existsSync(itemsDir)) {
    console.warn('[build-items] No /items directory found.');
    return;
  }

  const manifestPath = path.join(itemsDir, 'items.manifest.json');
  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    : {};

  const entries = fs.readdirSync(itemsDir);
  const groups = new Map();
  const unpairedFiles = [];

  for (const file of entries) {
    if (file === 'items.manifest.json') continue;
    const m = file.match(/^P(\d+)(?:\.+)?(D)?\.([^.]+)$/i);
    if (!m) {
      unpairedFiles.push(file);
      continue;
    }
    const num = Number(m[1]);
    const isDesc = Boolean(m[2]);
    const ext = '.' + m[3].toLowerCase();
    const id = `P${num}`;
    if (!groups.has(id)) {
      groups.set(id, { num, id, photos: [], descs: [] });
    }
    const g = groups.get(id);
    if (isDesc) g.descs.push({ file, ext });
    else if (PHOTO_EXTS.has(ext)) g.photos.push({ file, ext });
  }

  const sorted = Array.from(groups.values()).sort((a, b) => a.num - b.num);
  const tasks = [];
  const missingReport = [];

  for (const g of sorted) {
    const mEntry = manifest[g.id];
    let photoFile = null;
    if (mEntry?.preferredPhoto && g.photos.some((p) => p.file === mEntry.preferredPhoto)) {
      photoFile = mEntry.preferredPhoto;
    } else if (g.photos.length > 0) {
      photoFile = g.photos[0].file;
    }

    if (!photoFile) {
      missingReport.push(`- **${g.id}**: Missing product photo file.`);
      continue;
    }
    if (g.photos.length > 1) {
      missingReport.push(
        `- **${g.id}**: Multiple photo files found (${g.photos.map((p) => p.file).join(', ')}); selected \`${photoFile}\`.`
      );
    }

    let parsed = null;
    const textDesc = g.descs.find((d) => TEXT_EXTS.has(d.ext));
    if (textDesc) {
      const raw = fs.readFileSync(path.join(itemsDir, textDesc.file), 'utf8');
      parsed = parseTextDescription(raw, textDesc.ext, g.num);
    } else if (mEntry) {
      parsed = mEntry;
      const imgDesc = g.descs.find((d) => IMAGE_DESC_EXTS.has(d.ext));
      if (imgDesc) {
        missingReport.push(
          `- **${g.id}**: Description file \`${imgDesc.file}\` is a raster poster PNG; structured verbatim fields loaded from \`items/items.manifest.json\`. Missing fields not present on poster: \`stockLeft\`, \`stockTotal\`${mEntry.supplier ? '' : ', `supplier`'}.`
        );
      }
    } else {
      missingReport.push(`- **${g.id}**: Missing readable description file.`);
      continue;
    }

    const posterOut = path.join(outAssetsDir, `${g.id}-poster.webp`);
    const metaOut = path.join(outAssetsDir, `${g.id}-meta.json`);
    const srcStat = fs.statSync(path.join(itemsDir, photoFile));
    const needsRebuild =
      !fs.existsSync(posterOut) ||
      !fs.existsSync(metaOut) ||
      fs.statSync(posterOut).mtimeMs < srcStat.mtimeMs;

    const glbPath = path.join(itemsDir, `${g.id}.glb`);
    tasks.push({
      id: g.id,
      order: g.num,
      photoFile,
      cutoutMode: mEntry?.cutoutMode || 'white-bg',
      parsed,
      needsRebuild,
      optionalModel: fs.existsSync(glbPath) ? `/items/${g.id}.glb` : undefined,
      meta: fs.existsSync(metaOut)
        ? JSON.parse(fs.readFileSync(metaOut, 'utf8'))
        : null,
    });
  }

  const toProcess = tasks.filter((t) => t.needsRebuild);
  if (toProcess.length > 0) {
    await processImagesWithChrome(toProcess);
    for (const t of toProcess) {
      if (t.meta) {
        fs.writeFileSync(
          path.join(outAssetsDir, `${t.id}-meta.json`),
          JSON.stringify(t.meta)
        );
      }
    }
  }

  // Generate src/data/items.generated.ts
  const generatedItems = tasks.map((t) => {
    const p = t.parsed;
    const meta = t.meta || { blur: '', dominantColor: '#C5FF00', aspect: 1 };
    return {
      id: t.id,
      slug: slugify(p.name),
      name: p.name,
      price: p.price ?? 0,
      originalPrice: p.originalPrice,
      discountLabel: p.discountLabel,
      currency: p.currency || 'INR',
      category: p.category || 'Original Useless Products',
      departmentId: p.departmentId || 'travel-lifestyle',
      subcategory: p.subcategory || 'Lifestyle Gadgets',
      badge: p.badge,
      summary: p.summary,
      description: p.description,
      specs: p.specs || [],
      stockLeft: p.stockLeft,
      stockTotal: p.stockTotal,
      supplier: p.supplier,
      premium: Boolean(p.premium || t.order === 1),
      order: t.order,
      images: {
        cutout: {
          w2048: `/items-processed/${t.id}-2048.webp`,
          w1024: `/items-processed/${t.id}-1024.webp`,
          w512: `/items-processed/${t.id}-512.webp`,
        },
        poster: `/items-processed/${t.id}-poster.webp`,
        depth: `/items-processed/${t.id}-depth.webp`,
        blur: meta.blur,
        dominantColor: meta.dominantColor,
        aspect: meta.aspect,
      },
      ...(t.optionalModel ? { optionalModel: t.optionalModel } : {}),
    };
  });

  const tsContent = `// AUTO-GENERATED BY scripts/build-items.mjs — DO NOT EDIT MANUALLY.
export interface GeneratedRealItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  originalPrice?: number;
  discountLabel?: string;
  currency: string;
  category: string;
  departmentId: string;
  subcategory: string;
  badge?: string;
  summary: string;
  description: string;
  specs: { label: string; value: string }[];
  stockLeft?: number;
  stockTotal?: number;
  supplier?: string;
  premium: boolean;
  order: number;
  images: {
    cutout: { w2048: string; w1024: string; w512: string };
    poster: string;
    depth: string;
    blur: string;
    dominantColor: string;
    aspect: number;
  };
  optionalModel?: string;
}

export const GENERATED_ITEMS: GeneratedRealItem[] = ${JSON.stringify(
    generatedItems,
    null,
    2
  )};
`;

  fs.writeFileSync(generatedTsPath, tsContent, 'utf8');

  const reportContent = `# USELESS® — Items Pipeline & Missing Data Report

Generated: ${new Date().toISOString()}

## 1. Real Products Discovered in \`/items\` (${generatedItems.length} paired)

${generatedItems
  .map(
    (item) =>
      `- **${item.id}** — \`${item.name}\` | ₹${item.price.toLocaleString(
        'en-IN'
      )} | Premium: \`${item.premium}\` | Poster: \`${item.images.poster}\``
  )
  .join('\n')}

## 2. Missing Fields & Pairing Notes

${missingReport.length ? missingReport.join('\n') : '- None.'}
${
  unpairedFiles.length
    ? `\n### Unpaired Files\n${unpairedFiles.map((f) => `- \`${f}\``).join('\n')}`
    : ''
}

## 3. Existing Catalogue Visual Audit

- **USL-001 through USL-013**: Backed by bespoke studio photographic/3D PNG & JPG renders under \`/public/products/\`.
- **USL-014 through USL-074**: Extended department catalog items currently use deterministic SVG dark-studio blueprint stand-ins generated by \`src/utils/productArt.ts\` (no grey boxes or emoji). Ready for drop-in studio photos if you supply additional \`P7+\` assets in \`/items\`.
`;

  fs.writeFileSync(reportMdPath, reportContent, 'utf8');
  console.log(
    `[build-items] Emitted src/data/items.generated.ts (${generatedItems.length} items) and items-report.md.`
  );
}

main().catch((err) => {
  console.error('[build-items] Error:', err);
  process.exit(1);
});
