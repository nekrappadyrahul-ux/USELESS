import { DEPARTMENTS, getDepartmentById, resolveDepartmentId } from './departments';
import { GENERATED_ITEMS, GeneratedRealItem } from './items.generated';
import {
  ModelGeometryType,
  ProductExperienceConfig,
  getProductExperienceConfig,
} from './productExperiences';
import { generateProductSvgArt } from '../utils/productArt';

export type CollectionType =
  | 'Original Useless Products'
  | 'Impossible Inventions';

export type CategoryType =
  | 'Atmospheric'
  | 'Invisible Gear'
  | 'Impossible Mechanics'
  | 'Stationery & Editorial'
  | 'Everyday Paradox';

export type ProductTypeTag =
  | 'Original Useless'
  | 'Impossible Invention'
  | 'Paradox Hardware';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  description: string;
  fullDescription: string;
  collection: CollectionType;
  departmentId: string;
  departmentName: string;
  category: CategoryType;
  subcategory: string;
  productType: ProductTypeTag;
  availability: string;
  inStock: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  image: string;
  tagline: string;
  features: string[];
  specs: ProductSpec[];
  relatedIds: string[];
  modelType: ModelGeometryType;
  experienceConfig: ProductExperienceConfig;
  originalPrice?: number;
  discountLabel?: string;
  badge?: string;
  supplier?: string;
  stockLeft?: number;
  stockTotal?: number;
  premium?: boolean;
  images?: GeneratedRealItem['images'];
}

interface RawExtraProduct {
  id: string;
  name: string;
  price: number;
  departmentId: string;
  subcategory: string;
  category: CategoryType;
  collection: CollectionType;
  productType: ProductTypeTag;
  availability: string;
  inStock: boolean;
  isNew?: boolean;
  tagline: string;
  description: string;
  fullDescription: string;
  features: string[];
  specs: ProductSpec[];
  modelType: ModelGeometryType;
  artMotif: string;
}

