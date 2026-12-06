import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

export const WORD = 'USELESS';
export const SMALL_LINE = 'USELESS COMPANY PRIVATE LIMITED';
export const CARTS_PER_LETTER = 100;
export const PARTICLES_PER_CART = 64;

interface OpeningCartWordProps {
  onStageComplete: () => void;
  onUserInteract?: () => void;
}

function buildMiniCartGeometry(): THREE.BufferGeometry {
  // Compact combined mini shopping-trolley silhouette (basket + chassis + handle)
  const positions: number[] = [];
  const pushBox = (
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number
  ) => {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    g.translate(cx, cy, cz);
    const pos = g.attributes.position.array;
    const idx = g.index?.array;
    if (idx) {
      for (let i = 0; i < idx.length; i++) {
        const vi = idx[i] * 3;
        positions.push(pos[vi], pos[vi + 1], pos[vi + 2]);
      }
    }
    g.dispose();
  };

  // Basket walls + base
  pushBox(0, 0.08, 0, 0.44, 0.28, 0.32);
  // Push handle bar
  pushBox(0, 0.3, -0.22, 0.44, 0.05, 0.05);
  // Lower chassis
  pushBox(0, -0.14, 0, 0.38, 0.04, 0.3);
  // 4 mini caster blocks
  pushBox(-0.16, -0.22, 0.12, 0.06, 0.08, 0.06);
  pushBox(0.16, -0.22, 0.12, 0.06, 0.08, 0.06);
  pushBox(-0.16, -0.22, -0.12, 0.06, 0.08, 0.06);
  pushBox(0.16, -0.22, -0.12, 0.06, 0.08, 0.06);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geom.computeVertexNormals();
  return geom;
}

function sampleWordTargets(word: string, perLetter: number) {
  const letters = word.split('');
  const total = letters.length * perLetter;
  const targets = new Float32Array(total * 3);
  const letterNormX = new Float32Array(total);

  const canvas = document.createElement('canvas');
  canvas.width = 1120;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    for (let i = 0; i < total; i++) {
      targets[i * 3] = ((i / total) - 0.5) * 8;
      targets[i * 3 + 1] = 0;
      targets[i * 3 + 2] = 0;
      letterNormX[i] = i / total;
    }
    return { targets, letterNormX, total };
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 176px "Space Grotesk", "Inter", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const slotW = canvas.width / letters.length;
  letters.forEach((ch, lIdx) => {
    const startIdx = lIdx * perLetter;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = slotW * (lIdx + 0.5);
    const cy = canvas.height * 0.5;
    ctx.fillText(ch, cx, cy);

    const img = ctx.getImageData(
      Math.max(0, Math.floor(lIdx * slotW)),
      0,
      Math.max(1, Math.floor(slotW)),
      canvas.height
    );
    const pixels: { x: number; y: number }[] = [];
    for (let py = 0; py < img.height; py += 2) {
      for (let px = 0; px < img.width; px += 2) {
        const alpha = img.data[(py * img.width + px) * 4 + 3];
        if (alpha > 120) {
          const wx = ((lIdx * slotW + px) / canvas.width - 0.5) * 9.8;
          const wy = (0.5 - py / canvas.height) * 2.25 + 0.18;
          pixels.push({ x: wx, y: wy });
        }
      }
    }

    for (let k = 0; k < perLetter; k++) {
      const idx = startIdx + k;
      const sample =
        pixels.length > 0
          ? pixels[(k * 17 + Math.floor(Math.random() * pixels.length)) % pixels.length]
          : { x: (cx / canvas.width - 0.5) * 9.8, y: 0 };
      targets[idx * 3] = sample.x + (Math.random() - 0.5) * 0.04;
      targets[idx * 3 + 1] = sample.y + (Math.random() - 0.5) * 0.04;
      targets[idx * 3 + 2] = (Math.random() - 0.5) * 0.25;
      letterNormX[idx] = (lIdx + k / perLetter) / letters.length;
    }
  });

  return { targets, letterNormX, total };
}

