export type ModelGeometryType =
  | 'bottle'
  | 'umbrella'
  | 'canister'
  | 'notebook'
  | 'shadow-box'
  | 'ring-clock'
  | 'water-bottle'
  | 'square-wheel'
  | 'one-wing-fan'
  | 'v-pen'
  | 'clear-sheet'
  | 'void-bag'
  | 'dual-telescope'
  | 'reverse-charger'
  | 'silent-alarm'
  | 'sponge-cube'
  | 'yesterday-mirror'
  | 'uncomfortable-chair'
  | 'dark-lamp'
  | 'bottomless-cup'
  | 'cubic-ball'
  | 'soleless-shoe'
  | 'square-steering'
  | 'single-puzzle'
  | 'pet-cube'
  | 'monolith-gadget';

export type ParticleThemeType =
  | 'vacuum-motes'
  | 'rain-shards'
  | 'air-drift'
  | 'ink-sparks'
  | 'shadow-dust'
  | 'chrono-rings'
  | 'ember-rise'
  | 'torque-sparks'
  | 'airflow-vortex'
  | 'dual-ink'
  | 'editorial-confetti'
  | 'void-pull'
  | 'optical-stars'
  | 'electric-arcs'
  | 'bubble-static'
  | 'mirror-glint'
  | 'kinetic-trail'
  | 'steam-wisps'
  | 'playful-orbit';

export interface ProductExperienceConfig {
  productId: string;
  modelType: ModelGeometryType;
  modelAsset?: string;
  imageAsset?: string;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    background: [string, string];
  };
  lighting: {
    intensity: number;
    environment: string;
    reflections: boolean;
  };
  particles: {
    type: ParticleThemeType;
    colour: string;
    count: number;
    speed: number;
  };
  floatingObjects: string[];
  animation: {
    entrance: 'ascend' | 'spiral' | 'unfold' | 'snap' | 'materialize';
    idle: 'float-orbit' | 'pendulum' | 'pulse-spin' | 'gyro';
    exit: 'dissolve' | 'drop';
    rotationSpeed: number;
    floatingSpeed: number;
  };
  interactions: {
    cursorFollow: boolean;
    dragRotation: boolean;
    pointerRepulsion: boolean;
  };
}

/**
 * Deterministic experience presets customized per product ID so no two products
 * share identical visual/motion atmospheres.
 */
