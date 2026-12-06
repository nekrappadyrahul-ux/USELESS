import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  ShoppingBag,
} from 'lucide-react';
import { Product, formatINR } from '../../data/products';

interface VaultDetailPanelProps {
  product: Product;
  currentIndex: number;
  totalCount: number;
  isWishlisted: boolean;
  onBackToShelf: () => void;
  onPrev: () => void;
  onNext: () => void;
  onAddToCart: (product: Product, sourceEl?: HTMLElement | null) => void;
  onToggleWishlist: (product: Product) => void;
  onOpenFullPage: (product: Product) => void;
}

export const VaultDetailPanel: React.FC<VaultDetailPanelProps> = ({
  product,
  currentIndex,
  totalCount,
  isWishlisted,
  onBackToShelf,
  onPrev,
  onNext,
  onAddToCart,
  onToggleWishlist,
  onOpenFullPage,
}) => {
  const [addedFlash, setAddedFlash] = useState(false);

  const handleCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    onAddToCart(product, e.currentTarget);
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 900);
  };

  return (
    <aside
      aria-label={`Inspecting ${product.name}`}
      className="flex h-full flex-col justify-between border-t border-[#292929] bg-[#070908]/95 p-5 backdrop-blur-xl lg:border-l lg:border-t-0 lg:p-6"
    >
      <div className="space-y-4 overflow-y-auto pr-1">
        {/* Back + Pager Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[#292929] pb-3.5">
          <button
            type="button"
            onClick={onBackToShelf}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C5FF00] transition-colors hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>← BACK TO THE SHELF</span>
          </button>

          <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#A1A1AA]">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous exhibit"
              className="border border-[#292929] bg-[#111111] p-1 text-white transition-colors hover:border-[#C5FF00] cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[3.2rem] text-center">
              {currentIndex + 1} / {totalCount}
            </span>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next exhibit"
              className="border border-[#292929] bg-[#111111] p-1 text-white transition-colors hover:border-[#C5FF00] cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Title & Pricing */}
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
            <span className="text-[#C5FF00]">{product.id}</span>
            <span className="text-[#292929]">•</span>
            <span className="text-[#A1A1AA]">{product.departmentName}</span>
            {product.premium && (
              <span className="bg-[#C5FF00] px-1.5 py-0.5 font-bold text-[#050505]">
                PREMIUM
              </span>
            )}
          </div>

          <h3 className="mt-2 font-serif-editorial text-2xl leading-tight text-white sm:text-3xl">
            {product.name}
          </h3>

          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-2xl font-bold text-white">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="font-mono text-xs text-[#A1A1AA] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
            {product.discountLabel && (
              <span className="border border-[#C5FF00]/50 px-1.5 py-0.5 font-mono text-[9px] text-[#C5FF00]">
                {product.discountLabel}
              </span>
            )}
          </div>
        </div>

        <p className="whitespace-pre-line text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
          {product.fullDescription}
        </p>

        {/* Specs Grid */}
        <div className="grid grid-cols-2 gap-2 border-t border-[#292929] pt-3">
          {product.specs.slice(0, 4).map((spec) => (
            <div
              key={spec.label}
              className="border border-[#292929]/80 bg-[#0A0A0A] p-2.5"
            >
              <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                {spec.label}
              </span>
              <span className="mt-0.5 block truncate font-display text-xs font-semibold text-white">
                {spec.value}
              </span>
            </div>
          ))}
        </div>

        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
          {product.images
            ? '2.5D DEPTH RELIEF • DRAG EXHIBIT TO TILT (±35° / ±20°) • ESC TO EXIT'
            : '3D PROCEDURAL ARTIFACT • DRAG TO ORBIT • ESC TO EXIT'}
        </p>
      </div>

      {/* Actions */}
      <div className="mt-4 space-y-2 border-t border-[#292929] pt-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCart}
            className="flex flex-1 items-center justify-center gap-2 bg-[#C5FF00] px-4 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] transition-colors hover:bg-white cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{addedFlash ? 'ADDED TO CART ✓' : 'Add to Cart'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleWishlist(product)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`flex h-11 w-11 items-center justify-center border transition-colors cursor-pointer ${
              isWishlisted
                ? 'border-[#C5FF00] bg-[#C5FF00]/15 text-[#C5FF00]'
                : 'border-[#292929] bg-[#0A0A0A] text-[#A1A1AA] hover:border-[#C5FF00] hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#C5FF00]' : ''}`} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenFullPage(product)}
          className="flex w-full items-center justify-center gap-1.5 border border-[#292929] bg-[#0A0A0A] py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA] transition-colors hover:border-[#C5FF00] hover:text-white cursor-pointer"
        >
          <span>OPEN FULL 3D LAB PAGE</span>
          <ExternalLink className="h-3 w-3" />
        </button>
      </div>
    </aside>
  );
};