const FLAGSHIP_RAW: Omit<Product, 'departmentName' | 'experienceConfig'>[] = [
  {
    id: 'USL-001',
    slug: 'bottled-silence',
    name: 'BOTTLED SILENCE',
    price: 999,
    description:
      '100% pure silence, carefully captured and sealed. Perfect for moments when the world refuses to shut up.',
    fullDescription:
      'Harvested at 3:14 AM inside an anechoic concrete bunker, Bottled Silence preserves zero-decibel tranquility inside a borosilicate apothecary vessel. Open once during an awkward meeting for maximum philosophical judgment.',
    collection: 'Original Useless Products',
    departmentId: 'travel-lifestyle',
    category: 'Atmospheric',
    subcategory: 'Lifestyle Gadgets',
    productType: 'Original Useless',
    availability: 'In Stock — 0 dB Certified',
    inStock: true,
    isFeatured: true,
    image: '/products/bottled-silence.jpg',
    tagline: 'Hermetically Sealed Acoustic Void',
    features: [
      'Machined matte-black anodized titanium stopper',
      'Signature acid-lime tamper ring indicating unopened silence',
      'Zero active noise cancellation; relies purely on social confusion',
    ],
    specs: [
      { label: 'Acoustic Output', value: '-0.00 dB' },
      { label: 'Container', value: 'Borosilicate Vacuum Flagon' },
      { label: 'Seal', value: 'Anodized Titanium + Acid-Lime Ring' },
      { label: 'Refillable', value: 'Only in Complete Silence' },
    ],
    relatedIds: ['USL-003', 'USL-005', 'USL-006'],
    modelType: 'bottle',
  },
  {
    id: 'USL-002',
    slug: 'invisible-umbrella',
    name: 'INVISIBLE UMBRELLA',
    price: 2499,
    description:
      'Protection you cannot see, carry or verify. Rain is still a problem. At least you look sophisticated.',
    fullDescription:
      'Why obscure your outfit under nylon when you can carry a precision CNC carbon-fiber handle crowned with pure conceptual shelter? Offers zero hydrological deflection and infinite editorial posture.',
    collection: 'Original Useless Products',
    departmentId: 'fashion-accessories',
    category: 'Invisible Gear',
    subcategory: 'Wearable Accessories',
    productType: 'Original Useless',
    availability: 'In Stock — Unverifiable',
    inStock: true,
    isFeatured: true,
    image: '/products/invisible-umbrella.jpg',
    tagline: 'Zero-Opacity Monsoon Aesthetic',
    features: [
      'Aerospace carbon-fiber shaft with tactile grip band',
      'Ultra-lightweight conceptual canopy (0.00 g)',
      'Allows 100% of monsoon precipitation directly onto your shoulders',
    ],
    specs: [
      { label: 'Water Resistance', value: '0% (Theoretically 100%)' },
      { label: 'Canopy Material', value: 'Conceptual Refractive Polymer' },
      { label: 'Handle', value: 'CNC Matte Carbon Fiber' },
      { label: 'Wind Rating', value: 'Passes Straight Through' },
    ],
    relatedIds: ['USL-006', 'USL-007', 'USL-005'],
    modelType: 'umbrella',
  },
  {
    id: 'USL-003',
    slug: 'premium-air',
    name: 'PREMIUM AIR',
    price: 1499,
    description:
      'Freshly packaged nothingness. Breathe like a millionaire without owning anything.',
    fullDescription:
      'Pressurized inside an obsidian aluminum cylinder calibrated precisely to 0.00 PSI, Premium Air delivers authentic ambient atmosphere you were already breathing for free.',
    collection: 'Original Useless Products',
    departmentId: 'travel-lifestyle',
    category: 'Atmospheric',
    subcategory: 'Travel Accessories',
    productType: 'Original Useless',
    availability: 'Limited Batch — Mostly Nitrogen',
    inStock: true,
    isFeatured: true,
    image: '/products/premium-air.png',
    tagline: 'Pressurized Luxury Atmosphere',
    features: [
      'Analog precision dial permanently pinned at 0.00 PSI',
      'Anodized obsidian vessel with serialized batch engraving',
      'Zero calories, zero fragrance, zero marginal value',
    ],
    specs: [
      { label: 'Gauge Reading', value: '0.00 PSI — Pure Nothing' },
      { label: 'Composition', value: '78% Pretentious Nitrogen, 21% Ego' },
      { label: 'Vessel', value: 'Brushed Obsidian Cylinder' },
      { label: 'Shelf Life', value: 'Until Opened' },
    ],
    relatedIds: ['USL-001', 'USL-007', 'USL-002'],
    modelType: 'canister',
  },
  {
    id: 'USL-004',
    slug: 'unfinished-notebook',
    name: 'UNFINISHED NOTEBOOK',
    price: 799,
    description: 'Every page is an opportunity. None of them are completed.',
    fullDescription:
      'Designed specifically for chronic procrastinators, page one opens heroically with "Chapter 1: The—" before giving up entirely across 191 asymmetrically half-trimmed archival ivory sheets.',
    collection: 'Original Useless Products',
    departmentId: 'stationery-office',
    category: 'Stationery & Editorial',
    subcategory: 'Notebooks',
    productType: 'Original Useless',
    availability: 'In Stock — Perpetually Pending',
    inStock: true,
    isFeatured: true,
    image: '/products/unfinished-notebook.png',
    tagline: 'Archival Procrastination Edition',
    features: [
      'Pre-abandoned opening sentence on page 1',
      'Stepped asymmetrical fore-edge page cuts',
      'Acid-lime woven silk bookmark marking nothing',
    ],
    specs: [
      { label: 'Completed Pages', value: '0 / 192' },
      { label: 'Opening Line', value: '"Chapter 1: The—"' },
      { label: 'Binding', value: 'Asymmetrical Half-Trimmed Linen' },
      { label: 'Bookmark', value: 'Acid-Lime Woven Silk Ribbon' },
    ],
    relatedIds: ['USL-010', 'USL-011', 'USL-006'],
    modelType: 'notebook',
  },
  {
    id: 'USL-005',
    slug: 'pocket-sized-shadow',
    name: 'POCKET-SIZED SHADOW',
    price: 1199,
    description:
      'Carry your own personal darkness, even when the sun is doing its job.',
    fullDescription:
      'A pocketable CNC-milled anodized aluminum enclosure that emits a geometrically crisp absence of illumination onto nearby surfaces when unlatched at midday.',
    collection: 'Original Useless Products',
    departmentId: 'furniture-decor',
    category: 'Everyday Paradox',
    subcategory: 'Lamps',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Best Kept Closed',
    inStock: true,
    image: '/products/pocket-sized-shadow.jpg',
    tagline: 'Portable Midday Absence of Light',
    features: [
      'Precision-milled matte obsidian aluminum pocket clamshell',
      'Projects strictly personal gloom up to 45 cm',
      'Requires direct sunlight to look marginally impressive',
    ],
    specs: [
      { label: 'Luminosity', value: '-400 Lumens' },
      { label: 'Case Material', value: 'Milled Anodized Aluminum' },
      { label: 'Shade Footprint', value: 'Strictly Personal' },
      { label: 'Solar Compatibility', value: 'Passive Resistance' },
    ],
    relatedIds: ['USL-001', 'USL-002', 'USL-012'],
    modelType: 'shadow-box',
  },
  {
    id: 'USL-006',
    slug: 'invisible-clock',
    name: 'INVISIBLE CLOCK',
    price: 1899,
    description: 'Time is precious. This clock simply refuses to show it.',
    fullDescription:
      'Crafted from Grade-5 brushed titanium and optical sapphire crystal, the Invisible Clock eliminates hands, indices, chimes, and anxiety—leaving only pure uninterrupted transparency.',
    collection: 'Original Useless Products',
    departmentId: 'fashion-accessories',
    category: 'Invisible Gear',
    subcategory: 'Watches',
    productType: 'Original Useless',
    availability: 'In Stock — Always Now',
    inStock: true,
    image: '/products/invisible-clock.png',
    tagline: 'Swiss-Engineered Temporal Denial',
    features: [
      'Hand-free, numeral-free sapphire crystal dial',
      'Grade-5 brushed titanium bezel with ornamental crown',
      'Never runs fast, never runs slow, never informs you',
    ],
    specs: [
      { label: 'Hands / Numerals', value: 'Intentionally Omitted' },
      { label: 'Crystal', value: 'Ultra-Clear Sapphire Glass' },
      { label: 'Accuracy', value: 'Never Wrong, Never Right' },
      { label: 'Bezel', value: 'Grade-5 Brushed Titanium' },
    ],
    relatedIds: ['USL-002', 'USL-004', 'USL-001'],
    modelType: 'ring-clock',
  },
  {
    id: 'USL-007',
    slug: 'fireproof-water',
    name: 'FIREPROOF WATER',
    price: 1999,
    description:
      'Water engineered to remain dramatically unimpressive in the presence of fire. The ultimate useless safety innovation.',
    fullDescription:
      'After 14 months of redundant laboratory testing, USELESS® Chemists successfully confirmed that sealed H₂O remains steadfastly non-flammable. Now bottled with hazard-grade elegance.',
    collection: 'Impossible Inventions',
    departmentId: 'kitchen-dining',
    category: 'Everyday Paradox',
    subcategory: 'Storage Containers',
    productType: 'Impossible Invention',
    availability: 'In Stock — Non-Flammable',
    inStock: true,
    isFeatured: true,
    image: '/products/fireproof-water.png',
    tagline: 'Redundantly Non-Combustible H₂O',
    features: [
      'Guaranteed not to ignite under ordinary kitchen conditions',
      'Laboratory-grade borosilicate cylinder with ember hazard ring',
      'Over-engineered solution to a combustion crisis water never had',
    ],
    specs: [
      { label: 'Flash Point', value: 'Still Not Flammable' },
      { label: 'Chemical Formula', value: 'H₂O (Over-Engineered)' },
      { label: 'Safety Rating', value: 'Unnecessarily Safe' },
      { label: 'Bottle', value: 'Lab-Grade Crystal + Titanium Cap' },
    ],
    relatedIds: ['USL-003', 'USL-001', 'USL-008'],
    modelType: 'water-bottle',
  },
  {
    id: 'USL-008',
    slug: 'square-wheel-pro',
    name: 'SQUARE WHEEL PRO',
    price: 3499,
    description:
      'Introducing a revolutionary wheel with four corners. Why move smoothly when you can experience every bump?',
    fullDescription:
      'Round wheels made commuting dangerously effortless. Square Wheel Pro restores rhythm, drama, and vertical shockwaves to every meter of tarmac with forged carbon spokes and 90° edges.',
    collection: 'Impossible Inventions',
    departmentId: 'automotive',
    category: 'Impossible Mechanics',
    subcategory: 'Wheel Accessories',
    productType: 'Impossible Invention',
    availability: 'In Stock — 4 Corners Verified',
    inStock: true,
    isFeatured: true,
    image: '/products/square-wheel-pro.jpg',
    tagline: '90-Degree Rotational Disruption',
    features: [
      'Forged gunmetal alloy frame with carbon-weave spokes',
      'Acid-lime central torque lock ring',
      'Matte rubber tread precision-molded onto 4 orthogonal faces',
    ],
    specs: [
      { label: 'Corner Geometry', value: '4 × 90.0° Precision Edges' },
      { label: 'Ride Comfort', value: 'Aggressively Rhythmic' },
      { label: 'Hub Assembly', value: 'Carbon Spokes + Acid-Lime Lock' },
      { label: 'Top Speed', value: 'Emotional' },
    ],
    relatedIds: ['USL-009', 'USL-013', 'USL-012'],
    modelType: 'square-wheel',
  },
  {
    id: 'USL-009',
    slug: 'one-wing-360-fan',
    name: 'ONE-WING 360° FAN',
    price: 2799,
    description:
      'A fan featuring one continuous circular wing. Engineering has officially gone in circles.',
    fullDescription:
      'By uniting every fan blade into a single unbroken 360-degree anodized cylinder, the One-Wing 360° Fan achieves whisper-quiet rotational symmetry alongside near-zero air displacement.',
    collection: 'Impossible Inventions',
    departmentId: 'home-appliances',
    category: 'Impossible Mechanics',
    subcategory: 'Fans',
    productType: 'Impossible Invention',
    availability: 'In Stock — Zero Airflow',
    inStock: true,
    isFeatured: true,
    image: '/products/one-wing-fan.png',
    tagline: 'Unbroken Aerodynamic Loop',
    features: [
      'Continuous 360° single-piece aluminum wing ring',
      'Brushless motor spinning in complete visual futility',
      'Zero breeze turbulence; papers on your desk stay undisturbed',
    ],
    specs: [
      { label: 'Blade Count', value: '1 Continuous 360° Ring' },
      { label: 'Air Displacement', value: 'Strictly Philosophical' },
      { label: 'RPM', value: 'Visually Indistinguishable' },
      { label: 'Chassis', value: 'Anodized Aluminum Monoblock' },
    ],
    relatedIds: ['USL-008', 'USL-013', 'USL-003'],
    modelType: 'one-wing-fan',
  },
  {
    id: 'USL-010',
    slug: 'v-refill-pen',
    name: 'V-REFILL PEN',
    price: 899,
    description:
      'One writing nib. Two refills arranged in a V-shaped configuration. Twice the supplies, exactly the same writing experience.',
    fullDescription:
      'Two diverging smoked-sapphire ink barrels meet through an anodized acid-lime convergence collar to feed one single 0.5mm titanium nib—doubling pocket bulk for identical handwriting.',
    collection: 'Impossible Inventions',
    departmentId: 'stationery-office',
    category: 'Stationery & Editorial',
    subcategory: 'Pens',
    productType: 'Impossible Invention',
    availability: 'In Stock — Double Redundancy',
    inStock: true,
    isFeatured: true,
    image: '/products/v-refill-pen.png',
    tagline: 'Bifurcated Ink Architecture',
    features: [
      'Two visible metallic cartridges angled at 60°',
      'Single precision-ground steel writing nib',
      'Guaranteed to draw puzzled glances in every boardroom',
    ],
    specs: [
      { label: 'Nib Output', value: '1 Single Line' },
      { label: 'Internal Refills', value: '2 Diverging Cartridges (60° V)' },
      { label: 'Barrel', value: 'Smoked Sapphire & Titanium' },
      { label: 'Efficiency Gain', value: '0.0%' },
    ],
    relatedIds: ['USL-004', 'USL-011', 'USL-008'],
    modelType: 'v-pen',
  },
  {
    id: 'USL-011',
    slug: 'transparent-newspaper',
    name: 'TRANSPARENT NEWSPAPER',
    price: 1299,
    description:
      'A newspaper made from transparent material. Read between the lines. Literally.',
    fullDescription:
      'Printed in matte titanium-white ink upon optically clear flexible acetate broadsheet, The Useless Times guarantees total editorial transparency—especially over dark obsidian tables.',
    collection: 'Impossible Inventions',
    departmentId: 'stationery-office',
    category: 'Stationery & Editorial',
    subcategory: 'Paper Products',
    productType: 'Impossible Invention',
    availability: 'Daily Edition — Completely Clear',
    inStock: true,
    image: '/products/transparent-newspaper.jpg',
    tagline: 'Optical Journalism Broadsheet',
    features: [
      '100% see-through polymer broadsheet edition',
      'Crisp white editorial columns and paradox charts',
      'Doubles as an extremely inconvenient window pane',
    ],
    specs: [
      { label: 'Substrate', value: 'Flexible Crystal Acetate Film' },
      { label: 'Readability', value: 'Depends on Your Table' },
      { label: 'Ink', value: 'High-Contrast Matte White' },
      { label: 'Editorial Bias', value: '100% Transparent' },
    ],
    relatedIds: ['USL-004', 'USL-010', 'USL-002'],
    modelType: 'clear-sheet',
  },
  {
    id: 'USL-012',
    slug: 'infinite-capacity-bag',
    name: 'INFINITE CAPACITY BAG',
    price: 4999,
    description:
      'An extraordinary bag with unlimited theoretical storage capacity. Practical storage remains a mystery.',
    fullDescription:
      'Constructed in structured matte ballistic carbon weave, its interior opens onto a receding architectural void of concentric lime-lit thresholds. Items placed inside are theoretically safe forever.',
    collection: 'Impossible Inventions',
    departmentId: 'travel-lifestyle',
    category: 'Everyday Paradox',
    subcategory: 'Backpacks',
    productType: 'Paradox Hardware',
    availability: 'Limited Stock — Depth Unknown',
    inStock: true,
    isFeatured: true,
    image: '/products/infinite-capacity-bag.png',
    tagline: 'Non-Euclidean Carryall Vessel',
    features: [
      'Ballistic carbon-weave exterior silhouette',
      'Receding optical infinity portal interior',
      'Theoretical capacity: ∞ liters; key retrieval time: ∞ hours',
    ],
    specs: [
      { label: 'Theoretical Volume', value: '∞ Liters' },
      { label: 'Practical Volume', value: 'Lost Your Keys' },
      { label: 'Exterior', value: 'Ballistic Matte Carbon Weave' },
      { label: 'Interior Lining', value: 'Receding Architectural Void' },
    ],
    relatedIds: ['USL-005', 'USL-008', 'USL-013'],
    modelType: 'void-bag',
  },
  {
    id: 'USL-013',
    slug: 'dual-direction-telescope',
    name: 'DUAL-DIRECTION TELESCOPE',
    price: 5499,
    description:
      'Two optical tubes positioned in a V shape, allowing one eye to observe two different directions simultaneously. Confusion included.',
    fullDescription:
      'Machined from solid aerospace titanium with acid-lime multi-coated objectives, this monocular instrument splits a single eyepiece across two 60-degree diverging optical barrels for immediate spatial disorientation.',
    collection: 'Impossible Inventions',
    departmentId: 'travel-lifestyle',
    category: 'Impossible Mechanics',
    subcategory: 'Lifestyle Gadgets',
    productType: 'Impossible Invention',
    availability: 'In Stock — Bifocal Chaos',
    inStock: true,
    isFeatured: true,
    image: '/products/dual-direction-telescope.jpg',
    tagline: 'Split-Horizon Optical Instrument',
    features: [
      'Single rear rubber eyepiece feeding dual prism junction',
      'Two diverging CNC-machined barrels at 60°',
      'Simultaneous east-west horizon confusion',
    ],
    specs: [
      { label: 'Eyepieces', value: '1 Monocular Input' },
      { label: 'Objective Tubes', value: '2 Diverging Barrels (60°)' },
      { label: 'Coating', value: 'Acid-Lime Anti-Reflective' },
      { label: 'Spatial Clarity', value: 'Guaranteed Disorientation' },
    ],
    relatedIds: ['USL-008', 'USL-009', 'USL-012'],
    modelType: 'dual-telescope',
  },
];

