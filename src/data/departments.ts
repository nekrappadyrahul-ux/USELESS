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

export const DEPARTMENTS: Department[] = [
  {
    id: 'electronics-mobile',
    name: 'Electronics & Mobile Accessories',
    shortName: 'Electronics',
    code: 'DEPT-01',
    tagline: 'Hardware engineered to deplete convenience.',
    description:
      'Reverse-charging adapters, silent alarms, and smart gadgets built to ignore your notifications.',
    accent: '#38BDF8',
    visualMotif: 'circuit',
    subcategories: [
      'Mobile Accessories',
      'Chargers',
      'Earphones',
      'Phone Cases',
      'Cables',
      'Power Banks',
      'Computer Accessories',
      'Smart Gadgets',
    ],
  },
  {
    id: 'home-appliances',
    name: 'Home Appliances',
    shortName: 'Appliances',
    code: 'DEPT-02',
    tagline: 'Domestic machines with zero measurable output.',
    description:
      'Circular single-wing fans, heatless toasters, and waterproof sponges for immaculate non-chores.',
    accent: '#C5FF00',
    visualMotif: 'turbine',
    subcategories: [
      'Fans',
      'Lighting',
      'Cleaning Appliances',
      'Cooling Appliances',
      'Washing Accessories',
      'Household Gadgets',
    ],
  },
  {
    id: 'fashion-accessories',
    name: 'Fashion & Accessories',
    shortName: 'Fashion',
    code: 'DEPT-03',
    tagline: 'High-visibility poise, zero protection.',
    description:
      'Invisible umbrellas, handless horology, and opaque eyewear crafted for confident denial.',
    accent: '#E879F9',
    visualMotif: 'monolith',
    subcategories: [
      'Watches',
      'Sunglasses',
      'Shoes',
      'Clothing',
      'Bags',
      'Jewellery',
      'Wearable Accessories',
    ],
  },
  {
    id: 'furniture-decor',
    name: 'Furniture & Home Decor',
    shortName: 'Furniture',
    code: 'DEPT-04',
    tagline: 'Architectural discomfort for brutalist living.',
    description:
      'Chairs that resist sitting, dark-emitting lamps, and pocket-sized portable shadows.',
    accent: '#F59E0B',
    visualMotif: 'frame',
    subcategories: [
      'Chairs',
      'Tables',
      'Lamps',
      'Storage',
      'Wall Decor',
      'Bedroom Accessories',
    ],
  },
  {
    id: 'stationery-office',
    name: 'Stationery & Office',
    shortName: 'Stationery',
    code: 'DEPT-05',
    tagline: 'Precision tools for unfinished thoughts.',
    description:
      'V-refill dual pens, transparent broadsheets, and notebooks deliberately abandoned on page one.',
    accent: '#A3E635',
    visualMotif: 'nib',
    subcategories: [
      'Notebooks',
      'Pens',
      'Desk Accessories',
      'Organisers',
      'Office Gadgets',
      'Paper Products',
    ],
  },
  {
    id: 'sports-fitness',
    name: 'Sports & Fitness',
    shortName: 'Sports',
    code: 'DEPT-06',
    tagline: 'Aerodynamic resistance against progress.',
    description:
      'Weightless dumbbells, cubic basketballs, and treadmills engineered for complete stillness.',
    accent: '#FB7185',
    visualMotif: 'kinetic',
    subcategories: [
      'Fitness Equipment',
      'Exercise Accessories',
      'Sports Balls',
      'Training Accessories',
      'Outdoor Equipment',
    ],
  },
  {
    id: 'beauty-care',
    name: 'Beauty & Personal Care',
    shortName: 'Beauty',
    code: 'DEPT-07',
    tagline: 'Reflective luxury for yesterday’s confidence.',
    description:
      'Delayed-reflection mirrors, toothless combs, and dehydrated moisturizers in obsidian glass.',
    accent: '#C084FC',
    visualMotif: 'prism',
    subcategories: [
      'Skincare Accessories',
      'Mirrors',
      'Grooming Accessories',
      'Personal Care Gadgets',
      'Beauty Organisers',
    ],
  },
  {
    id: 'kitchen-dining',
    name: 'Kitchen & Dining',
    shortName: 'Kitchen',
    code: 'DEPT-08',
    tagline: 'Culinary instruments that decline participation.',
    description:
      'Fireproof water, bottomless espresso cups, and dull-titanium culinary paradoxes.',
    accent: '#FF6B35',
    visualMotif: 'vessel',
    subcategories: [
      'Cookware',
      'Kitchen Tools',
      'Dining Accessories',
      'Storage Containers',
      'Food Preparation Gadgets',
    ],
  },
  {
    id: 'automotive',
    name: 'Automotive Accessories',
    shortName: 'Automotive',
    code: 'DEPT-09',
    tagline: '90-degree disruption at every revolution.',
    description:
      'Square wheels, square steering columns, and rear-facing headlights for rhythmic commutes.',
    accent: '#C5FF00',
    visualMotif: 'axle',
    subcategories: [
      'Car Accessories',
      'Vehicle Organisers',
      'Interior Accessories',
      'Wheel Accessories',
      'Dashboard Gadgets',
    ],
  },
  {
    id: 'travel-lifestyle',
    name: 'Travel & Lifestyle',
    shortName: 'Travel',
    code: 'DEPT-10',
    tagline: 'Carry infinite void to nowhere in particular.',
    description:
      'Bottled silence, pressurized air, infinite bags, and dual-direction telescopes.',
    accent: '#2DD4BF',
    visualMotif: 'horizon',
    subcategories: [
      'Luggage',
      'Backpacks',
      'Travel Organisers',
      'Travel Accessories',
      'Lifestyle Gadgets',
    ],
  },
  {
    id: 'pet-supplies',
    name: 'Pet Supplies',
    shortName: 'Pets',
    code: 'DEPT-11',
    tagline: 'Baffling enrichment for unimpressed companions.',
    description:
      'Silent squeakers, invisible fetch spheres, and self-emptying bowls for bewildered pets.',
    accent: '#FBBF24',
    visualMotif: 'orbit',
    subcategories: [
      'Pet Toys',
      'Feeding Accessories',
      'Pet Furniture',
      'Grooming Accessories',
      'Pet Travel Products',
    ],
  },
  {
    id: 'toys-entertainment',
    name: 'Toys & Entertainment',
    shortName: 'Toys',
    code: 'DEPT-12',
    tagline: 'Guaranteed anticlimax in limited editions.',
    description:
      'Single-piece jigsaw puzzles, unsolvable spheres, and zero-pip probability dice.',
    accent: '#60A5FA',
    visualMotif: 'polyhedron',
    subcategories: [
      'Toys',
      'Puzzles',
      'Games',
      'Collectibles',
      'Entertainment Gadgets',
      'Novelty Products',
    ],
  },
];

export function getDepartmentById(id: string): Department | undefined {
  return DEPARTMENTS.find((d) => d.id === id);
}
