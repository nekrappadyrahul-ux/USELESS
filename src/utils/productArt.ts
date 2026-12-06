/**
 * Generates deterministic high-contrast luxury studio SVG thumbnails (data URIs)
 * for extended catalog products so every item displays a distinct, sharp, zero-network visual.
 */
export function generateProductSvgArt(params: {
  id: string;
  name: string;
  accent: string;
  secondary: string;
  motif: string;
}): string {
  const { id, name, accent, secondary, motif } = params;
  const safeName = name.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const shapeByMotif = (m: string): string => {
    switch (m) {
      case 'charger':
      case 'circuit':
        return `
          <rect x="170" y="150" width="172" height="210" rx="18" fill="#141518" stroke="${accent}" stroke-width="2.5"/>
          <rect x="215" y="106" width="22" height="44" rx="4" fill="#d4d4d8"/>
          <rect x="275" y="106" width="22" height="44" rx="4" fill="#d4d4d8"/>
          <path d="M256 205 L234 256 L260 256 L246 306 L282 246 L254 246 Z" fill="${accent}"/>
          <circle cx="256" cy="256" r="126" fill="none" stroke="${secondary}" stroke-width="1" stroke-dasharray="6 6" opacity="0.45"/>
        `;
      case 'alarm':
      case 'ring':
        return `
          <circle cx="256" cy="260" r="118" fill="#111214" stroke="#d4d4d8" stroke-width="8"/>
          <circle cx="256" cy="260" r="96" fill="#070708" stroke="${accent}" stroke-width="1.8"/>
          <path d="M168 158 L198 134 M344 158 L314 134" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
          <line x1="256" y1="260" x2="256" y2="190" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
          <line x1="256" y1="260" x2="310" y2="260" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="256" cy="260" r="7" fill="${accent}"/>
        `;
      case 'sponge':
      case 'cube':
        return `
          <polygon points="256,144 374,208 256,272 138,208" fill="#1c1d21" stroke="${accent}" stroke-width="2.5"/>
          <polygon points="138,208 256,272 256,374 138,310" fill="#111215" stroke="#3f3f46" stroke-width="2"/>
          <polygon points="374,208 256,272 256,374 374,310" fill="#0a0a0c" stroke="#3f3f46" stroke-width="2"/>
          <circle cx="215" cy="202" r="7" fill="${accent}" opacity="0.8"/>
          <circle cx="272" cy="190" r="5" fill="${secondary}" opacity="0.8"/>
          <circle cx="290" cy="222" r="6" fill="${accent}" opacity="0.6"/>
        `;
      case 'mirror':
      case 'prism':
        return `
          <ellipse cx="256" cy="245" rx="95" ry="128" fill="url(#glow)" stroke="#e4e4e7" stroke-width="6"/>
          <ellipse cx="256" cy="245" rx="80" ry="112" fill="#08090c" stroke="${accent}" stroke-width="1.5" stroke-dasharray="10 6"/>
          <line x1="205" y1="185" x2="298" y2="296" stroke="#ffffff" stroke-width="2" opacity="0.35"/>
          <line x1="220" y1="170" x2="312" y2="280" stroke="${accent}" stroke-width="1.5" opacity="0.55"/>
          <rect x="242" y="372" width="28" height="36" fill="#27272a"/>
        `;
      case 'chair':
      case 'frame':
        return `
          <path d="M188 130 L188 265 L324 265 L324 382 M188 265 L188 382 M324 265 L344 172" fill="none" stroke="#e4e4e7" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="188" y1="168" x2="344" y2="172" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
          <circle cx="256" cy="265" r="145" fill="none" stroke="${secondary}" stroke-width="1" stroke-dasharray="4 8" opacity="0.4"/>
        `;
      case 'cup':
      case 'vessel':
        return `
          <path d="M174 176 L316 176 L296 340 L194 340 Z" fill="#141518" stroke="#d4d4d8" stroke-width="3"/>
          <path d="M316 198 C362 198 362 292 302 292" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
          <ellipse cx="245" cy="176" rx="71" ry="14" fill="#09090b" stroke="${accent}" stroke-width="2"/>
          <line x1="205" y1="358" x2="285" y2="358" stroke="${secondary}" stroke-width="2" stroke-dasharray="5 5"/>
        `;
      case 'wheel':
      case 'axle':
        return `
          <rect x="148" y="148" width="216" height="216" rx="8" fill="#131416" stroke="#e4e4e7" stroke-width="5"/>
          <rect x="180" y="180" width="152" height="152" fill="#09090b" stroke="${accent}" stroke-width="2"/>
          <line x1="180" y1="180" x2="332" y2="332" stroke="#52525b" stroke-width="4"/>
          <line x1="332" y1="180" x2="180" y2="332" stroke="#52525b" stroke-width="4"/>
          <circle cx="256" cy="256" r="28" fill="#18181b" stroke="${accent}" stroke-width="5"/>
        `;
      case 'orb':
      case 'sphere':
        return `
          <circle cx="256" cy="256" r="105" fill="#121316" stroke="${accent}" stroke-width="2.5"/>
          <ellipse cx="256" cy="256" rx="145" ry="42" transform="rotate(-24 256 256)" fill="none" stroke="${secondary}" stroke-width="2"/>
          <ellipse cx="256" cy="256" rx="145" ry="42" transform="rotate(24 256 256)" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.45"/>
          <circle cx="256" cy="256" r="18" fill="${accent}"/>
        `;
      default:
        return `
          <polygon points="256,128 366,192 366,320 256,384 146,320 146,192" fill="#121316" stroke="${accent}" stroke-width="2.5"/>
          <polygon points="256,164 334,209 334,301 256,346 178,301 178,209" fill="none" stroke="${secondary}" stroke-width="1.5" stroke-dasharray="6 4"/>
          <circle cx="256" cy="256" r="32" fill="#09090b" stroke="#ffffff" stroke-width="2"/>
          <circle cx="256" cy="256" r="8" fill="${accent}"/>
        `;
    }
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <radialGradient id="bg" cx="50%" cy="42%" r="65%">
        <stop offset="0%" stop-color="#191b1e"/>
        <stop offset="65%" stop-color="#0b0b0d"/>
        <stop offset="100%" stop-color="#050505"/>
      </radialGradient>
      <radialGradient id="glow" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#050505" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="512" height="512" fill="url(#bg)"/>
    <circle cx="256" cy="250" r="180" fill="url(#glow)"/>
    <g stroke="#292929" stroke-width="1" opacity="0.45">
      <line x1="0" y1="128" x2="512" y2="128"/>
      <line x1="0" y1="384" x2="512" y2="384"/>
      <line x1="128" y1="0" x2="128" y2="512"/>
      <line x1="384" y1="0" x2="384" y2="512"/>
    </g>
    ${shapeByMotif(motif)}
    <text x="32" y="42" fill="${accent}" font-family="monospace" font-size="13" letter-spacing="3">${id}</text>
    <text x="480" y="42" text-anchor="end" fill="#a1a1aa" font-family="monospace" font-size="11" letter-spacing="2">USELESS® LAB</text>
    <text x="256" y="468" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="600" font-size="15" letter-spacing="2">${safeName.slice(0, 32)}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