const EXTRA_RAW: RawExtraProduct[] = [
  // DEPT 01: Electronics & Mobile Accessories (6)
  {
    id: 'USL-014',
    name: 'REVERSE-CHARGING ADAPTER',
    price: 1799,
    departmentId: 'electronics-mobile',
    subcategory: 'Chargers',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Drains Fast',
    inStock: true,
    isNew: true,
    tagline: '120W Active Battery Depletion Brick',
    description:
      'Plug in your phone and watch battery percentage drop at flagship speeds.',
    fullDescription:
      'Engineered with bidirectional gallium-nitride inefficiency, this heavy matte brick gently siphons charge out of your smartphone back into the wall socket where it feels safer.',
    features: [
      'Fast-deplete USB-C PD protocol up to -120W',
      'LED indicator glows brighter as phone dies',
      'Guarantees screen-free evenings in 12 minutes',
    ],
    specs: [
      { label: 'Output', value: '-120W Reverse PD' },
      { label: 'Ports', value: '2 × Unhelpful USB-C' },
      { label: 'Efficiency', value: '-94%' },
    ],
    modelType: 'reverse-charger',
    artMotif: 'charger',
  },
  {
    id: 'USL-015',
    name: 'SILENT ALARM CLOCK PRO',
    price: 2199,
    departmentId: 'electronics-mobile',
    subcategory: 'Smart Gadgets',
    category: 'Invisible Gear',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Peaceful Oversleeping',
    inStock: true,
    tagline: 'Zero-Decibel Morning Respect Module',
    description:
      'An alarm clock that respects your sleep enough to never ring, buzz or flash.',
    fullDescription:
      'Armed with a precision quartz heart and disconnected speaker coil, Silent Alarm Clock Pro celebrates 7:00 AM privately inside its titanium chassis without disturbing you.',
    features: [
      'Internal speaker intentionally absent',
      'Snooze button triggers pure moral reassurance',
      'OLED screen turns off at alarm time',
    ],
    specs: [
      { label: 'Volume', value: '0.0 dB Max' },
      { label: 'Snooze Interval', value: 'Infinite' },
      { label: 'Punctuality', value: 'Negotiable' },
    ],
    modelType: 'silent-alarm',
    artMotif: 'alarm',
  },
  {
    id: 'USL-016',
    name: 'TANGLE-FREE WIRELESS CABLE',
    price: 699,
    departmentId: 'electronics-mobile',
    subcategory: 'Cables',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Air Core',
    inStock: true,
    tagline: 'Two USB-C Connectors, Zero Wire Between',
    description:
      'Two braided titanium plugs separated by 1.5 meters of uninterrupted atmosphere.',
    fullDescription:
      'Never untangle a charging cable again. Simply plug one connector into your laptop, the other into your phone, and marvel at the wireless gap between them.',
    features: [
      'Zero copper latency; zero electron transfer',
      'Military-grade imaginary braided sleeve',
      'Fits inside literally any pocket',
    ],
    specs: [
      { label: 'Length', value: '1.5m (Theoretical)' },
      { label: 'Data Rate', value: '0 Mbps' },
      { label: 'Weight', value: '14g (2 Plugs Only)' },
    ],
    modelType: 'monolith-gadget',
    artMotif: 'circuit',
  },
  {
    id: 'USL-017',
    name: 'MONO-BEATS ZERO EARPHONES',
    price: 2999,
    departmentId: 'electronics-mobile',
    subcategory: 'Earphones',
    category: 'Atmospheric',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Pure Thoughts',
    inStock: true,
    tagline: 'Solid Acoustic Titanium Earplugs',
    description:
      'Sculpted in-ear monitors tuned exclusively for hearing your own thoughts.',
    fullDescription:
      'Contains zero drivers, zero Bluetooth chips, and zero microphones—machined from solid brushed aluminum to maximize overthinking during transit.',
    features: [
      'Solid billet drivers with infinite battery life',
      'Zero firmware updates ever required',
      'Blocks music completely',
    ],
    specs: [
      { label: 'Frequency Range', value: '0 Hz – 0 Hz' },
      { label: 'Battery Life', value: 'Eternal' },
      { label: 'Driver Size', value: 'Solid Metal' },
    ],
    modelType: 'monolith-gadget',
    artMotif: 'circuit',
  },
  {
    id: 'USL-018',
    name: 'ZERO-CAPACITY POWER BANK',
    price: 1599,
    departmentId: 'electronics-mobile',
    subcategory: 'Power Banks',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Airline Approved',
    inStock: true,
    tagline: '0 mAh Heavy-Duty Obsidian Brick',
    description:
      'Substantial matte-black pocket weight engineered with zero lithium cells inside.',
    fullDescription:
      'Feels reassuringly dense at 420 grams thanks to a solid basalt core. Passes every airport security screening because it stores precisely zero joules of energy.',
    features: [
      'Four LED indicators permanently showing 0%',
      'Solid stone core mimics 20,000 mAh heft',
      'Never overheats or swells',
    ],
    specs: [
      { label: 'Capacity', value: '0 mAh' },
      { label: 'Core', value: 'Machined Basalt' },
      { label: 'Mass', value: '420 g' },
    ],
    modelType: 'reverse-charger',
    artMotif: 'charger',
  },
  {
    id: 'USL-019',
    name: 'SCREEN-FREE PHONE CASE',
    price: 949,
    departmentId: 'electronics-mobile',
    subcategory: 'Phone Cases',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Full Privacy',
    inStock: true,
    tagline: '360° Front-and-Back Opaque Armor',
    description:
      'Protects your screen from scratches by sealing both front and back in solid carbon.',
    fullDescription:
      'Drop your phone anywhere with complete confidence—you cannot crack a screen you can no longer access, view, or unlock.',
    features: [
      'Total privacy from every viewing angle (100% blocked)',
      'Zero screen time guaranteed',
      'Includes dummy magnetic charging ring',
    ],
    specs: [
      { label: 'Transparency', value: '0%' },
      { label: 'Drop Rating', value: 'Irrelevant' },
      { label: 'Material', value: 'Solid Matte Polycarbonate' },
    ],
    modelType: 'shadow-box',
    artMotif: 'circuit',
  },

  // DEPT 02: Home Appliances (5 extra + USL-009 = 6)
  {
    id: 'USL-020',
    name: 'HYDROPHOBIC WATERPROOF SPONGE',
    price: 649,
    departmentId: 'home-appliances',
    subcategory: 'Cleaning Appliances',
    category: 'Everyday Paradox',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Bone Dry',
    inStock: true,
    isNew: true,
    tagline: 'Nano-Coated Super-Repellent Scrub Block',
    description:
      'A luxury kitchen sponge chemically treated to repel 100% of water and soap.',
    fullDescription:
      'Watch spills bead dramatically and roll off the counter while your dishes remain untouched. Coated in industrial hydrophobic fluoropolymer.',
    features: [
      'Zero water absorption even when submerged',
      'Never develops sponge odor because it stays dry',
      'Pushes puddles cleanly onto the floor',
    ],
    specs: [
      { label: 'Absorption', value: '0.0 mL' },
      { label: 'Contact Angle', value: '168° Super-Hydrophobic' },
      { label: 'Cleanliness', value: 'Unconfirmed' },
    ],
    modelType: 'sponge-cube',
    artMotif: 'sponge',
  },
  {
    id: 'USL-021',
    name: 'HEATLESS AMBIENT TOASTER',
    price: 3199,
    departmentId: 'home-appliances',
    subcategory: 'Household Gadgets',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Room Temp Crisp',
    inStock: true,
    tagline: 'Two-Slice Bread Appreciation Chamber',
    description:
      'Lowers your bread softly for 3 minutes, then pops it back out completely untoasted.',
    fullDescription:
      'All the mechanical satisfaction of a brushed-steel spring lever with zero thermal alteration to artisanal sourdough.',
    features: [
      'Precision 7-level dial selecting room temperature',
      'Warm orange LED strips mimic heating coils visually',
      'Consumes 0.5W just for the spring pop',
    ],
    specs: [
      { label: 'Peak Temp', value: '24°C Ambient' },
      { label: 'Browning Levels', value: '0 to 0' },
      { label: 'Spring Pop', value: 'Crisp & Dramatic' },
    ],
    modelType: 'shadow-box',
    artMotif: 'cube',
  },
  {
    id: 'USL-022',
    name: 'BLACKOUT CEILING LAMP',
    price: 2899,
    departmentId: 'home-appliances',
    subcategory: 'Lighting',
    category: 'Atmospheric',
    collection: 'Original Useless Products',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Dimmer Than Off',
    inStock: true,
    tagline: 'Zero-Lumen Architectural Fixture',
    description:
      'Draws power smoothly while radiating matte obsidian stillness across the room.',
    fullDescription:
      'Designed for minimalist lofts where switching on a lamp should only confirm your commitment to darkness.',
    features: [
      'Hand-blown opaque obsidian glass shade',
      'Stepless rotary dimmer from Dark to Pitch Black',
      'Includes matte black LED filament',
    ],
    specs: [
      { label: 'Luminous Flux', value: '0 lm' },
      { label: 'Color Temp', value: '0 K' },
      { label: 'Finish', value: 'Anodized Matte Charcoal' },
    ],
    modelType: 'dark-lamp',
    artMotif: 'orb',
  },
  {
    id: 'USL-023',
    name: 'FROST-FREE ROOM WARMER COOLER',
    price: 4299,
    departmentId: 'home-appliances',
    subcategory: 'Cooling Appliances',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'Limited Stock — Neutral Temp',
    inStock: true,
    tagline: 'Thermodynamic Equilibrium Tower',
    description:
      'Simultaneously intakes room air and exhausts the exact same air unchanged.',
    fullDescription:
      'Engineered to honor the First Law of Thermodynamics without inconveniencing your indoor climate by even half a degree.',
    features: [
      'Digital display confidently prints current room temp',
      'Whisper-quiet bypass ducting',
      'Acid-lime accent ring glows with confidence',
    ],
    specs: [
      { label: 'BTU Cooling', value: '0 BTU/hr' },
      { label: 'Noise Floor', value: '22 dB Hum' },
      { label: 'Impact', value: 'Purely Psychological' },
    ],
    modelType: 'canister',
    artMotif: 'orb',
  },
  {
    id: 'USL-024',
    name: 'TANGLE-MAX LAUNDRY CAPSULE',
    price: 899,
    departmentId: 'home-appliances',
    subcategory: 'Washing Accessories',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Knot Guaranteed',
    inStock: true,
    tagline: 'Titanium Drum-Knot Optimizer',
    description:
      'Drop into your washer to guarantee every sleeve ties into an unsolvable Gordian knot.',
    fullDescription:
      'Weighted asymmetrically in brushed steel to maximize garment entanglement during high-RPM spin cycles.',
    features: [
      'Aerodynamic knot-inducing fins',
      'Safe for cotton, brutal on patience',
      'Reusable indefinitely',
    ],
    specs: [
      { label: 'Weight', value: '185 g' },
      { label: 'Material', value: '316L Stainless Steel' },
      { label: 'Lint Reduction', value: '0%' },
    ],
    modelType: 'cubic-ball',
    artMotif: 'orb',
  },

  // DEPT 03: Fashion & Accessories (5 extra + USL-002 + USL-006 = 7)
  {
    id: 'USL-025',
    name: 'SOLELESS RUNNING SNEAKERS',
    price: 4499,
    departmentId: 'fashion-accessories',
    subcategory: 'Shoes',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Ground Contact',
    inStock: true,
    isNew: true,
    tagline: '100% Barefoot Knit Upper Architecture',
    description:
      'Luxury carbon-knit uppers crafted without midsoles or outsoles for authentic pavement feel.',
    fullDescription:
      'Experience gravel, puddles, and hot asphalt in high-fashion breathable Primeknit while still enjoying crisp reflective laces.',
    features: [
      'Zero cushioning; infinite ground feedback',
      'Acid-lime lace aglets',
      'Lightweight upper frame holds shape around ankles',
    ],
    specs: [
      { label: 'Stack Height', value: '0 mm' },
      { label: 'Heel Drop', value: '0 mm' },
      { label: 'Outsole', value: 'Your Socks' },
    ],
    modelType: 'soleless-shoe',
    artMotif: 'frame',
  },
  {
    id: 'USL-026',
    name: 'BLACKOUT TITANIUM SUNGLASSES',
    price: 2699,
    departmentId: 'fashion-accessories',
    subcategory: 'Sunglasses',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — 0% Visible Light',
    inStock: true,
    tagline: 'Solid Carbon Lenses — Total Glare Immunity',
    description:
      'Blocks 100% of UV rays by blocking 100% of all visible light altogether.',
    fullDescription:
      'Machined titanium browline frames fitted with solid matte-black carbon plates instead of tinted glass. You will never squint again.',
    features: [
      '0% light transmission rating',
      'Precision spring hinges',
      'Includes microfiber cloth for cleaning opaque metal',
    ],
    specs: [
      { label: 'VLT Rating', value: '0.00%' },
      { label: 'Frame', value: 'Brushed Grade-2 Titanium' },
      { label: 'Navigation', value: 'By Memory' },
    ],
    modelType: 'shadow-box',
    artMotif: 'mirror',
  },
  {
    id: 'USL-027',
    name: 'NO-POCKET TAILORED BLAZER',
    price: 5999,
    departmentId: 'fashion-accessories',
    subcategory: 'Clothing',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'Made to Disappoint',
    inStock: true,
    tagline: 'Ultra-Clean Silhouettes With Fake Welts',
    description:
      'Architectural wool jacket featuring six meticulously stitched pocket flaps that open onto nothing.',
    fullDescription:
      'Hands belong by your sides. Every external and internal pocket is sewn shut at the atelier to preserve uncompromising geometric drape.',
    features: [
      'Six purely decorative pocket welts',
      'Structured matte charcoal Italian-style weave',
      'Acid-lime inner seam piping',
    ],
    specs: [
      { label: 'Storage', value: '0 Items' },
      { label: 'Lapel', value: 'Sharp Peak' },
      { label: 'Buttons', value: 'Matte Horn' },
    ],
    modelType: 'void-bag',
    artMotif: 'frame',
  },
  {
    id: 'USL-028',
    name: 'WEIGHTLESS MERCURY RING',
    price: 1599,
    departmentId: 'fashion-accessories',
    subcategory: 'Jewellery',
    category: 'Invisible Gear',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — All Sizes',
    inStock: true,
    tagline: 'Open-Gap Architectural Finger Band',
    description:
      'An understated titanium band engineered with a gap wide enough to slip off effortlessly.',
    fullDescription:
      'Brushed matte sterling finish paired with deliberate structural detachment so you can misplace luxury within minutes.',
    features: [
      'Minimalist C-ring geometry',
      'Acid-lime interior engraving',
      'Zero clasp security',
    ],
    specs: [
      { label: 'Alloy', value: 'Brushed Titanium' },
      { label: 'Retention', value: 'Optimistic' },
      { label: 'Width', value: '4.5 mm' },
    ],
    modelType: 'ring-clock',
    artMotif: 'ring',
  },
  {
    id: 'USL-029',
    name: 'BOTTOMLESS CLUTCH POUCH',
    price: 2299,
    departmentId: 'fashion-accessories',
    subcategory: 'Bags',
    category: 'Everyday Paradox',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Open Base',
    inStock: true,
    tagline: 'Seamless Pass-Through Evening Bag',
    description:
      'Zip it open at the top, drop your lipstick in, watch it exit smoothly onto the floor.',
    fullDescription:
      'Designed for red carpets where carrying personal belongings is beneath you—featuring a luxury zipper top and a symmetrically open bottom.',
    features: [
      'Matte vegan-carbon exterior',
      'Zero internal clutter accumulation',
      'Gunmetal YKK luxury top zip',
    ],
    specs: [
      { label: 'Retention Time', value: '0.2 Seconds' },
      { label: 'Weight', value: '190 g' },
      { label: 'Strap', value: 'Detachable Chain' },
    ],
    modelType: 'void-bag',
    artMotif: 'frame',
  },

  // DEPT 04: Furniture & Home Decor (5 extra + USL-005 = 6)
  {
    id: 'USL-030',
    name: 'UNCOMFORTABLE ERGONOMIC CHAIR',
    price: 8999,
    departmentId: 'furniture-decor',
    subcategory: 'Chairs',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Anti-Posture',
    inStock: true,
    isNew: true,
    tagline: 'Active Sitting Rejection Sculpture',
    description:
      'A sleek designer chair whose seat tilts forward 18° the moment someone sits down.',
    fullDescription:
      'Encourages standing breaks every 4 seconds via a counter-weighted brushed-steel seat pan angled to politely evict guests.',
    features: [
      'Dynamic 18° forward ejection geometry',
      'Cold-rolled brushed steel frame',
      'Guaranteed zero afternoon couch naps',
    ],
    specs: [
      { label: 'Max Comfort Duration', value: '3.8 Seconds' },
      { label: 'Tilt Angle', value: '+18° Forward' },
      { label: 'Frame', value: '304 Brushed Steel' },
    ],
    modelType: 'uncomfortable-chair',
    artMotif: 'chair',
  },
  {
    id: 'USL-031',
    name: 'SLANTED COFFEE TABLE (15°)',
    price: 6499,
    departmentId: 'furniture-decor',
    subcategory: 'Tables',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Gravity Tested',
    inStock: true,
    tagline: 'Architectural Kinetic Surface',
    description:
      'A blackened-ash living room table permanently inclined at an exciting 15-degree angle.',
    fullDescription:
      'Turns setting down a mug of coffee into a thrilling daily test of surface friction and reflexes.',
    features: [
      'Matte charred-oak veneer top',
      'Asymmetrical carbon-steel hairpin legs',
      'Acid-lime angle gauge embedded in corner',
    ],
    specs: [
      { label: 'Incline', value: '15.0° Fixed' },
      { label: 'Cup Retention', value: 'Unlikely' },
      { label: 'Width', value: '110 cm' },
    ],
    modelType: 'uncomfortable-chair',
    artMotif: 'chair',
  },
  {
    id: 'USL-032',
    name: 'ECHO-AMPLIFYING WALL PANEL',
    price: 3299,
    departmentId: 'furniture-decor',
    subcategory: 'Wall Decor',
    category: 'Atmospheric',
    collection: 'Original Useless Products',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Loud',
    inStock: true,
    tagline: 'Anti-Acoustic Reverberation Tile',
    description:
      'Looks like acoustic foam, crafted from resonant polished steel to multiply echoes.',
    fullDescription:
      'Make every studio apartment feel like an empty marble cathedral during video calls.',
    features: [
      'Precision-stamped resonant steel ridges',
      'Increases room reverb by +40%',
      'Magnetic wall mount',
    ],
    specs: [
      { label: 'NRC Rating', value: '-0.45' },
      { label: 'Material', value: 'Polished Stainless Sheet' },
      { label: 'Size', value: '60 × 60 cm' },
    ],
    modelType: 'shadow-box',
    artMotif: 'cube',
  },
  {
    id: 'USL-033',
    name: 'LIDLESS TRANSPARENT STORAGE CRATE',
    price: 1899,
    departmentId: 'furniture-decor',
    subcategory: 'Storage',
    category: 'Invisible Gear',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Exposed Clutter',
    inStock: true,
    tagline: 'Brutalist Clutter Visibility System',
    description:
      'Organize mess without hiding a single stray cable from judgmental visitors.',
    fullDescription:
      'Ultra-clear polycarbonate crate engineered with zero privacy walls and zero dust protection.',
    features: [
      'Optical clarity reveals every receipt inside',
      'Stackable up to zero tiers safely',
      'Acid-lime corner bumpers',
    ],
    specs: [
      { label: 'Privacy', value: '0%' },
      { label: 'Capacity', value: '28 Liters of Shame' },
      { label: 'Lid', value: 'Omitted' },
    ],
    modelType: 'clear-sheet',
    artMotif: 'cube',
  },
  {
    id: 'USL-034',
    name: 'SELF-WRINKLING SILK PILLOWCASE',
    price: 1399,
    departmentId: 'furniture-decor',
    subcategory: 'Bedroom Accessories',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Pre-Creased',
    inStock: true,
    tagline: 'Pre-Crumpled Luxury Weave',
    description:
      'Tailored with permanent heat-set creases so your bed always looks recently panicked.',
    fullDescription:
      'Saves you the effort of wrinkling crisp hotel linen—arrives pre-aged and philosophically exhausted.',
    features: [
      'Matte charcoal weave',
      'Permanent origami-grade creases',
      'Hidden zip closure',
    ],
    specs: [
      { label: 'Thread Count', value: '400 Chaotic' },
      { label: 'Ironable', value: 'Strictly Forbidden' },
      { label: 'Dimensions', value: '50 × 75 cm' },
    ],
    modelType: 'notebook',
    artMotif: 'frame',
  },

  // DEPT 05: Stationery & Office (3 extra + USL-004 + USL-010 + USL-011 = 6)
  {
    id: 'USL-035',
    name: 'INK-LEAVING GRAPHITE ERASER',
    price: 499,
    departmentId: 'stationery-office',
    subcategory: 'Desk Accessories',
    category: 'Everyday Paradox',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Smudge Pro',
    inStock: true,
    tagline: 'Carbon-Infused Mistake Amplifier',
    description:
      'An architectural black eraser formulated to turn small pencil typos into dramatic charcoal smears.',
    fullDescription:
      'Why erase quietly when you can convert minor calculation errors into bold abstract expressionism across the page?',
    features: [
      'Sheds rich dark graphite residue per stroke',
      'Minimalist sleeve with acid-lime grip band',
      'Zero clean paper recovery',
    ],
    specs: [
      { label: 'Erase Rate', value: '-85%' },
      { label: 'Smudge Radius', value: 'High' },
      { label: 'Weight', value: '32 g' },
    ],
    modelType: 'shadow-box',
    artMotif: 'cube',
  },
  {
    id: 'USL-036',
    name: 'ZERO-MAGNET PAPERCLIP ORGANISER',
    price: 749,
    departmentId: 'stationery-office',
    subcategory: 'Organisers',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Repulsive',
    inStock: true,
    tagline: 'Reverse-Polarity Desk Tray',
    description:
      'A sleek milled-aluminum desk dish engineered to gently scatter paperclips across your desk.',
    fullDescription:
      'Fitted with an inverted convex dome floor that guarantees nothing ever stays centered inside.',
    features: [
      'CNC-milled dark anodized tray',
      'Subtle convex slope launches clips outward',
      'Looks immaculate when completely empty',
    ],
    specs: [
      { label: 'Magnetism', value: '0 Gauss' },
      { label: 'Slope', value: '6° Outward' },
      { label: 'Finish', value: 'Bead-Blasted Obsidian' },
    ],
    modelType: 'ring-clock',
    artMotif: 'ring',
  },
  {
    id: 'USL-037',
    name: 'INFINITE-LOOP STAPLER',
    price: 1199,
    departmentId: 'stationery-office',
    subcategory: 'Office Gadgets',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Staple Free',
    inStock: true,
    tagline: 'Satisfying Click, Zero Binding',
    description:
      'Delivers an authoritative mechanical clack without piercing, folding, or holding any paper together.',
    fullDescription:
      'Internal spring hammer strikes an acoustic titanium anvil so you sound extraordinarily productive while leaving pages loose.',
    features: [
      'Precision-tuned 68 dB executive click',
      'Accepts zero staple sizes',
      'Weighted desk presence',
    ],
    specs: [
      { label: 'Sheet Capacity', value: '0 Pages' },
      { label: 'Acoustic Output', value: 'Authoritative Clack' },
      { label: 'Chassis', value: 'Die-Cast Zinc' },
    ],
    modelType: 'v-pen',
    artMotif: 'frame',
  },

  // DEPT 06: Sports & Fitness (6)
  {
    id: 'USL-038',
    name: '0.01G AEROGEL DUMBBELL',
    price: 3899,
    departmentId: 'sports-fitness',
    subcategory: 'Fitness Equipment',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Effortless Gains',
    inStock: true,
    isNew: true,
    tagline: 'Heavy-Looking Carbon Studio Weight',
    description:
      'Looks like a 25kg Olympic hex dumbbell. Weighs less than a paperclip.',
    fullDescription:
      'Sculpted from ultra-light hollow carbon foam and finished in forged iron paint—ideal for flexing effortlessly on video calls.',
    features: [
      'Stamped "25 KG" in bold industrial numerals',
      'Actual mass: 0.01 grams (plus air)',
      'Zero muscle strain, maximum mirror confidence',
    ],
    specs: [
      { label: 'Displayed Weight', value: '25.0 KG' },
      { label: 'Actual Weight', value: '0.01 g' },
      { label: 'Grip', value: 'Knurled Foam' },
    ],
    modelType: 'cubic-ball',
    artMotif: 'cube',
  },
  {
    id: 'USL-039',
    name: 'CUBIC BASKETBALL',
    price: 2199,
    departmentId: 'sports-fitness',
    subcategory: 'Sports Balls',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Unpredictable Bounce',
    inStock: true,
    tagline: '6-Sided Streetball Disruption',
    description:
      'Pebbled full-grain composite leather stretched over six crisp flat planes.',
    fullDescription:
      'Dribble once and sprint in whichever random compass bearing physics chooses next.',
    features: [
      'Authentic pebbled channel seams',
      'Zero rolling off the court',
      'Bounces exclusively at surprising angles',
    ],
    specs: [
      { label: 'Faces', value: '6 Equal Squares' },
      { label: 'Air Pressure', value: '8 PSI' },
      { label: 'Predictability', value: '0%' },
    ],
    modelType: 'cubic-ball',
    artMotif: 'cube',
  },
  {
    id: 'USL-040',
    name: 'BELTLESS STATIONARY TREADMILL',
    price: 9999,
    departmentId: 'sports-fitness',
    subcategory: 'Exercise Accessories',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — 0 KM/H',
    inStock: true,
    tagline: 'Ultra-Minimalist Concrete Standing Deck',
    description:
      'A sleek digital console mounted above a non-moving solid steel floor plate.',
    fullDescription:
      'Monitors how long you contemplate exercising while maintaining an unwavering 0.0 km/h pace.',
    features: [
      'Illuminated speed readout locked at 0.0',
      'Heart-rate sensor measures reluctance',
      'Zero belt maintenance required',
    ],
    specs: [
      { label: 'Top Speed', value: '0.0 km/h' },
      { label: 'Incline', value: '0%' },
      { label: 'Calories Burned', value: 'Theoretical' },
    ],
    modelType: 'uncomfortable-chair',
    artMotif: 'frame',
  },
  {
    id: 'USL-041',
    name: 'INFINITE-KNOT JUMP ROPE',
    price: 899,
    departmentId: 'sports-fitness',
    subcategory: 'Training Accessories',
    category: 'Impossible Mechanics',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Pre-Tangled',
    inStock: true,
    tagline: 'Cordless Machined Handles',
    description:
      'Two weighted ball-bearing handles with zero rope connecting them.',
    fullDescription:
      'Master double-unders in tiny apartments without ever risking a shin bruise or ceiling fan collision.',
    features: [
      'ABEC-9 bearings spin endlessly in thin air',
      'Zero trip hazard',
      'Folds to fit any pocket',
    ],
    specs: [
      { label: 'Rope Length', value: '0.0 m' },
      { label: 'Bearing Speed', value: 'High' },
      { label: 'Cardio Honesty', value: 'Optional' },
    ],
    modelType: 'v-pen',
    artMotif: 'orb',
  },
  {
    id: 'USL-042',
    name: 'PERMANENT-ANCHOR YOGA MAT',
    price: 2499,
    departmentId: 'sports-fitness',
    subcategory: 'Outdoor Equipment',
    category: 'Everyday Paradox',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — 18 KG',
    inStock: true,
    tagline: 'Cast-Iron Reinforced Meditation Slab',
    description:
      'Never curls at the corners because it is reinforced with a solid 18kg steel sheet.',
    fullDescription:
      'Getting it to your studio counts as your entire strength workout.',
    features: [
      'Guaranteed flat lay on any floor',
      'Anti-roll-up rigid core',
      'Matte charcoal rubber top skin',
    ],
    specs: [
      { label: 'Mass', value: '18.0 KG' },
      { label: 'Flexibility', value: '0°' },
      { label: 'Thickness', value: '12 mm' },
    ],
    modelType: 'clear-sheet',
    artMotif: 'frame',
  },
  {
    id: 'USL-043',
    name: 'ONE-WAY STOPWATCH',
    price: 1299,
    departmentId: 'sports-fitness',
    subcategory: 'Training Accessories',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Cannot Reset',
    inStock: true,
    tagline: 'Continuous Lifetime Timer',
    description:
      'Starts ticking at the factory and features zero pause, split, or reset buttons.',
    fullDescription:
      'Tracks the unbroken passage of time since assembly so every lap feels delightfully belated.',
    features: [
      'Single ornamental top plunger (non-functional)',
      'Anodized obsidian chronometer casing',
      'Brutal honesty in milliseconds',
    ],
    specs: [
      { label: 'Reset Function', value: 'None' },
      { label: 'Lap Memory', value: '1 (Forever)' },
      { label: 'Waterproof', value: '50m Unverified' },
    ],
    modelType: 'ring-clock',
    artMotif: 'alarm',
  },

  // DEPT 07: Beauty & Personal Care (6)
  {
    id: 'USL-044',
    name: 'YESTERDAY-REFLECTING MIRROR',
    price: 3999,
    departmentId: 'beauty-care',
    subcategory: 'Mirrors',
    category: 'Everyday Paradox',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — 24h Latency',
    inStock: true,
    isNew: true,
    tagline: 'Retrospective Optical Vanity',
    description:
      'A sleek obsidian-framed vanity mirror calibrated to reflect how you looked yesterday.',
    fullDescription:
      'Check how great your hair was 24 hours ago while remaining blissfully unaware of today’s bedhead.',
    features: [
      'Optical latency: exactly 86,400 seconds',
      'Brushed chrome ring stand',
      'Soft nostalgic rim illumination',
    ],
    specs: [
      { label: 'Refresh Rate', value: '1 Frame / Day' },
      { label: 'Latency', value: '24 Hours' },
      { label: 'Accuracy', value: 'Historical' },
    ],
    modelType: 'yesterday-mirror',
    artMotif: 'mirror',
  },
  {
    id: 'USL-045',
    name: 'TOOTHLESS TITANIUM COMB',
    price: 1199,
    departmentId: 'beauty-care',
    subcategory: 'Grooming Accessories',
    category: 'Impossible Mechanics',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Snag Free',
    inStock: true,
    tagline: 'Solid Edge Hair Glider',
    description:
      'CNC-machined from solid titanium with zero teeth—guaranteed never to pull a single hair.',
    fullDescription:
      'Glides serenely across the surface of your hairstyle without altering a single strand.',
    features: [
      'Zero snags, zero parting, zero detangling',
      'Aerospace Grade-5 brushed edge',
      'Engraved millimeter scale for admiring hair',
    ],
    specs: [
      { label: 'Tooth Count', value: '0' },
      { label: 'Material', value: 'Grade-5 Titanium' },
      { label: 'Static Charge', value: 'Zero' },
    ],
    modelType: 'clear-sheet',
    artMotif: 'frame',
  },
  {
    id: 'USL-046',
    name: 'DEHYDRATED MOISTURIZER JAR',
    price: 1899,
    departmentId: 'beauty-care',
    subcategory: 'Skincare Accessories',
    category: 'Atmospheric',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Ultra Dry',
    inStock: true,
    tagline: '100% Moisture-Free Glass Apothecary',
    description:
      'A heavy frosted glass skincare jar filled with thoroughly dehydrated nothing.',
    fullDescription:
      'Apply an imaginary dab every morning for zero greasiness, zero residue, and zero hydration.',
    features: [
      'Frosted obsidian glass vessel',
      'Hypoallergenic air interior',
      'TSA liquid-limit exempt',
    ],
    specs: [
      { label: 'Hydration Index', value: '0%' },
      { label: 'Texture', value: 'Gaseous' },
      { label: 'Net Volume', value: '50 mL Void' },
    ],
    modelType: 'bottle',
    artMotif: 'orb',
  },
  {
    id: 'USL-047',
    name: 'NON-MAGNIFYING 1:1 COMPACT',
    price: 1499,
    departmentId: 'beauty-care',
    subcategory: 'Mirrors',
    category: 'Invisible Gear',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Unhelpful',
    inStock: true,
    tagline: '0.5× Shrinking Reality Compact',
    description:
      'Features a subtly convex lens that makes your reflection appear mysteriously far away.',
    fullDescription:
      'Keep perspective on life by viewing your face as though standing across the street.',
    features: [
      '0.5× de-magnification optics',
      'Magnetic obsidian clamshell',
      'Acid-lime hinge pin',
    ],
    specs: [
      { label: 'Zoom', value: '0.5× (Outward)' },
      { label: 'Diameter', value: '78 mm' },
      { label: 'Ego Check', value: 'Effective' },
    ],
    modelType: 'yesterday-mirror',
    artMotif: 'mirror',
  },
  {
    id: 'USL-048',
    name: 'UNSCENTED LUXURY PERFUME',
    price: 2999,
    departmentId: 'beauty-care',
    subcategory: 'Personal Care Gadgets',
    category: 'Atmospheric',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Odorless',
    inStock: true,
    tagline: 'Distilled Nothing Eau De Void',
    description:
      'Atomizes crystal-pure odorless mist so everyone wonders what invisible aura you bought.',
    fullDescription:
      'Top notes: nothing. Heart notes: silence. Base notes: pure confidence.',
    features: [
      'High-pressure fine-mist brass atomizer',
      'Leaves zero scent trail',
      'Safe for fragrance-free offices',
    ],
    specs: [
      { label: 'Sillage', value: '0 cm' },
      { label: 'Longevity', value: 'Instantaneous' },
      { label: 'Notes', value: 'None / None / None' },
    ],
    modelType: 'bottle',
    artMotif: 'vessel',
  },
  {
    id: 'USL-049',
    name: 'SLOTLESS BRUSH ORGANISER',
    price: 1299,
    departmentId: 'beauty-care',
    subcategory: 'Beauty Organisers',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Solid Block',
    inStock: true,
    tagline: 'Monolithic Vanity Pedestal',
    description:
      'A heavy machined resin block with painted black circles where brush holes could have been.',
    fullDescription:
      'Celebrates the sculptural minimalism of vanity storage without allowing any tools inside.',
    features: [
      'Solid weighted base',
      'Trompe-l’œil matte hole graphics',
      'Zero clutter interior',
    ],
    specs: [
      { label: 'Hole Depth', value: '0.0 mm' },
      { label: 'Slots', value: '6 Painted' },
      { label: 'Mass', value: '950 g' },
    ],
    modelType: 'shadow-box',
    artMotif: 'cube',
  },

  // DEPT 08: Kitchen & Dining (5 extra + USL-007 = 6)
  {
    id: 'USL-050',
    name: 'BOTTOMLESS ESPRESSO CUP',
    price: 1099,
    departmentId: 'kitchen-dining',
    subcategory: 'Dining Accessories',
    category: 'Everyday Paradox',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Instant Spill',
    inStock: true,
    isNew: true,
    tagline: 'Zero-Retention Matte Ceramic Sleeve',
    description:
      'Hand-thrown obsidian porcelain cup featuring an elegantly open cylinder floor.',
    fullDescription:
      'Never over-caffeinate again. Pour a double shot directly into the cup and watch it immediately hydrate your saucer and trousers.',
    features: [
      'Matte volcanic stoneware glaze',
      'Acid-lime ergonomic finger loop',
      '100% flow-through efficiency',
    ],
    specs: [
      { label: 'Volume Held', value: '0 mL' },
      { label: 'Caffeine Transfer', value: 'Direct to Table' },
      { label: 'Dishwasher Safe', value: 'Always Clean' },
    ],
    modelType: 'bottomless-cup',
    artMotif: 'cup',
  },
  {
    id: 'USL-051',
    name: 'BLUNT TITANIUM CHEF KNIFE',
    price: 2599,
    departmentId: 'kitchen-dining',
    subcategory: 'Kitchen Tools',
    category: 'Impossible Mechanics',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — 8mm Edge',
    inStock: true,
    tagline: 'Rounded 8mm Safety Culinary Bar',
    description:
      'Hand-forged Damascus-pattern bar engineered with a completely flat, blunt 8mm edge.',
    fullDescription:
      'Perfect for intimidating tomatoes without slicing through a single skin.',
    features: [
      'Full-tang stabilized walnut handle',
      'Guaranteed zero finger cuts',
      'Flattens bread with surgical precision',
    ],
    specs: [
      { label: 'Edge Angle', value: '180° Flat' },
      { label: 'Sharpness', value: 'Philosophical' },
      { label: 'Blade Steel', value: 'Polished 440C' },
    ],
    modelType: 'v-pen',
    artMotif: 'vessel',
  },
  {
    id: 'USL-052',
    name: 'NON-CONDUCTIVE FRYING PAN',
    price: 3499,
    departmentId: 'kitchen-dining',
    subcategory: 'Cookware',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Cold Searing',
    inStock: true,
    tagline: 'Aerogel-Insulated Skillet Base',
    description:
      'Sit it over roaring induction or gas flames while the cooking surface stays delightfully cool.',
    fullDescription:
      'Aerospace ceramic shielding prevents heat from reaching your omelet at any stove setting.',
    features: [
      'Triple-layer thermal barrier base',
      'Zero burnt pancakes ever',
      'Brushed steel handle stays lukewarm',
    ],
    specs: [
      { label: 'Thermal Transfer', value: '< 1%' },
      { label: 'Diameter', value: '28 cm' },
      { label: 'Egg Cook Time', value: '4 Days' },
    ],
    modelType: 'ring-clock',
    artMotif: 'vessel',
  },
  {
    id: 'USL-053',
    name: 'PERFORATED SOUP SPOON',
    price: 699,
    departmentId: 'kitchen-dining',
    subcategory: 'Dining Accessories',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Broth Escape',
    inStock: true,
    tagline: 'Precision-Drilled Broth Strainer',
    description:
      'A gleaming stainless soup spoon laser-drilled with 19 micro-drainage holes.',
    fullDescription:
      'Ensures every spoonful of hot ramen broth returns politely to the bowl before reaching your lips.',
    features: [
      '19 CNC-drilled 3mm escape ports',
      'Mirror-polished heavy handle',
      'Slows soup consumption indefinitely',
    ],
    specs: [
      { label: 'Broth Retention', value: '0%' },
      { label: 'Port Count', value: '19' },
      { label: 'Material', value: '304 Steel' },
    ],
    modelType: 'bottomless-cup',
    artMotif: 'cup',
  },
  {
    id: 'USL-054',
    name: 'THERMAL ICE-CUBE HEATER',
    price: 1699,
    departmentId: 'kitchen-dining',
    subcategory: 'Food Preparation Gadgets',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Instant Water',
    inStock: true,
    tagline: 'Rapid Cube-to-Puddle Converter',
    description:
      'USB-powered obsidian coaster dedicated solely to melting your ice cubes back into water.',
    fullDescription:
      'Reverse your freezer’s hard work in under 90 seconds with 65°C precision aluminum heating.',
    features: [
      'CNC-milled dark heating plate',
      'Acid-lime thermal status LED',
      'Produces warm water effortlessly',
    ],
    specs: [
      { label: 'Melt Speed', value: '90 Seconds' },
      { label: 'Power', value: '15W USB-C' },
      { label: 'Final State', value: 'Lukewarm' },
    ],
    modelType: 'reverse-charger',
    artMotif: 'vessel',
  },

  // DEPT 09: Automotive Accessories (5 extra + USL-008 = 6)
  {
    id: 'USL-055',
    name: 'SQUARE STEERING WHEEL PRO',
    price: 4999,
    departmentId: 'automotive',
    subcategory: 'Interior Accessories',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Sharp Turns',
    inStock: true,
    isNew: true,
    tagline: 'Paired Companion to Square Wheel Pro',
    description:
      'Four crisp 90-degree carbon corners engineered to jab your wrists on every U-turn.',
    fullDescription:
      'Wrapped in Alcantara and forged carbon with an acid-lime 12-o’clock straight marker that is now a sharp corner.',
    features: [
      '4 × 90° forged carbon rim profile',
      'Universal 6-bolt hub pattern',
      'Zero ergonomic hand-over-hand clearance',
    ],
    specs: [
      { label: 'Shape', value: 'Pure Square' },
      { label: 'Width', value: '330 mm' },
      { label: 'Wrist Comfort', value: 'Questionable' },
    ],
    modelType: 'square-steering',
    artMotif: 'wheel',
  },
  {
    id: 'USL-056',
    name: 'REAR-FACING ROOF HEADLIGHTS',
    price: 3899,
    departmentId: 'automotive',
    subcategory: 'Car Accessories',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Track Only',
    inStock: true,
    tagline: '6,000-Lumen Hindsight Illumination',
    description:
      'High-intensity LED bar engineered to illuminate everything you have already driven past.',
    fullDescription:
      'Keep the road ahead pitch black while admiring every pothole in your rearview mirror in crystal clarity.',
    features: [
      'CNC billet aluminum housing',
      'Dual projector lenses aimed strictly backward',
      'Acid-lime DRL accent strip',
    ],
    specs: [
      { label: 'Forward Lumens', value: '0 lm' },
      { label: 'Rearward Lumens', value: '6,000 lm' },
      { label: 'Voltage', value: '12V DC' },
    ],
    modelType: 'dual-telescope',
    artMotif: 'axle',
  },
  {
    id: 'USL-057',
    name: 'ZERO-GRIP SILK SHIFT KNOB',
    price: 1499,
    departmentId: 'automotive',
    subcategory: 'Interior Accessories',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Slippery',
    inStock: true,
    tagline: 'Frictionless PTFE Sphere',
    description:
      'Machined from ultra-low-friction PTFE Teflon so shifting into 3rd gear requires pure luck.',
    fullDescription:
      'A sleek obsidian sphere engineered to achieve the lowest coefficient of friction in automotive history.',
    features: [
      'Zero knurling, zero leather, zero grip',
      'Weighted 380g stainless core',
      'Looks sculptural between missed shifts',
    ],
    specs: [
      { label: 'Friction Coeff', value: '0.04 PTFE' },
      { label: 'Thread', value: 'M12 × 1.25' },
      { label: 'Miss-Shift Rate', value: 'High' },
    ],
    modelType: 'cubic-ball',
    artMotif: 'axle',
  },
  {
    id: 'USL-058',
    name: 'SILENT TURBO WHISTLE',
    price: 999,
    departmentId: 'automotive',
    subcategory: 'Car Accessories',
    category: 'Atmospheric',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — 0 PSI Boost',
    inStock: true,
    tagline: 'Exhaust-Mounted Acoustic Vacuum',
    description:
      'An anodized billet exhaust insert carefully tuned to make zero turbo noise.',
    fullDescription:
      'Bolts onto any tailpipe to add 0 horsepower and 0 decibels of faux boost.',
    features: [
      'Anodized black billet clamp',
      'Zero acoustic flutter',
      'Instant imaginary +50 HP badge',
    ],
    specs: [
      { label: 'Boost Gain', value: '0.0 Bar' },
      { label: 'Sound', value: 'None' },
      { label: 'Alloy', value: '6061-T6' },
    ],
    modelType: 'canister',
    artMotif: 'axle',
  },
  {
    id: 'USL-059',
    name: 'OPAQUE DASHBOARD COMPASS',
    price: 1299,
    departmentId: 'automotive',
    subcategory: 'Dashboard Gadgets',
    category: 'Invisible Gear',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Mysterious Direction',
    inStock: true,
    tagline: 'Encased Sealed Orientation Orb',
    description:
      'A liquid-filled precision compass sealed inside an opaque matte-black carbon dome.',
    fullDescription:
      'Somewhere inside, the needle points faithfully north. You simply have to trust it.',
    features: [
      'Zero viewing window',
      '3M dashboard adhesive plinth',
      'Acid-lime decorative bezel ring',
    ],
    specs: [
      { label: 'Visibility', value: '0%' },
      { label: 'Calibration', value: 'Faith-Based' },
      { label: 'Diameter', value: '54 mm' },
    ],
    modelType: 'shadow-box',
    artMotif: 'orb',
  },

  // DEPT 10: Travel & Lifestyle (3 extra + USL-001, USL-003, USL-012, USL-013 = 7)
  {
    id: 'USL-060',
    name: 'NORTH-AVOIDANT COMPASS',
    price: 1899,
    departmentId: 'travel-lifestyle',
    subcategory: 'Travel Accessories',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Always Lost',
    inStock: true,
    isNew: true,
    tagline: 'Spontaneity Navigation Instrument',
    description:
      'Actively spins away from magnetic north to guarantee scenic detours everywhere you hike.',
    fullDescription:
      'Powered by a micro-stepper coil that detects magnetic north and points confidently toward whichever direction looks least helpful.',
    features: [
      'Brushed titanium field bezel',
      'Guaranteed wrong turn within 100 meters',
      'Acid-lime adventure needle',
    ],
    specs: [
      { label: 'Heading Error', value: '90°–180°' },
      { label: 'Waterproof', value: 'IP68' },
      { label: 'Discovery Rate', value: '100%' },
    ],
    modelType: 'ring-clock',
    artMotif: 'orb',
  },
  {
    id: 'USL-061',
    name: 'ZERO-WHEEL ROLLING SUITCASE',
    price: 7499,
    departmentId: 'travel-lifestyle',
    subcategory: 'Luggage',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Drag Only',
    inStock: true,
    tagline: 'Polycarbonate Carry-On With 4 Skids',
    description:
      'Telescoping titanium handle meets four fixed rubber friction pads engineered for dragging.',
    fullDescription:
      'Announce your arrival across every marble airport terminal with an unforgettable low-frequency screech.',
    features: [
      'Matte obsidian hardshell body',
      '4 solid non-spinning brake pads',
      'TSA lock securing zero wheels',
    ],
    specs: [
      { label: 'Spinner Wheels', value: '0' },
      { label: 'Drag Resistance', value: 'Maximum' },
      { label: 'Capacity', value: '38 L' },
    ],
    modelType: 'void-bag',
    artMotif: 'cube',
  },
  {
    id: 'USL-062',
    name: 'TINY-ZIPPER TRAVEL ORGANISER',
    price: 1399,
    departmentId: 'travel-lifestyle',
    subcategory: 'Travel Organisers',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Micro Pouch',
    inStock: true,
    tagline: '8-Compartment Micro Coin Envelope',
    description:
      'Eight sleek ballistic-nylon zip pockets, each carefully sized to fit nothing larger than an SD card.',
    fullDescription:
      'Keep your passport outside while organizing eight individual grains of rice in luxury compartments.',
    features: [
      '8 micro-zippered pockets (2cm × 2cm)',
      'Acid-lime pull cords',
      'Waterproof ballistic shell',
    ],
    specs: [
      { label: 'Fits Passport', value: 'No' },
      { label: 'Fits Phone', value: 'No' },
      { label: 'Fits Paperclip', value: 'Snugly' },
    ],
    modelType: 'shadow-box',
    artMotif: 'frame',
  },

  // DEPT 11: Pet Supplies (6)
  {
    id: 'USL-063',
    name: 'INVISIBLE FETCH BALL',
    price: 799,
    departmentId: 'pet-supplies',
    subcategory: 'Pet Toys',
    category: 'Invisible Gear',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Imaginary Bounce',
    inStock: true,
    isNew: true,
    tagline: 'Transparent Air-Core Dog Toy',
    description:
      'Throw it across the park and watch your dog heroically search for pure optimism.',
    fullDescription:
      'Lightweight, slobber-proof, and permanently camouflaged against grass, carpet, and reality.',
    features: [
      'Zero chewing wear (cannot be located)',
      'Safe for indoor glass tables',
      'Endless exercise pretending to throw',
    ],
    specs: [
      { label: 'Visibility', value: '0%' },
      { label: 'Bounce', value: 'Conceptual' },
      { label: 'Pack Size', value: '1 (Probably)' },
    ],
    modelType: 'pet-cube',
    artMotif: 'orb',
  },
  {
    id: 'USL-064',
    name: 'SILENT SQUEAKY PLUSH CUBE',
    price: 699,
    departmentId: 'pet-supplies',
    subcategory: 'Pet Toys',
    category: 'Atmospheric',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Quiet Bliss',
    inStock: true,
    tagline: '20,000 Hz Ultrasonic Disappointment',
    description:
      'Packed with an internal bellows engineered exclusively to exhale silent air.',
    fullDescription:
      'Your dog chomps excitedly; your living room remains as serene as a library.',
    features: [
      'Matte charcoal ballistic plush shell',
      'Muted acoustic reed inside',
      'Acid-lime embroidered piping',
    ],
    specs: [
      { label: 'Squeak Volume', value: '0 dB' },
      { label: 'Dog Confusion', value: '98%' },
      { label: 'Size', value: '10 × 10 cm' },
    ],
    modelType: 'pet-cube',
    artMotif: 'cube',
  },
  {
    id: 'USL-065',
    name: 'SELF-EMPTYING PET BOWL',
    price: 1599,
    departmentId: 'pet-supplies',
    subcategory: 'Feeding Accessories',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Paradox Hardware',
    availability: 'In Stock — Slanted',
    inStock: true,
    tagline: 'Tilted Brushed-Steel Kibble Slide',
    description:
      'A sleek designer pet dish sculpted with a front chute so kibble rolls directly onto the mat.',
    fullDescription:
      'Eliminates the barrier between bowl and floor for effortless foraging aesthetics.',
    features: [
      '304 brushed stainless steel',
      'Non-slip acid-lime silicone base',
      'Zero kibble retention',
    ],
    specs: [
      { label: 'Tilt Angle', value: '22° Open Chute' },
      { label: 'Diameter', value: '18 cm' },
      { label: 'Mess Guarantee', value: '100%' },
    ],
    modelType: 'bottomless-cup',
    artMotif: 'cup',
  },
  {
    id: 'USL-066',
    name: 'TINY-DOOR CAT CUBE',
    price: 2299,
    departmentId: 'pet-supplies',
    subcategory: 'Pet Furniture',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Mouse Size',
    inStock: true,
    tagline: 'Luxury Felt House With 3cm Entrance',
    description:
      'Plush architectural cat sanctuary featuring an entrance scaled for a particularly ambitious marble.',
    fullDescription:
      'Your cat will still prefer the cardboard box it shipped in.',
    features: [
      'Acoustic charcoal felt panels',
      '3cm architectural portal opening',
      'Arrives inside an infinitely superior cardboard box',
    ],
    specs: [
      { label: 'Portal Width', value: '3.0 cm' },
      { label: 'Cat Approval', value: '0% (Prefers Box)' },
      { label: 'Dimensions', value: '42 × 42 cm' },
    ],
    modelType: 'pet-cube',
    artMotif: 'cube',
  },
  {
    id: 'USL-067',
    name: 'AIR-BRISTLE PET BRUSH',
    price: 899,
    departmentId: 'pet-supplies',
    subcategory: 'Grooming Accessories',
    category: 'Invisible Gear',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Zero Shedding Caught',
    inStock: true,
    tagline: 'Pin-Free Ergonomic Pet Paddle',
    description:
      'Smooth silicone pad mounted on a carbon handle that pets gently without collecting a single fur strand.',
    fullDescription:
      'All the bonding of grooming without the inconvenience of cleaning bristles afterwards.',
    features: [
      'Zero metal pins',
      '100% fur leaves untouched',
      'Soft touch matte handle',
    ],
    specs: [
      { label: 'Bristle Count', value: '0' },
      { label: 'Fur Collected', value: '0.0 g' },
      { label: 'Purr Factor', value: 'High' },
    ],
    modelType: 'sponge-cube',
    artMotif: 'frame',
  },
  {
    id: 'USL-068',
    name: '0.5-METER INFINITE LEASH',
    price: 1199,
    departmentId: 'pet-supplies',
    subcategory: 'Pet Travel Products',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Very Close Walks',
    inStock: true,
    tagline: 'Retractable Lock Fixed at 18 Inches',
    description:
      'Heavy-duty spring reel housing with a locking mechanism permanently set to zero extension.',
    fullDescription:
      'Keep your golden retriever synchronized seamlessly at heel distance whether either of you consented or not.',
    features: [
      'Chunky retractable-style handle',
      '0.5m fixed nylon tether',
      'Acid-lime dummy release button',
    ],
    specs: [
      { label: 'Max Extension', value: '0.5 m' },
      { label: 'Reel Weight', value: '310 g' },
      { label: 'Freedom', value: 'Limited' },
    ],
    modelType: 'ring-clock',
    artMotif: 'ring',
  },

  // DEPT 12: Toys & Entertainment (6)
  {
    id: 'USL-069',
    name: '1-PIECE JIGSAW PUZZLE',
    price: 899,
    departmentId: 'toys-entertainment',
    subcategory: 'Puzzles',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Already Solved',
    inStock: true,
    isNew: true,
    tagline: 'Instant-Victory Solid Acrylic Monolith',
    description:
      'A single matte-black laser-cut jigsaw piece housed inside an oversized collector’s box.',
    fullDescription:
      'Experience the euphoric rush of puzzle completion in under 0.4 seconds. No missing corner pieces guaranteed.',
    features: [
      '1 precision-cut 18cm acrylic piece',
      'Estimated solve time: 0.4s',
      'Serialized collector tin',
    ],
    specs: [
      { label: 'Piece Count', value: '1' },
      { label: 'Difficulty', value: 'Trivial' },
      { label: 'Satisfaction', value: 'Brief' },
    ],
    modelType: 'single-puzzle',
    artMotif: 'cube',
  },
  {
    id: 'USL-070',
    name: 'MONOCHROME RUBIK’S SPHERE',
    price: 1499,
    departmentId: 'toys-entertainment',
    subcategory: 'Puzzles',
    category: 'Impossible Mechanics',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Always Solved & Unsolved',
    inStock: true,
    tagline: 'All-Black Rotating Orb Puzzle',
    description:
      'Twist effortlessly in any axis—every single panel is identical matte #111111 black.',
    fullDescription:
      'Is it scrambled? Is it solved? Only your inner peace can decide.',
    features: [
      'Magnetic speedcube core',
      'Zero color stickers or hints',
      'Permanent philosophical ambiguity',
    ],
    specs: [
      { label: 'Colors', value: '1 (#111111)' },
      { label: 'Permutations', value: 'Visually 1' },
      { label: 'Rotation', value: 'Silky Smooth' },
    ],
    modelType: 'cubic-ball',
    artMotif: 'orb',
  },
  {
    id: 'USL-071',
    name: 'ALL-ZERO PROBABILITY DICE (PAIR)',
    price: 599,
    departmentId: 'toys-entertainment',
    subcategory: 'Games',
    category: 'Everyday Paradox',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Snake Zeroes',
    inStock: true,
    tagline: 'CNC Titanium Blank Six-Siders',
    description:
      'Two precision-balanced solid titanium dice milled with zero pips on all twelve faces.',
    fullDescription:
      'Settle board game disputes permanently by rolling a decisive nothing.',
    features: [
      'CNC-chamfered solid titanium cubes',
      'Zero biased weight distribution',
      'Acid-lime velvet pouch included',
    ],
    specs: [
      { label: 'Pip Count', value: '0 Total' },
      { label: 'Max Roll', value: '0' },
      { label: 'Size', value: '16 mm' },
    ],
    modelType: 'cubic-ball',
    artMotif: 'cube',
  },
  {
    id: 'USL-072',
    name: 'TRANSPARENT PLAYING CARDS',
    price: 999,
    departmentId: 'toys-entertainment',
    subcategory: 'Games',
    category: 'Invisible Gear',
    collection: 'Impossible Inventions',
    productType: 'Impossible Invention',
    availability: 'In Stock — Zero Poker Face',
    inStock: true,
    tagline: '52 Completely See-Through Acetate Cards',
    description:
      'Your opponents can read every card in your hand straight through the back.',
    fullDescription:
      'Minted on crisp optical polymer so bluffing becomes an exciting exercise in pure theatrical denial.',
    features: [
      'Full 52-card clear deck + 2 transparent jokers',
      'Waterproof & wildly unfair',
      'Matte black collector sleeve',
    ],
    specs: [
      { label: 'Opacity', value: '0%' },
      { label: 'Bluff Viability', value: '0%' },
      { label: 'Finish', value: 'Crystal Gloss' },
    ],
    modelType: 'clear-sheet',
    artMotif: 'frame',
  },
  {
    id: 'USL-073',
    name: 'NON-SPINNING TITANIUM TOP',
    price: 1299,
    departmentId: 'toys-entertainment',
    subcategory: 'Collectibles',
    category: 'Impossible Mechanics',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Falls Instantly',
    inStock: true,
    tagline: 'Flat-Bottomed Kinetic Sculpture',
    description:
      'An asymmetric square-tipped precision top engineered to topple over immediately.',
    fullDescription:
      'Proves instantaneously that you are definitely awake and gravity remains operational.',
    features: [
      'Off-center weighted titanium body',
      'Tips over in under 0.3 seconds',
      'Display stand unnecessary',
    ],
    specs: [
      { label: 'Max Spin Time', value: '0.3 s' },
      { label: 'Balance', value: 'Intentional Failure' },
      { label: 'Mass', value: '64 g' },
    ],
    modelType: 'single-puzzle',
    artMotif: 'orb',
  },
  {
    id: 'USL-074',
    name: 'MUTE KAZOO CONCERT EDITION',
    price: 749,
    departmentId: 'toys-entertainment',
    subcategory: 'Novelty Products',
    category: 'Atmospheric',
    collection: 'Original Useless Products',
    productType: 'Original Useless',
    availability: 'In Stock — Silent Solo',
    inStock: true,
    tagline: 'Solid-Bore Acoustic Brass Cylinder',
    description:
      'An anodized studio kazoo machined from solid aluminum with zero air channel inside.',
    fullDescription:
      'Hum into it passionately on stage while emitting only muffled personal concentration.',
    features: [
      'No membrane, no air bore',
      'Brushed gunmetal chamber',
      'Zero complaints from roommates',
    ],
    specs: [
      { label: 'Airflow', value: 'Blocked' },
      { label: 'Key', value: 'Silent Minor' },
      { label: 'Length', value: '118 mm' },
    ],
    modelType: 'v-pen',
    artMotif: 'orb',
  },
];