const FLAGSHIP_CONFIGS: Record<string, ProductExperienceConfig> = {
  'USL-001': {
    productId: 'USL-001',
    modelType: 'bottle',
    imageAsset: '/products/bottled-silence.jpg',
    theme: {
      primary: '#C5FF00',
      secondary: '#93C5FD',
      accent: '#C5FF00',
      background: ['#030608', '#0D1318'],
    },
    lighting: { intensity: 1.4, environment: 'acoustic-chamber', reflections: true },
    particles: { type: 'vacuum-motes', colour: '#C5FF00', count: 220, speed: 0.35 },
    floatingObjects: ['soundwave-rings', 'titanium-caps', 'glass-prism'],
    animation: {
      entrance: 'materialize',
      idle: 'float-orbit',
      exit: 'dissolve',
      rotationSpeed: 0.38,
      floatingSpeed: 1.1,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-002': {
    productId: 'USL-002',
    modelType: 'umbrella',
    imageAsset: '/products/invisible-umbrella.jpg',
    theme: {
      primary: '#E879F9',
      secondary: '#38BDF8',
      accent: '#C5FF00',
      background: ['#06070B', '#121022'],
    },
    lighting: { intensity: 1.6, environment: 'monsoon-studio', reflections: true },
    particles: { type: 'rain-shards', colour: '#38BDF8', count: 320, speed: 1.4 },
    floatingObjects: ['refractive-ribs', 'water-beads', 'carbon-ferrules'],
    animation: {
      entrance: 'ascend',
      idle: 'pendulum',
      exit: 'drop',
      rotationSpeed: 0.25,
      floatingSpeed: 0.9,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-003': {
    productId: 'USL-003',
    modelType: 'canister',
    imageAsset: '/products/premium-air.png',
    theme: {
      primary: '#2DD4BF',
      secondary: '#C5FF00',
      accent: '#FFFFFF',
      background: ['#04090A', '#0D1E21'],
    },
    lighting: { intensity: 1.35, environment: 'pressurized-vault', reflections: true },
    particles: { type: 'air-drift', colour: '#2DD4BF', count: 260, speed: 0.65 },
    floatingObjects: ['psi-dials', 'vapor-halos', 'valve-pins'],
    animation: {
      entrance: 'ascend',
      idle: 'float-orbit',
      exit: 'dissolve',
      rotationSpeed: 0.42,
      floatingSpeed: 1.25,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-004': {
    productId: 'USL-004',
    modelType: 'notebook',
    imageAsset: '/products/unfinished-notebook.png',
    theme: {
      primary: '#A3E635',
      secondary: '#F5EFE6',
      accent: '#C5FF00',
      background: ['#070705', '#171612'],
    },
    lighting: { intensity: 1.2, environment: 'editorial-desk', reflections: false },
    particles: { type: 'ink-sparks', colour: '#A3E635', count: 180, speed: 0.45 },
    floatingObjects: ['blank-sheets', 'bookmark-ribbons', 'halted-nibs'],
    animation: {
      entrance: 'unfold',
      idle: 'pendulum',
      exit: 'dissolve',
      rotationSpeed: 0.22,
      floatingSpeed: 0.85,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: false },
  },
  'USL-005': {
    productId: 'USL-005',
    modelType: 'shadow-box',
    imageAsset: '/products/pocket-sized-shadow.jpg',
    theme: {
      primary: '#A1A1AA',
      secondary: '#C5FF00',
      accent: '#C5FF00',
      background: ['#020203', '#141418'],
    },
    lighting: { intensity: 1.1, environment: 'eclipse-plinth', reflections: true },
    particles: { type: 'shadow-dust', colour: '#9CA3AF', count: 240, speed: 0.3 },
    floatingObjects: ['eclipse-slabs', 'latch-cubes', 'anti-photons'],
    animation: {
      entrance: 'snap',
      idle: 'pulse-spin',
      exit: 'drop',
      rotationSpeed: 0.3,
      floatingSpeed: 0.75,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-006': {
    productId: 'USL-006',
    modelType: 'ring-clock',
    imageAsset: '/products/invisible-clock.png',
    theme: {
      primary: '#E2E8F0',
      secondary: '#C5FF00',
      accent: '#C5FF00',
      background: ['#050608', '#151821'],
    },
    lighting: { intensity: 1.65, environment: 'horology-lab', reflections: true },
    particles: { type: 'chrono-rings', colour: '#E2E8F0', count: 190, speed: 0.5 },
    floatingObjects: ['sapphire-discs', 'missing-hands', 'titanium-crowns'],
    animation: {
      entrance: 'spiral',
      idle: 'gyro',
      exit: 'dissolve',
      rotationSpeed: 0.45,
      floatingSpeed: 0.9,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-007': {
    productId: 'USL-007',
    modelType: 'water-bottle',
    imageAsset: '/products/fireproof-water.png',
    theme: {
      primary: '#FF6B35',
      secondary: '#38BDF8',
      accent: '#C5FF00',
      background: ['#0C0503', '#1E0C06'],
    },
    lighting: { intensity: 1.5, environment: 'thermal-paradox', reflections: true },
    particles: { type: 'ember-rise', colour: '#FF6B35', count: 290, speed: 1.15 },
    floatingObjects: ['ember-rings', 'droplet-spheres', 'hazard-seals'],
    animation: {
      entrance: 'ascend',
      idle: 'float-orbit',
      exit: 'dissolve',
      rotationSpeed: 0.4,
      floatingSpeed: 1.2,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-008': {
    productId: 'USL-008',
    modelType: 'square-wheel',
    imageAsset: '/products/square-wheel-pro.jpg',
    theme: {
      primary: '#C5FF00',
      secondary: '#94A3B8',
      accent: '#C5FF00',
      background: ['#060705', '#151810'],
    },
    lighting: { intensity: 1.55, environment: 'industrial-dyno', reflections: true },
    particles: { type: 'torque-sparks', colour: '#C5FF00', count: 270, speed: 1.05 },
    floatingObjects: ['lug-bolts', 'corner-blocks', 'carbon-spokes'],
    animation: {
      entrance: 'snap',
      idle: 'pulse-spin',
      exit: 'drop',
      rotationSpeed: 0.55,
      floatingSpeed: 0.95,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-009': {
    productId: 'USL-009',
    modelType: 'one-wing-fan',
    imageAsset: '/products/one-wing-fan.png',
    theme: {
      primary: '#60A5FA',
      secondary: '#C5FF00',
      accent: '#C5FF00',
      background: ['#04060A', '#0D1420'],
    },
    lighting: { intensity: 1.4, environment: 'aero-tunnel', reflections: true },
    particles: { type: 'airflow-vortex', colour: '#60A5FA', count: 300, speed: 1.3 },
    floatingObjects: ['circular-wings', 'rotor-hubs', 'air-toroids'],
    animation: {
      entrance: 'spiral',
      idle: 'gyro',
      exit: 'dissolve',
      rotationSpeed: 0.72,
      floatingSpeed: 1.0,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-010': {
    productId: 'USL-010',
    modelType: 'v-pen',
    imageAsset: '/products/v-refill-pen.png',
    theme: {
      primary: '#C5FF00',
      secondary: '#E2E8F0',
      accent: '#C5FF00',
      background: ['#060706', '#141712'],
    },
    lighting: { intensity: 1.5, environment: 'macro-stationery', reflections: true },
    particles: { type: 'dual-ink', colour: '#C5FF00', count: 210, speed: 0.7 },
    floatingObjects: ['twin-cartridges', 'titanium-nibs', 'ink-globules'],
    animation: {
      entrance: 'unfold',
      idle: 'float-orbit',
      exit: 'dissolve',
      rotationSpeed: 0.35,
      floatingSpeed: 1.05,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: false },
  },
  'USL-011': {
    productId: 'USL-011',
    modelType: 'clear-sheet',
    imageAsset: '/products/transparent-newspaper.jpg',
    theme: {
      primary: '#F8FAFC',
      secondary: '#C5FF00',
      accent: '#C5FF00',
      background: ['#050507', '#14171A'],
    },
    lighting: { intensity: 1.3, environment: 'print-studio', reflections: true },
    particles: { type: 'editorial-confetti', colour: '#E2E8F0', count: 160, speed: 0.5 },
    floatingObjects: ['acetate-folios', 'glyph-blocks', 'press-bars'],
    animation: {
      entrance: 'unfold',
      idle: 'pendulum',
      exit: 'dissolve',
      rotationSpeed: 0.2,
      floatingSpeed: 0.9,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-012': {
    productId: 'USL-012',
    modelType: 'void-bag',
    imageAsset: '/products/infinite-capacity-bag.png',
    theme: {
      primary: '#C5FF00',
      secondary: '#A855F7',
      accent: '#C5FF00',
      background: ['#040307', '#130D1F'],
    },
    lighting: { intensity: 1.4, environment: 'non-euclidean', reflections: true },
    particles: { type: 'void-pull', colour: '#C5FF00', count: 320, speed: 0.95 },
    floatingObjects: ['receding-frames', 'carbon-handles', 'lost-keys'],
    animation: {
      entrance: 'materialize',
      idle: 'float-orbit',
      exit: 'dissolve',
      rotationSpeed: 0.3,
      floatingSpeed: 0.85,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
  'USL-013': {
    productId: 'USL-013',
    modelType: 'dual-telescope',
    imageAsset: '/products/dual-direction-telescope.jpg',
    theme: {
      primary: '#34D399',
      secondary: '#C5FF00',
      accent: '#C5FF00',
      background: ['#030807', '#0B1D19'],
    },
    lighting: { intensity: 1.6, environment: 'observatory-dome', reflections: true },
    particles: { type: 'optical-stars', colour: '#34D399', count: 280, speed: 0.6 },
    floatingObjects: ['split-lenses', 'prism-blocks', 'reticle-rings'],
    animation: {
      entrance: 'spiral',
      idle: 'gyro',
      exit: 'dissolve',
      rotationSpeed: 0.34,
      floatingSpeed: 0.95,
    },
    interactions: { cursorFollow: true, dragRotation: true, pointerRepulsion: true },
  },
};

const DEPARTMENT_DEFAULT_THEMES: Record<
  string,
  {
    primary: string;
    secondary: string;
    background: [string, string];
    particleType: ParticleThemeType;
    floating: string[];
  }
> = {
  'electronics-mobile': {
    primary: '#38BDF8',
    secondary: '#C5FF00',
    background: ['#04070D', '#0D1829'],
    particleType: 'electric-arcs',
    floating: ['circuit-nodes', 'micro-pins', 'copper-coils'],
  },
  'home-appliances': {
    primary: '#C5FF00',
    secondary: '#60A5FA',
    background: ['#050708', '#11181F'],
    particleType: 'airflow-vortex',
    floating: ['turbine-rings', 'mesh-filters', 'switch-caps'],
  },
  'fashion-accessories': {
    primary: '#E879F9',
    secondary: '#F472B6',
    background: ['#08040B', '#1C0E24'],
    particleType: 'mirror-glint',
    floating: ['velvet-ribbons', 'buckle-links', 'prism-tags'],
  },
  'furniture-decor': {
    primary: '#F59E0B',
    secondary: '#E2E8F0',
    background: ['#080604', '#1B140C'],
    particleType: 'shadow-dust',
    floating: ['timber-blocks', 'plumb-weights', 'arch-frames'],
  },
  'stationery-office': {
    primary: '#A3E635',
    secondary: '#F5F5F4',
    background: ['#060705', '#151811'],
    particleType: 'ink-sparks',
    floating: ['paper-clips', 'folded-folios', 'graphite-shards'],
  },
  'sports-fitness': {
    primary: '#FB7185',
    secondary: '#C5FF00',
    background: ['#0A0406', '#210B11'],
    particleType: 'kinetic-trail',
    floating: ['velocity-rings', 'stopwatches', 'rubber-cubes'],
  },
  'beauty-care': {
    primary: '#C084FC',
    secondary: '#F0ABFC',
    background: ['#07040B', '#190E26'],
    particleType: 'mirror-glint',
    floating: ['glass-droppers', 'pearl-spheres', 'chrome-mirrors'],
  },
  'kitchen-dining': {
    primary: '#FF6B35',
    secondary: '#FBBF24',
    background: ['#0B0503', '#220E06'],
    particleType: 'steam-wisps',
    floating: ['steam-rings', 'steel-utensils', 'ceramic-shards'],
  },
  automotive: {
    primary: '#C5FF00',
    secondary: '#94A3B8',
    background: ['#050606', '#131618'],
    particleType: 'torque-sparks',
    floating: ['hex-nuts', 'brake-rotors', 'gauge-needles'],
  },
  'travel-lifestyle': {
    primary: '#2DD4BF',
    secondary: '#38BDF8',
    background: ['#030809', '#0B1C20'],
    particleType: 'air-drift',
    floating: ['compass-rings', 'luggage-tags', 'cloud-planes'],
  },
  'pet-supplies': {
    primary: '#FBBF24',
    secondary: '#C5FF00',
    background: ['#090703', '#1E1709'],
    particleType: 'playful-orbit',
    floating: ['silent-bells', 'tetra-treats', 'orbit-rings'],
  },
  'toys-entertainment': {
    primary: '#60A5FA',
    secondary: '#C5FF00',
    background: ['#04060B', '#0F172A'],
    particleType: 'playful-orbit',
    floating: ['voxel-dice', 'puzzle-tiles', 'poly-stars'],
  },
};

const ENTRANCES: ProductExperienceConfig['animation']['entrance'][] = [
  'ascend',
  'spiral',
  'unfold',
  'snap',
  'materialize',
];
const IDLES: ProductExperienceConfig['animation']['idle'][] = [
  'float-orbit',
  'pendulum',
  'pulse-spin',
  'gyro',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getProductExperienceConfig(params: {
  id: string;
  departmentId: string;
  modelType: ModelGeometryType;
  image: string;
}): ProductExperienceConfig {
  if (FLAGSHIP_CONFIGS[params.id]) {
    return FLAGSHIP_CONFIGS[params.id];
  }

  const h = hashString(params.id);
  const deptTheme =
    DEPARTMENT_DEFAULT_THEMES[params.departmentId] ||
    DEPARTMENT_DEFAULT_THEMES['electronics-mobile'];

  return {
    productId: params.id,
    modelType: params.modelType,
    imageAsset: params.image,
    theme: {
      primary: deptTheme.primary,
      secondary: deptTheme.secondary,
      accent: h % 2 === 0 ? '#C5FF00' : deptTheme.primary,
      background: deptTheme.background,
    },
    lighting: {
      intensity: 1.2 + (h % 5) * 0.12,
      environment: `${params.departmentId}-studio`,
      reflections: true,
    },
    particles: {
      type: deptTheme.particleType,
      colour: h % 3 === 0 ? '#C5FF00' : deptTheme.primary,
      count: 160 + (h % 140),
      speed: 0.4 + (h % 8) * 0.12,
    },
    floatingObjects: deptTheme.floating,
    animation: {
      entrance: ENTRANCES[h % ENTRANCES.length],
      idle: IDLES[(h >> 2) % IDLES.length],
      exit: h % 2 === 0 ? 'dissolve' : 'drop',
      rotationSpeed: 0.22 + (h % 6) * 0.08,
      floatingSpeed: 0.75 + (h % 5) * 0.14,
    },
    interactions: {
      cursorFollow: true,
      dragRotation: true,
      pointerRepulsion: h % 4 !== 0,
    },
  };
}
