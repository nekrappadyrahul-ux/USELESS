import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  Minus,
  Plus,
  RotateCw,
  ShieldAlert,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/products';
import { useStore } from '../store/useStore';
import { soundSystem } from '../audio/soundSystem';

const LazyProductExperienceCanvas = lazy(() =>
  import('./ProductExperienceCanvas').then((m) => ({
    default: m.ProductExperienceCanvas,
  }))
);

interface ProductDetailViewProps {
  product: Product;
  onNavigate: (to: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  onNavigate,
}) => {
  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const wishlistIds = useStore((s) => s.wishlistIds);

  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<'photos' | '3d'>('photos');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [interactiveTrigger, setInteractiveTrigger] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Desktop Lens Magnifier state
  const photoBoxRef = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState({
    active: false,
    xPct: 50,
    yPct: 50,
    px: 0,
    py: 0,
  });

  const isWishlisted = wishlistIds.includes(product.id);
  const config = product.experienceConfig;

  const hasInteractive3D = useMemo(
    () =>
      product.id.startsWith('P') ||
      /^USL-0(0[1-9]|1[0-3])$/.test(product.id),
    [product.id]
  );

  const gallery = useMemo(() => {
    const items: { src: string; label: string }[] = [];
    if (product.images) {
      items.push({ src: product.images.poster, label: 'P1 — Studio Photo' });
      items.push({
        src: product.images.cutout.w1024,
        label: 'P2 — Isolated Cutout',
      });
    } else {
      items.push({ src: product.image, label: 'P1 — Primary View' });
    }
    return items;
  }, [product]);

  useEffect(() => {
    setQuantity(1);
    setViewMode('photos');
    setActivePhotoIdx(0);
    setInteractiveTrigger(false);
    setAddedFeedback(false);
    setLens((prev) => ({ ...prev, active: false }));
  }, [product.id]);

  const relatedProducts = product.relatedIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const activePhoto = gallery[activePhotoIdx] || gallery[0];

  const handlePhotoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = photoBoxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    setLens({
      active: true,
      xPct: (x / rect.width) * 100,
      yPct: (y / rect.height) * 100,
      px: x,
      py: y,
    });
  };

  return (
    <section className="min-h-screen bg-[#050505]/80 pt-24 pb-20 backdrop-blur-[2px]">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {/* Top Back + Breadcrumb Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#292929] pb-5">
          <nav
            aria-label="Product breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]"
          >
            <button
              type="button"
              onClick={() => onNavigate('/marketplace')}
              className="hover:text-[#C5FF00] cursor-pointer"
            >
              Marketplace
            </button>
            <ChevronRight className="h-3 w-3 text-[#292929]" />
            <button
              type="button"
              onClick={() => onNavigate(`/department/${product.departmentId}`)}
              className="hover:text-[#C5FF00] cursor-pointer"
            >
              {product.departmentName}
            </button>
            <ChevronRight className="h-3 w-3 text-[#292929]" />
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  `/department/${product.departmentId}?sub=${encodeURIComponent(
                    product.subcategory
                  )}`
                )
              }
              className="hover:text-[#C5FF00] cursor-pointer"
            >
              {product.subcategory}
            </button>
            <ChevronRight className="h-3 w-3 text-[#292929]" />
            <span className="text-[#C5FF00]">{product.name}</span>
          </nav>

          <button
            type="button"
            onClick={() => {
              void soundSystem.playClick();
              onNavigate(`/department/${product.departmentId}`);
            }}
            className="inline-flex items-center gap-2 border border-[#292929] bg-[#0A0A0A] px-4 py-2 font-display text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Shopping
          </button>
        </div>

        {/* Main Split Layout: Real Photography Primary + Optional VIEW 3D */}
        <motion.div
          key={product.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left: Real Product Photo Gallery + Optional 3D Viewer */}
          <div className="space-y-4 lg:col-span-6">
            {viewMode === 'photos' ? (
              <>
                <div
                  ref={photoBoxRef}
                  onMouseMove={handlePhotoMouseMove}
                  onMouseLeave={() => setLens((prev) => ({ ...prev, active: false }))}
                  className="useless-glass relative flex h-[400px] items-center justify-center overflow-hidden rounded-sm p-6 sm:h-[520px]"
                >
                  <img
                    src={activePhoto.src}
                    alt={`${product.name} — ${activePhoto.label}`}
                    className="max-h-full max-w-full object-contain transition-transform duration-300"
                  />

                  {/* Desktop Optical Lens Magnifier */}
                  {lens.active && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute z-20 hidden h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#C5FF00] bg-[#050505] shadow-[0_0_24px_rgba(197,255,0,0.28)] md:block"
                      style={{
                        left: `${lens.px}px`,
                        top: `${lens.py}px`,
                        backgroundImage: `url("${activePhoto.src}")`,
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: '215%',
                        backgroundPosition: `${lens.xPct}% ${lens.yPct}%`,
                      }}
                    />
                  )}

                  <span className="absolute left-3 top-3 border border-[#292929] bg-[#050505]/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C5FF00]">
                    {activePhoto.label}
                  </span>

                  <span className="pointer-events-none absolute bottom-3 left-3 hidden items-center gap-1.5 border border-[#292929] bg-[#050505]/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA] md:inline-flex">
                    <ZoomIn className="h-3 w-3 text-[#C5FF00]" />
                    HOVER LENS MAGNIFIER
                  </span>

                  {hasInteractive3D && (
                    <button
                      type="button"
                      onClick={() => {
                        void soundSystem.playClick();
                        setViewMode('3d');
                      }}
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-[#C5FF00]/70 bg-[#050505]/90 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#C5FF00] transition-colors hover:bg-[#C5FF00] hover:text-[#050505] cursor-pointer"
                    >
                      <Box className="h-3.5 w-3.5" />
                      VIEW 3D
                    </button>
                  )}
                </div>

                {/* Gallery Thumbnails (P1 / P2) */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {gallery.map((g, i) => (
                      <button
                        key={g.label}
                        type="button"
                        onClick={() => {
                          void soundSystem.playClick();
                          setActivePhotoIdx(i);
                        }}
                        className={`relative h-16 w-16 overflow-hidden border bg-[#0A0A0A] p-1 transition-colors cursor-pointer ${
                          i === activePhotoIdx
                            ? 'border-[#C5FF00]'
                            : 'border-[#292929] hover:border-[#C5FF00]/60'
                        }`}
                        aria-label={`View ${g.label}`}
                      >
                        <img
                          src={g.src}
                          alt={g.label}
                          className="h-full w-full object-contain"
                        />
                      </button>
                    ))}
                  </div>

                  {hasInteractive3D && (
                    <button
                      type="button"
                      onClick={() => {
                        void soundSystem.playClick();
                        setViewMode('3d');
                      }}
                      className="inline-flex items-center gap-2 border border-[#292929] bg-[#0A0A0A] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
                    >
                      <Box className="h-3.5 w-3.5 text-[#C5FF00]" />
                      VIEW 3D MODEL
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <Suspense
                  fallback={
                    <div className="useless-glass flex h-[400px] items-center justify-center rounded-sm font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF00] sm:h-[520px]">
                      LOADING 3D VIEWER...
                    </div>
                  }
                >
                  <LazyProductExperienceCanvas
                    product={product}
                    autoRotate={autoRotate}
                    interactiveTrigger={interactiveTrigger}
                    className="h-[400px] sm:h-[520px]"
                  />
                </Suspense>

                <div className="flex flex-wrap items-center justify-between gap-3 border border-[#292929] bg-[#0A0A0A] p-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void soundSystem.playClick();
                        setViewMode('photos');
                      }}
                      className="inline-flex items-center gap-1.5 border border-[#C5FF00] bg-[#C5FF00] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#050505] hover:bg-white cursor-pointer"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      ← Back to Photos
                    </button>

                    <button
                      type="button"
                      onClick={() => setInteractiveTrigger((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                        interactiveTrigger
                          ? 'border-[#C5FF00] bg-[#C5FF00]/15 text-[#C5FF00]'
                          : 'border-[#292929] bg-[#111111] text-white hover:border-[#C5FF00]'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {interactiveTrigger ? 'Reset' : 'Paradox Mode'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoRotate((r) => !r)}
                      className="inline-flex items-center gap-1.5 border border-[#292929] bg-[#111111] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA] hover:border-white hover:text-white cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5 text-[#C5FF00]" />
                      {autoRotate ? 'Pause Orbit' : 'Auto Orbit'}
                    </button>
                  </div>

                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                    MODEL: {config.modelType}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Right: Complete Product Information */}
          <div className="useless-glass flex flex-col justify-between rounded-sm p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="border border-[#292929] bg-[#111111] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
                  {product.id}
                </span>
                <span className="border border-[#292929] bg-[#111111] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white">
                  {product.productType}
                </span>
                <span className="border border-[#C5FF00]/45 bg-[#C5FF00]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C5FF00]">
                  {product.availability}
                </span>
              </div>

              <h1 className="mt-4 font-serif-editorial text-4xl leading-none tracking-tight text-white sm:text-5xl">
                {product.name}
              </h1>

              <p className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-[#A1A1AA]">
                {product.tagline}
              </p>

              <div className="mt-5 flex items-baseline gap-3 border-y border-[#292929] py-4">
                <span className="font-display text-3xl font-bold text-white">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="font-mono text-sm text-[#A1A1AA] line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
                <span className="font-mono text-xs text-[#A1A1AA]">
                  INCL. OF ALL UNNECESSARY TAXES
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-white sm:text-base">
                {product.description}
              </p>
              <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                {product.fullDescription}
              </p>

              {/* Absurd Features */}
              <div className="mt-6">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C5FF00]">
                  ENGINEERED NON-FEATURES
                </h2>
                <ul className="mt-2.5 space-y-2 text-xs text-[#A1A1AA] sm:text-sm">
                  {product.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#C5FF00]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technical Specifications */}
              <div className="mt-6">
                <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-white">
                  TECHNICAL SPECIFICATIONS
                </h2>
                <dl className="mt-3 divide-y divide-[#292929] border border-[#292929] bg-[#111111]/85">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs"
                    >
                      <dt className="text-[#A1A1AA]">{spec.label}</dt>
                      <dd className="text-right font-mono text-white">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Purchase Controls */}
            <div className="mt-8 space-y-3 border-t border-[#292929] pt-6">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center border border-[#292929] bg-[#111111]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-12 w-11 items-center justify-center text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm font-semibold text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-12 w-11 items-center justify-center text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void soundSystem.playClick();
                    addToCart(product, quantity);
                    setAddedFeedback(true);
                    setTimeout(() => setAddedFeedback(false), 1200);
                  }}
                  className={`inline-flex h-12 flex-1 items-center justify-center gap-2 px-6 font-display text-xs font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                    addedFeedback
                      ? 'bg-white text-[#050505]'
                      : 'bg-[#C5FF00] text-[#050505] hover:bg-white'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" />
                      ADDED TO CART
                    </>
                  ) : (
                    <>ADD TO CART — {formatINR(product.price * quantity)}</>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void soundSystem.playClick();
                    toggleWishlist(product);
                  }}
                  aria-label="Add to wishlist"
                  className={`flex h-12 w-12 items-center justify-center border transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'border-[#C5FF00] bg-[#C5FF00]/10 text-[#C5FF00]'
                      : 'border-[#292929] bg-[#111111] text-[#A1A1AA] hover:border-[#C5FF00]'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isWishlisted ? 'fill-[#C5FF00]' : ''}`}
                  />
                </button>
              </div>

              <p className="flex items-center gap-2 font-mono text-[11px] text-[#A1A1AA]">
                <ShieldAlert className="h-3.5 w-3.5 text-[#C5FF00]" />
                Fictional demonstration product by Useless Company Private Limited.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 border-t border-[#292929] pt-10">
            <h2 className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#A1A1AA]">
              EXPLORE OTHER USELESS SPECIMENS
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onNavigate(`/product/${rel.id}`)}
                  className="useless-glass useless-glass-hover group flex items-center gap-4 rounded-sm p-4 text-left cursor-pointer"
                >
                  <img
                    src={rel.images?.cutout.w512 ?? rel.image}
                    alt={rel.name}
                    className="h-20 w-20 shrink-0 border border-[#292929] bg-[#0A0A0A] object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] text-[#A1A1AA]">
                      {rel.id} · {rel.subcategory}
                    </p>
                    <p className="mt-0.5 truncate font-display text-sm font-semibold text-white group-hover:text-[#C5FF00]">
                      {rel.name}
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#C5FF00]">
                      {formatINR(rel.price)}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform group-hover:translate-x-1 group-hover:text-[#C5FF00]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