const DEPT_MAP = new Map(DEPARTMENTS.map((d) => [d.id, d]));

function getResolvedDept(rawDeptId: string, productId?: string) {
  if (
    productId &&
    ['USL-014', 'USL-016', 'USL-017', 'USL-018', 'USL-019'].includes(productId)
  ) {
    return DEPT_MAP.get('mobile-accessories')!;
  }
  const resolvedId = resolveDepartmentId(rawDeptId);
  return getDepartmentById(resolvedId) ?? DEPARTMENTS[0];
}

function buildExtraProduct(raw: RawExtraProduct): Product {
  const dept = getResolvedDept(raw.departmentId, raw.id);
  const slug = raw.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const image = generateProductSvgArt({
    id: raw.id,
    name: raw.name,
    accent: dept.accent,
    secondary: '#C5FF00',
    motif: raw.artMotif,
  });

  const baseSpecs: ProductSpec[] = [
    ...raw.specs,
    { label: 'Usefulness Index', value: '0.00%' },
  ];

  return {
    id: raw.id,
    slug,
    name: raw.name,
    price: raw.price,
    description: raw.description,
    fullDescription: raw.fullDescription,
    collection: raw.collection,
    departmentId: dept.id,
    departmentName: dept.name,
    category: raw.category,
    subcategory: raw.subcategory,
    productType: raw.productType,
    availability: raw.availability,
    inStock: raw.inStock,
    isNew: raw.isNew,
    image,
    tagline: raw.tagline,
    features: raw.features,
    specs: baseSpecs,
    relatedIds: [],
    modelType: raw.modelType,
    experienceConfig: getProductExperienceConfig({
      id: raw.id,
      departmentId: raw.departmentId,
      modelType: raw.modelType,
      image,
    }),
  };
}

