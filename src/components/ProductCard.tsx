import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Eye, Heart, Plus } from 'lucide-react';
import { Product, formatINR } from '../data/products';
import { soundSystem } from '../audio/soundSystem';

interface ProductCardProps {
  product: Product;
  index: number;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

function getUselessnessScore(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 100;
  }
  return 94 + (hash % 7); // 94% .. 100%
}

function flyToCartGhost(product: Product, sourceEl: HTMLElement | null) {
  if (typeof window === 'undefined' || !sourceEl) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cartBtn = document.querySelector('[aria-label="Open shopping cart"]');
  if (!cartBtn) return;

  const src = sourceEl.getBoundingClientRect();
  const dst = cartBtn.getBoundingClientRect();

  const ghost = document.createElement('div');
  ghost.style.position = 'fixed';
  ghost.style.left = `${src.left + src.width * 0.5 - 22}px`;
  ghost.style.top = `${src.top + src.height * 0.5 - 22}px`;
  ghost.style.width = '44px';
  ghost.style.height = '44px';
  ghost.style.zIndex = '9999';
  ghost.style.pointerEvents = 'none';
  ghost.style.border = '1px solid #C5FF00';
  ghost.style.background = '#050505';
  ghost.style.backgroundImage = `url("${product.images?.cutout.w512 ?? product.image}")`;
  ghost.style.backgroundSize = 'contain';
  ghost.style.backgroundPosition = 'center';
  ghost.style.backgroundRepeat = 'no-repeat';
  ghost.style.transition =
    'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.62s ease';
  document.body.appendChild(ghost);

  const dx = dst.left + dst.width * 0.5 - (src.left + src.width * 0.5);
  const dy = dst.top + dst.height * 0.5 - (src.top + src.height * 0.5);

  requestAnimationFrame(() => {
    ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.32)`;
    ghost.style.opacity = '0.12';
  });

  window.setTimeout(() => ghost.remove(), 650);
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index,
  isWishlisted,
  onToggleWishlist,
  onViewProduct,
  onAddToCart,
}) => {
  const [justAdded, setJustAdded] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const cardRef = useRef<HTMLElement>(null);

  const uselessScore = getUselessnessScore(product.id);
  const displayImg = product.images?.poster ?? product.image;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    void soundSystem.playClick();
    flyToCartGhost(product, e.currentTarget);
    onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.4,
        delay: Math.min((index % 4) * 0.05, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => {
        void soundSystem.playClick();
        onViewProduct(product);
      }}
      style={{
        transform: tilt.active
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
          : undefined,
      }}
      className={`useless-glass useless-glass-hover group relative flex cursor-pointer flex-col rounded-sm ${
        product.premium
          ? '!border-[#C5FF00]/65 shadow-[0_0_24px_rgba(197,255,0,0.08)]'
          : ''
      }`}
    >
      {/* Moving subtle glass glare on desktop hover */}
      {tilt.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-sm transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(197,255,0,0.11), transparent 52%)`,
          }}
        />
      )}

      {/* Top Meta Row */}
      <div className="flex items-center justify-between border-b border-[#292929]/80 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#A1A1AA]">
            {product.id}
          </span>
          {product.premium && (
            <span className="border border-[#C5FF00]/70 bg-[#C5FF00]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#C5FF00]">
              PREMIUM
            </span>
          )}
        </div>
        <span className="truncate pl-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C5FF00]">
          {product.subcategory}
        </span>
      </div>

      {/* Product Visual (Real Photo) */}
      <div
        className="relative aspect-square w-full overflow-hidden bg-[#0A0A0A]"
        style={
          product.images?.blur
            ? {
                backgroundImage: `radial-gradient(circle at 50% 45%, rgba(197,255,0,0.06), rgba(10,10,10,0.96)), url("${product.images.blur}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        <img
          src={displayImg}
          srcSet={
            product.images
              ? `${product.images.cutout.w512} 512w, ${product.images.poster} 1024w`
              : undefined
          }
          sizes="(max-width: 640px) 46vw, (max-width: 1280px) 30vw, 23vw"
          width={512}
          height={512}
          alt={`${product.name} — ${product.description}`}
          loading={index < 7 ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-contain p-3 transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Availability pill */}
        <div className="absolute bottom-3 left-3 right-12">
          <span className="inline-block max-w-full truncate border border-[#292929] bg-[#050505]/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA] backdrop-blur-sm">
            {product.availability}
          </span>
        </div>

        {(product.badge || product.isNew) && (
          <span className="absolute left-3 top-3 bg-[#C5FF00] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#050505]">
            {product.badge ?? 'NEW'}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void soundSystem.playClick();
            onToggleWishlist(product.id);
          }}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center border border-[#292929] bg-[#050505]/80 text-white backdrop-blur-sm transition-colors hover:border-[#C5FF00] cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isWishlisted ? 'fill-[#C5FF00] text-[#C5FF00]' : 'text-[#A1A1AA]'
            }`}
          />
        </button>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
              {product.departmentName}
            </p>
            <h3 className="mt-1 font-serif-editorial text-xl leading-tight tracking-normal text-white transition-colors group-hover:text-[#C5FF00] sm:text-2xl">
              {product.name}
            </h3>
          </div>
          <div className="shrink-0 text-right">
            <span className="block font-display text-sm font-semibold text-white sm:text-base">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && (
              <span className="block font-mono text-[10px] text-[#A1A1AA] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
          {product.description}
        </p>

        {/* Playful Uselessness Rating Meter */}
        <div className="mt-3 border-t border-[#292929]/70 pt-2.5">
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em]">
            <span className="text-[#A1A1AA]">USELESSNESS RATING (PLAYFUL)</span>
            <span className="text-[#C5FF00]">{uselessScore}% USELESS</span>
          </div>
          <div className="mt-1 h-[2px] w-full overflow-hidden bg-[#292929]">
            <div
              className="h-full bg-[#C5FF00] transition-all duration-500 group-hover:brightness-125"
              style={{ width: `${uselessScore}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-[#292929] pt-3.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void soundSystem.playClick();
              onViewProduct(product);
            }}
            className="inline-flex flex-1 items-center justify-center gap-1.5 border border-[#292929] bg-[#0A0A0A] px-3 py-2 font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 font-display text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              justAdded
                ? 'bg-white text-[#050505]'
                : 'bg-[#C5FF00] text-[#050505] hover:bg-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
};
