import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Heart, Plus } from 'lucide-react';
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

function flyToCartGhost(product: Product, sourceEl: HTMLElement | null) {
  if (typeof window === 'undefined' || !sourceEl) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cartBtn = document.querySelector('[aria-label="Open shopping cart"]');
  if (!cartBtn) return;

  const src = sourceEl.getBoundingClientRect();
  const dst = cartBtn.getBoundingClientRect();

  const ghost = document.createElement('div');
  ghost.style.position = 'fixed';
  ghost.style.left = `${src.left + src.width * 0.5 - 20}px`;
  ghost.style.top = `${src.top + src.height * 0.5 - 20}px`;
  ghost.style.width = '40px';
  ghost.style.height = '40px';
  ghost.style.zIndex = '9999';
  ghost.style.pointerEvents = 'none';
  ghost.style.borderRadius = '10px';
  ghost.style.border = '1px solid #C5FF00';
  ghost.style.background = '#050505';
  ghost.style.backgroundImage = `url("${product.images?.cutout.w512 ?? product.image}")`;
  ghost.style.backgroundSize = 'contain';
  ghost.style.backgroundPosition = 'center';
  ghost.style.backgroundRepeat = 'no-repeat';
  ghost.style.transition =
    'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease';
  document.body.appendChild(ghost);

  const dx = dst.left + dst.width * 0.5 - (src.left + src.width * 0.5);
  const dy = dst.top + dst.height * 0.5 - (src.top + src.height * 0.5);

  requestAnimationFrame(() => {
    ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.32)`;
    ghost.style.opacity = '0.12';
  });

  window.setTimeout(() => ghost.remove(), 630);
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

  const displayImg = product.images?.poster ?? product.image;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 6,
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
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.35,
        delay: Math.min((index % 6) * 0.04, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => {
        void soundSystem.playClick();
        onViewProduct(product);
      }}
      style={{
        borderRadius: '22px 16px 24px 16px',
        transform: tilt.active
          ? `perspective(800px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-2px)`
          : undefined,
      }}
      className={`useless-glass useless-glass-hover group relative flex cursor-pointer flex-col overflow-hidden ${
        product.premium
          ? '!border-[#C5FF00]/65 shadow-[0_14px_34px_rgba(197,255,0,0.09)]'
          : 'shadow-[0_14px_32px_rgba(0,0,0,0.55)]'
      }`}
    >
      {/* Moving subtle glass glare on desktop hover */}
      {tilt.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(197,255,0,0.12), transparent 54%)`,
          }}
        />
      )}

      {/* Compact Product Visual */}
      <div
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0A0A]/90"
        style={
          product.images?.blur
            ? {
                backgroundImage: `radial-gradient(circle at 50% 45%, rgba(197,255,0,0.07), rgba(10,10,10,0.94)), url("${product.images.blur}")`,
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
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 18vw"
          width={384}
          height={288}
          alt={`${product.name} — ${product.description}`}
          loading={index < 12 ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-contain p-2.5 transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {product.premium && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#C5FF00] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#050505]">
            PREMIUM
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
          className="absolute right-2.5 top-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-[#292929] bg-[#050505]/80 text-white backdrop-blur-sm transition-colors hover:border-[#C5FF00] cursor-pointer"
        >
          <Heart
            className={`h-3.5 w-3.5 transition-colors ${
              isWishlisted ? 'fill-[#C5FF00] text-[#C5FF00]' : 'text-[#A1A1AA]'
            }`}
          />
        </button>
      </div>

      {/* Compact Readable Details */}
      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <h3 className="line-clamp-2 font-serif-editorial text-lg leading-snug tracking-normal text-white transition-colors group-hover:text-[#C5FF00]">
            {product.name}
          </h3>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#292929]/80 pt-2.5">
          <span className="font-display text-xs font-semibold text-white sm:text-sm">
            {formatINR(product.price)}
          </span>

          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
              justAdded
                ? 'bg-white text-[#050505]'
                : 'bg-[#C5FF00] text-[#050505] hover:bg-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3 w-3" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-3 w-3" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
};