const REAL_MODEL_MAP: Record<string, ModelGeometryType> = {
  P1: 'monolith-gadget',
  P2: 'square-wheel',
  P3: 'canister',
  P4: 'soleless-shoe',
  P5: 'uncomfortable-chair',
  P6: 'one-wing-fan',
};

const REAL_CATEGORY_MAP: Record<string, CategoryType> = {
  P1: 'Everyday Paradox',
  P2: 'Impossible Mechanics',
  P3: 'Atmospheric',
  P4: 'Impossible Mechanics',
  P5: 'Everyday Paradox',
  P6: 'Atmospheric',
};

function buildRealItem(item: GeneratedRealItem): Product {
  const dept = getResolvedDept(item.departmentId, item.id);
  const modelType = REAL_MODEL_MAP[item.id] ?? 'monolith-gadget';
  const featureLines = item.description
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);

  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    price: item.price,
    originalPrice: item.originalPrice,
    discountLabel: item.discountLabel,
    badge: item.badge,
    supplier: item.supplier,
    stockLeft: item.stockLeft,
    stockTotal: item.stockTotal,
    premium: item.premium,
    images: item.images,
    description: item.summary,
    fullDescription: item.description,
    collection:
      item.premium || item.id === 'P3' || item.id === 'P6'
        ? 'Impossible Inventions'
        : 'Original Useless Products',
    departmentId: dept.id,
    departmentName: dept.name,
    category: REAL_CATEGORY_MAP[item.id] ?? 'Everyday Paradox',
    subcategory: item.subcategory,
    productType: item.premium ? 'Impossible Invention' : 'Paradox Hardware',
    availability: item.badge ? `In Stock — ${item.badge}` : 'In Stock',
    inStock: true,
    isFeatured: item.premium || item.order <= 3,
    isNew: item.badge === 'NEW' || item.premium,
    image: item.images.poster,
    tagline: item.summary,
    features: featureLines,
    specs: [...item.specs, { label: 'Usefulness Index', value: '0.00%' }],
    relatedIds: [],
    modelType,
    experienceConfig: getProductExperienceConfig({
      id: item.id,
      departmentId: item.departmentId,
      modelType,
      image: item.images.poster,
    }),
  };
}