export const OpeningCartWord: React.FC<OpeningCartWordProps> = ({
  onStageComplete,
  onUserInteract,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const [typedChars, setTypedChars] = useState(0);
  const [phaseLabel, setPhaseLabel] = useState('ASSEMBLING WORDMARK // CARTS');

  const isCompact = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    []
  );
  const perLetter = isCompact ? 55 : CARTS_PER_LETTER;

  const finishEarly = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onUserInteract?.();
    onStageComplete();
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      const t = window.setTimeout(finishEarly, 900);
      return () => {
        window.clearTimeout(t);
      };
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        finishEarly();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Sub-line typewriter effect during Stage 1 wave
    const typeInterval = window.setInterval(() => {
      setTypedChars((prev) =>
        prev < SMALL_LINE.length ? prev + 1 : prev
      );
    }, 36);

    const wInit = Math.max(1, host.clientWidth || window.innerWidth);
    const hInit = Math.max(1, host.clientHeight || window.innerHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isCompact,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      const t = window.setTimeout(finishEarly, 1200);
      return () => {
        window.clearTimeout(t);
        window.clearInterval(typeInterval);
        window.removeEventListener('keydown', onKeyDown);
      };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 2));
    renderer.setSize(wInit, hInit);
    host.appendChild(renderer.domElement);

    const computeCamZ = (w: number, h: number) =>
      Math.max(
        9.4,
        5.2 / (Math.tan((42 * Math.PI) / 360) * Math.max(0.32, w / h))
      );

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      wInit / hInit,
      0.1,
      120
    );
    camera.position.set(0, 0.1, computeCamZ(wInit, hInit));

    // Stage 1: InstancedMesh of miniature 3D carts forming "USELESS"
    const cartGeom = buildMiniCartGeometry();
    const cartMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
    });

    const { targets, letterNormX, total } = sampleWordTargets(WORD, perLetter);
    const instancedCarts = new THREE.InstancedMesh(cartGeom, cartMat, total);

    const startPositions = new Float32Array(total * 3);
    const rotSeeds = new Float32Array(total * 3);
    for (let i = 0; i < total; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 5.5 + Math.random() * 5.0;
      startPositions[i * 3] = Math.cos(ang) * rad;
      startPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      startPositions[i * 3 + 2] = (Math.random() - 0.5) * 6.0;
      rotSeeds[i * 3] = Math.random() * 6.28;
      rotSeeds[i * 3 + 1] = Math.random() * 6.28;
      rotSeeds[i * 3 + 2] = (Math.random() - 0.5) * 2.0;
    }

    scene.add(instancedCarts);

    // Stage 2 burst sub-particles (sampled count scaled cleanly from PARTICLES_PER_CART)
    const burstCount = Math.min(total * 16, total * PARTICLES_PER_CART);
    const burstPos = new Float32Array(burstCount * 3);
    const burstVel = new Float32Array(burstCount * 3);
    const burstGeom = new THREE.BufferGeometry();
    burstGeom.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    const burstMat = new THREE.PointsMaterial({
      color: 0xc5ff00,
      size: 0.065,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const burstPoints = new THREE.Points(burstGeom, burstMat);
    scene.add(burstPoints);

    const dummy = new THREE.Object3D();
    const colWhite = new THREE.Color('#eef4f0');
    const colLime = new THREE.Color('#C5FF00');
    const colTemp = new THREE.Color();

    const startTime = performance.now();
    let rafId = 0;
    let burstSeeded = false;

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = Math.max(1, host.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.position.z = computeCamZ(w, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const animate = (now: number) => {
      const t = (now - startTime) / 1000;

      // Stage timing: 0..1.45s assemble -> 1.45..2.35s lime wave -> 2.35..3.15s burst handoff
      if (t < 2.35) {
        const assembleP = Math.min(1, t / 1.35);
        const ease = 1 - Math.pow(1 - assembleP, 3);
        const waveHead = (t - 1.2) / 0.95; // sweeps 0..1 across word

        for (let i = 0; i < total; i++) {
          const i3 = i * 3;
          const curlX =
            Math.sin(t * 2.2 + rotSeeds[i3]) * (1 - ease) * 1.4;
          const curlY =
            Math.cos(t * 2.0 + rotSeeds[i3 + 1]) * (1 - ease) * 1.1;

          const px =
            THREE.MathUtils.lerp(startPositions[i3], targets[i3], ease) + curlX;
          const py =
            THREE.MathUtils.lerp(startPositions[i3 + 1], targets[i3 + 1], ease) +
            curlY;
          const pz = THREE.MathUtils.lerp(
            startPositions[i3 + 2],
            targets[i3 + 2],
            ease
          );

          dummy.position.set(px, py, pz);
          dummy.rotation.set(
            (1 - ease) * rotSeeds[i3],
            (1 - ease) * rotSeeds[i3 + 1] + Math.sin(t + i * 0.01) * 0.15,
            (1 - ease) * rotSeeds[i3 + 2]
          );
          const s = isCompact ? 0.24 : 0.28;
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          instancedCarts.setMatrixAt(i, dummy.matrix);

          const distWave = Math.abs(letterNormX[i] - waveHead);
          const waveAmt =
            t > 1.15 ? Math.max(0, 1 - distWave * 4.5) : 0;
          colTemp.copy(colWhite).lerp(colLime, Math.min(1, waveAmt + 0.18));
          instancedCarts.setColorAt(i, colTemp);
        }
        instancedCarts.instanceMatrix.needsUpdate = true;
        if (instancedCarts.instanceColor) {
          instancedCarts.instanceColor.needsUpdate = true;
        }
      } else if (t < 3.15) {
        if (!burstSeeded) {
          burstSeeded = true;
          setPhaseLabel('DISSOLVING INTO PARTICLE TROLLEY');
          for (let b = 0; b < burstCount; b++) {
            const src = b % total;
            const b3 = b * 3;
            const s3 = src * 3;
            burstPos[b3] = targets[s3];
            burstPos[b3 + 1] = targets[s3 + 1];
            burstPos[b3 + 2] = targets[s3 + 2];

            // Pull toward center particle cart cluster with curl velocity
            const dx = -targets[s3] * 0.45 + (Math.random() - 0.5) * 3.4;
            const dy = -targets[s3 + 1] * 0.45 + (Math.random() - 0.5) * 3.0;
            const dz = (Math.random() - 0.5) * 3.2;
            burstVel[b3] = dx;
            burstVel[b3 + 1] = dy;
            burstVel[b3 + 2] = dz;
          }
          burstGeom.attributes.position.needsUpdate = true;
        }

        const p = (t - 2.35) / 0.8;
        cartMat.opacity = Math.max(0, 1 - p * 2.2);
        burstMat.opacity = Math.sin(p * Math.PI) * 0.9;
        const posArr = burstGeom.attributes.position.array as Float32Array;
        const dt = 0.016;
        for (let b = 0; b < burstCount; b++) {
          const b3 = b * 3;
          posArr[b3] += burstVel[b3] * dt;
          posArr[b3 + 1] += burstVel[b3 + 1] * dt;
          posArr[b3 + 2] += burstVel[b3 + 2] * dt;
        }
        burstGeom.attributes.position.needsUpdate = true;
      } else {
        finishEarly();
        return;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(typeInterval);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      cartGeom.dispose();
      cartMat.dispose();
      burstGeom.dispose();
      burstMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [isCompact, perLetter]);

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#060606]/70 px-6 backdrop-blur-[2px]"
      role="region"
      aria-label="Opening Mini-Cart Wordmark Sequence"
    >
      <div ref={hostRef} className="absolute inset-0" />

      <div className="pointer-events-none relative z-10 mt-48 text-center sm:mt-56">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C5FF00] sm:text-xs">
          {SMALL_LINE.slice(0, typedChars)}
          <span className="animate-pulse">_</span>
        </p>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#A1A1AA]">
          {phaseLabel}
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          finishEarly();
        }}
        className="relative z-20 mt-6 border border-[#292929] bg-[#0A0A0A]/90 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA] transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
      >
        SKIP SEQUENCE →
      </button>
    </div>
  );
};
