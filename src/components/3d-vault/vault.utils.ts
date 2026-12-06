import { Product } from '../../data/products';
import { VaultCategoryChip } from './vault.types';

export const VAULT_MAX_ITEMS = 30; // Keep P1..P6 + curated flagships crisp on interactive shelves

export function getVaultCatalog(allProducts: Product[]): Product[] {
  // Always keep P1..P6 first, then flagship inventions up to VAULT_MAX_ITEMS
  const real = allProducts.filter((p) => p.id.startsWith('P'));
  const others = allProducts.filter((p) => !p.id.startsWith('P'));
  return [...real, ...others].slice(0, VAULT_MAX_ITEMS);
}

export function buildVaultCategories(products: Product[]): VaultCategoryChip[] {
  const counts = new Map<string, number>();
  let premiumCount = 0;

  products.forEach((p) => {
    if (p.premium) premiumCount += 1;
    const key = p.category;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  const chips: VaultCategoryChip[] = [
    { id: 'all', label: 'All Exhibits', count: products.length },
  ];

  if (premiumCount > 0) {
    chips.push({ id: 'premium', label: 'Premium Flagship', count: premiumCount });
  }

  counts.forEach((count, category) => {
    chips.push({ id: category, label: category, count });
  });

  return chips;
}

export function filterVaultProducts(
  products: Product[],
  activeFilter: string
): Product[] {
  if (activeFilter === 'all') return products;
  if (activeFilter === 'premium') return products.filter((p) => Boolean(p.premium));
  return products.filter((p) => p.category === activeFilter);
}
