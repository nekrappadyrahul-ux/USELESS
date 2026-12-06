import { useEffect, useMemo, useState } from 'react';
import { Product } from '../../data/products';
import { ShelfLayoutResult, VaultSlot } from './vault.types';

export function useShelfLayout(
  containerRef: React.RefObject<HTMLDivElement | null>,
  products: Product[]
): ShelfLayoutResult {
  const [size, setSize] = useState({ width: 1200, height: 640 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      setSize({
        width: Math.max(320, el.clientWidth),
        height: Math.max(380, el.clientHeight),
      });
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  return useMemo(() => {
    const isNarrow = size.width < 680;
    const isMedium = size.width >= 680 && size.width < 1040;
    // Two-row gallery shelf on desktop/tablet, single clean horizontal row on phones
    const rowCount = isNarrow || products.length <= 6 ? 1 : 2;
    const spacingX = isNarrow ? 2.15 : isMedium ? 2.25 : 2.35;
    const rowYs = rowCount === 2 ? [1.18, -1.12] : [0.05];

    const perRow = Math.ceil(products.length / rowCount);
    const slots: VaultSlot[] = products.map((product, index) => {
      const row = rowCount === 1 ? 0 : Math.floor(index / perRow);
      const col = rowCount === 1 ? index : index % perRow;
      const isP1 = Boolean(product.premium);
      return {
        product,
        index,
        row,
        col,
        x: col * spacingX,
        y: rowYs[row] ?? 0,
        z: isP1 ? 0.18 : 0,
        scale: isP1 ? 1.25 : 1.0,
      };
    });

    const maxCol = Math.max(0, perRow - 1);
    const visibleSpan = isNarrow ? 1.2 : isMedium ? 3.2 : 5.2;
    const minScrollX = 0;
    const maxScrollX = Math.max(0, maxCol * spacingX - visibleSpan * 0.45);

    return {
      slots,
      rowCount,
      rowYs,
      minScrollX,
      maxScrollX,
    };
  }, [products, size.width, size.height]);
}
