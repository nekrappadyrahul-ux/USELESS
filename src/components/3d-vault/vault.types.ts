import { Product } from '../../data/products';

export interface VaultCategoryChip {
  id: string;
  label: string;
  count: number;
}

export interface VaultSlot {
  product: Product;
  index: number;
  row: number;
  col: number;
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface ShelfLayoutResult {
  slots: VaultSlot[];
  rowCount: number;
  rowYs: number[];
  minScrollX: number;
  maxScrollX: number;
}

export interface HoveredSlotInfo {
  product: Product;
  screenX: number;
  screenY: number;
}