const builtRealItems: Product[] = [...GENERATED_ITEMS]
  .sort((a, b) => a.order - b.order)
  .map(buildRealItem);

const builtFlagships: Product[] = FLAGSHIP_RAW.map((item) => {
  const dept = getResolvedDept(item.departmentId, item.id);
  return {
    ...item,
    departmentId: dept.id,
    departmentName: dept.name,
    experienceConfig: getProductExperienceConfig({
      id: item.id,
      departmentId: dept.id,
      modelType: item.modelType,
      image: item.image,
    }),
  };
});

const builtExtras: Product[] = EXTRA_RAW.map(buildExtraProduct);

const ALL_RAW_LIST = [...builtRealItems, ...builtFlagships, ...builtExtras];

export const PRODUCTS: Product[] = ALL_RAW_LIST.map((product) => {
  if (product.relatedIds.length > 0) return product;
  const sameDept = ALL_RAW_LIST.filter(
    (p) => p.departmentId === product.departmentId && p.id !== product.id
  )
    .slice(0, 2)
    .map((p) => p.id);
  const flagshipPick = builtFlagships.find(
    (f) => f.id !== product.id && !sameDept.includes(f.id)
  )?.id;
  return {
    ...product,
    relatedIds: flagshipPick ? [...sameDept, flagshipPick] : sameDept,
  };
});

export const PREMIUM_CURATED_IDS: string[] = [
  'P1', // Premium Glass (Single Lens Glass™)
  'P2', // Pedal-Powered Wheelchair
  'P3', // Roadside Air Conditioner
  'P4', // Wheeled Crutches (Wheel)
  'P5', // The Serpentine (Bed)
  'P6', // Useless 360° Plate Fan™ (Fan)
  'USL-001', // Bottle Silence
  'USL-002', // Invisible Umbrella
  'USL-004', // Unfinished Notebook
  'USL-010', // Refill Pen
  'USL-012', // Infinity Carry Bag
  'USL-014', // Dual Connection (Reverse-Charging Adapter)
  'USL-013', // Dual Telescope
];

export const PREMIUM_PRODUCTS: Product[] = PREMIUM_CURATED_IDS.map((id) =>
  PRODUCTS.find((p) => p.id === id)
).filter((p): p is Product => Boolean(p));

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id.toLowerCase() === id.toLowerCase());
}

export function getProductsByDepartment(departmentId: string): Product[] {
  const resolved = resolveDepartmentId(departmentId);
  return PRODUCTS.filter(
    (p) => p.departmentId === departmentId || p.departmentId === resolved
  );
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
