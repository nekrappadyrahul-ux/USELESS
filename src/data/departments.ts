export interface Department {
  id: string;
  name: string;
  shortName: string;
  code: string;
  tagline: string;
  description: string;
  accent: string;
  subcategories: string[];
  visualMotif:
    | 'circuit'
    | 'turbine'
    | 'monolith'
    | 'frame'
    | 'nib'
    | 'kinetic'
    | 'prism'
    | 'vessel'
    | 'axle'
    | 'horizon'
    | 'orbit'
    | 'polyhedron';
}

// Curated 6 Shop by Department categories
export const DEPARTMENTS: Department[] = [
  {
    id: 'home-appliances',
    name: 'Home Appliances',
    shortName: 'Home Appliances',
    code: 'HA',
    tagline: 'Domestic machines with zero measurable output.',
    description: '',
    accent: '#C5FF00',
    visualMotif: 'turbine',
    subcategories: ['Fans', 'Cooling Appliances', 'Household Gadgets'],
  },
  {
    id: 'fashion',
    name: 'Fashion',
    shortName: 'Fashion',
    code: 'FA',
    tagline: 'High-visibility poise, zero protection.',
    description: '',
    accent: '#C5FF00',
    visualMotif: 'monolith',
    subcategories: ['Wearable Accessories', 'Sunglasses', 'Bags', 'Clothing'],
  },
  {
    id: 'furniture',
    name: 'Furniture',
    shortName: 'Furniture',
    code: 'FU',
    tagline: 'Architectural discomfort for brutalist living.',
    description: '',
    accent: '#C5FF00',
    visualMotif: 'frame',
    subcategories: ['Bedroom Accessories', 'Chairs', 'Tables', 'Lamps'],
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    shortName: 'Kitchen',
    code: 'KI',
    tagline: 'Culinary instruments that decline participation.',
    description: '',
    accent: '#C5FF00',
    visualMotif: 'vessel',
    subcategories: ['Cookware', 'Dining Accessories', 'Kitchen Tools'],
  },
  {
    id: 'electronics',
    name: 'Electronics',
    shortName: 'Electronics',
    code: 'EL',
    tagline: 'Hardware engineered to deplete convenience.',
    description: '',
    accent: '#C5FF00',
    visualMotif: 'circuit',
    subcategories: ['Smart Gadgets', 'Computer Accessories', 'Optical'],
  },
  {
    id: 'mobile-accessories',
    name: 'Mobile Accessories',
    shortName: 'Mobile Accessories',
    code: 'MA',
    tagline: 'Essential cables and adapters for zero progress.',
    description: '',
    accent: '#C5FF00',
    visualMotif: 'prism',
    subcategories: ['Chargers', 'Cables', 'Earphones', 'Power Banks', 'Phone Cases'],
  },
];

// Map any legacy department ID cleanly into the 6 curated departments
const LEGACY_DEPT_MAP: Record<string, string> = {
  'home-appliances': 'home-appliances',
  'fashion-accessories': 'fashion',
  fashion: 'fashion',
  'beauty-care': 'fashion',
  'sports-fitness': 'fashion',
  'furniture-decor': 'furniture',
  furniture: 'furniture',
  'stationery-office': 'furniture',
  'kitchen-dining': 'kitchen',
  kitchen: 'kitchen',
  'pet-supplies': 'kitchen',
  'electronics-mobile': 'electronics',
  electronics: 'electronics',
  automotive: 'electronics',
  'toys-entertainment': 'electronics',
  'travel-lifestyle': 'mobile-accessories',
  'mobile-accessories': 'mobile-accessories',
};

export function resolveDepartmentId(rawId: string): string {
  return LEGACY_DEPT_MAP[rawId] ?? 'electronics';
}

export function getDepartmentById(id: string): Department | undefined {
  const normalized = resolveDepartmentId(id);
  return DEPARTMENTS.find((d) => d.id === normalized || d.id === id);
}
