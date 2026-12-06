import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../../data/products';
import { useStore } from '../../store/useStore';
import { HoveredSlotInfo } from './vault.types';
import {
  buildVaultCategories,
  filterVaultProducts,
  getVaultCatalog,
} from './vault.utils';
import { useShelfLayout } from './useShelfLayout';
import { useVaultControls } from './useVaultControls';
import { VaultFilters } from './VaultFilters';
import { VaultTooltip } from './VaultTooltip';
import { VaultDetailPanel } from './VaultDetailPanel';
import { VaultScene } from './VaultScene';

interface ThreeDVaultSectionProps {
  onOpenProduct: (product: Product) => void;
}

function triggerGhostFlyToCart(
  product: Product,
  sourceEl?: HTMLElement | null
) {
  if (typeof window === 'undefined' || !sourceEl) return;
  const cartBtn = document.querySelector('[aria-label="Open shopping cart"]');
  if (!cartBtn) return;

  const srcRect = sourceEl.getBoundingClientRect();
  const dstRect = cartBtn.getBoundingClientRect();

  const ghost = document.createElement('div');
  ghost.style.position = 'fixed';
  ghost.style.left = `${srcRect.left + srcRect.width * 0.5 - 24}px`;
  ghost.style.top = `${srcRect.top + srcRect.height * 0.5 - 24}px`;
  ghost.style.width = '48px';
  ghost.style.height = '48px';
  ghost.style.zIndex = '9999';
  ghost.style.pointerEvents = 'none';
  ghost.style.border = '1px solid #C5FF00';
  ghost.style.background = '#050505';
  ghost.style.backgroundImage = `url("${product.images?.cutout.w512 ?? product.image}")`;
  ghost.style.backgroundSize = 'contain';
  ghost.style.backgroundPosition = 'center';
  ghost.style.backgroundRepeat = 'no-repeat';
  ghost.style.transition =
    'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.65s ease';
  document.body.appendChild(ghost);

  const dx = dstRect.left + dstRect.width * 0.5 - (srcRect.left + srcRect.width * 0.5);
  const dy = dstRect.top + dstRect.height * 0.5 - (srcRect.top + srcRect.height * 0.5);

  requestAnimationFrame(() => {
    ghost.style.transform = `translate(${dx}px, ${dy}px) scale(0.35)`;
    ghost.style.opacity = '0.15';
  });

  window.setTimeout(() => {
    ghost.remove();
  }, 680);
}

export const ThreeDVaultSection: React.FC<ThreeDVaultSectionProps> = ({
  onOpenProduct,
}) => {
  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const wishlistIds = useStore((s) => s.wishlistIds);

  const vaultCatalog = useMemo(() => getVaultCatalog(PRODUCTS), []);
  const categoryChips = useMemo(
    () => buildVaultCategories(vaultCatalog),
    [vaultCatalog]
  );

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [hoveredInfo, setHoveredInfo] = useState<HoveredSlotInfo | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [webglFailed, setWebglFailed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const visibleProducts = useMemo(
    () => filterVaultProducts(vaultCatalog, activeFilter),
    [vaultCatalog, activeFilter]
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const layout = useShelfLayout(stageRef, visibleProducts);

  const inspectedIndex = useMemo(() => {
    if (!inspectedId) return -1;
    return visibleProducts.findIndex((p) => p.id === inspectedId);
  }, [inspectedId, visibleProducts]);

  const inspectedProduct =
    inspectedIndex >= 0 ? visibleProducts[inspectedIndex] : null;

  const handleWalkInteract = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const handleExitInspect = useCallback(() => {
    setInspectedId(null);
  }, []);

  const handlePrevInspect = useCallback(() => {
    if (visibleProducts.length === 0) return;
    const nextIdx =
      inspectedIndex <= 0 ? visibleProducts.length - 1 : inspectedIndex - 1;
    setInspectedId(visibleProducts[nextIdx].id);
  }, [inspectedIndex, visibleProducts]);

  const handleNextInspect = useCallback(() => {
    if (visibleProducts.length === 0) return;
    const nextIdx =
      inspectedIndex >= visibleProducts.length - 1 ? 0 : inspectedIndex + 1;
    setInspectedId(visibleProducts[nextIdx].id);
  }, [inspectedIndex, visibleProducts]);

  const {
    scrollTargetRef,
    scrollSmoothRef,
    inspectRotRef,
    movedDistRef,
    nudgeScroll,
  } = useVaultControls({
    containerRef: stageRef,
    minScrollX: layout.minScrollX,
    maxScrollX: layout.maxScrollX,
    inspectedId,
    onWalkInteract: handleWalkInteract,
    onExitInspect: handleExitInspect,
    onPrevInspect: handlePrevInspect,
    onNextInspect: handleNextInspect,
  });

  const handleFilterSelect = (chipId: string) => {
    setActiveFilter(chipId);
    setInspectedId(null);
    setHoveredInfo(null);
    scrollTargetRef.current = 0;
  };

  const handleAddWithFly = (product: Product, sourceEl?: HTMLElement | null) => {
    addToCart(product, 1);
    triggerGhostFlyToCart(product, sourceEl);
  };

  return (
    <section
      id="3d-vault"
      className="relative border-t border-[#292929] bg-[#050505]/72 py-20 backdrop-blur-[2px] sm:py-28"
    >
      {/* Preserved legacy section anchor */}
      <div id="featured-3d" className="scroll-mt-24" />

      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-[#C5FF00]">
              <span className="h-1.5 w-1.5 bg-[#C5FF00]" />
              02 // THE 3D SHOWROOM VAULT
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Walk the{' '}
              <span className="font-serif-editorial italic font-normal text-[#C5FF00]">
                Absurdity Shelf.
              </span>
            </h2>
          </div>

          <p className="max-w-md font-mono text-xs uppercase tracking-[0.15em] text-[#A1A1AA]">
            DRAG OR USE ARROWS TO WALK • CLICK ANY EXHIBIT FOR 2.5D/3D CLOSER
            LOOK • SINGLE LENS GLASS™ FLAGSHIP SPOTLIGHTED FIRST
          </p>
        </div>

        <VaultFilters
          chips={categoryChips}
          activeFilter={activeFilter}
          onSelectFilter={handleFilterSelect}
          totalVisible={visibleProducts.length}
          hasInteracted={hasInteracted}
        />

        {/* Interactive Shelf Viewport + Optional Right Detail Panel */}
        <div className="grid grid-cols-1 overflow-hidden border border-[#292929] bg-[#070A08]/90 lg:grid-cols-12">
          <div
            ref={stageRef}
            className={`relative h-[460px] w-full overflow-hidden sm:h-[560px] ${
              inspectedProduct ? 'lg:col-span-7' : 'lg:col-span-12'
            }`}
          >
            {!webglFailed ? (
              <VaultScene
                layout={layout}
                inspectedId={inspectedId}
                scrollSmoothRef={scrollSmoothRef}
                scrollTargetRef={scrollTargetRef}
                inspectRotRef={inspectRotRef}
                movedDistRef={movedDistRef}
                onHoverItem={setHoveredInfo}
                onSelectProduct={(p) => {
                  setInspectedId(p.id);
                  setHoveredInfo(null);
                  setHasInteracted(true);
                }}
                onWebGLFailure={() => setWebglFailed(true)}
              />
            ) : (
              /* Reduced-Motion / Fallback Accessible Interactive Shelf Grid */
              <div className="flex h-full items-center gap-4 overflow-x-auto px-6 py-8">
                {visibleProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setInspectedId(p.id)}
                    className={`flex h-[320px] w-56 shrink-0 flex-col justify-between border bg-[#0D120F] p-4 text-left transition-colors cursor-pointer ${
                      p.premium
                        ? 'scale-105 border-[#C5FF00]'
                        : 'border-[#292929] hover:border-[#C5FF00]/70'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-[#C5FF00]">
                      {p.id} {p.premium ? '• PREMIUM' : ''}
                    </span>
                    <img
                      src={p.images?.cutout.w512 ?? p.image}
                      alt={p.name}
                      className="my-2 h-40 w-full object-contain"
                    />
                    <div>
                      <p className="truncate font-serif-editorial text-lg text-white">
                        {p.name}
                      </p>
                      <p className="font-mono text-xs text-[#A1A1AA]">
                        {formatINR(p.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <VaultTooltip hovered={hoveredInfo} />

            {/* Shelf Walk Step Controls */}
            {!inspectedProduct && !webglFailed && (
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 border border-[#292929] bg-[#050505]/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA] backdrop-blur-sm">
                  <Sparkles className="h-3 w-3 text-[#C5FF00]" />
                  ROW EXHIBITS: {layout.rowCount} TIER
                  {layout.rowCount > 1 ? 'S' : ''}
                </span>

                <div className="pointer-events-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => nudgeScroll(-2.4)}
                    aria-label="Walk left along shelf"
                    className="flex h-9 w-9 items-center justify-center border border-[#292929] bg-[#050505]/90 text-white transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeScroll(2.4)}
                    aria-label="Walk right along shelf"
                    className="flex h-9 w-9 items-center justify-center border border-[#292929] bg-[#050505]/90 text-white transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Inspection Panel */}
          {inspectedProduct && (
            <div className="lg:col-span-5">
              <VaultDetailPanel
                product={inspectedProduct}
                currentIndex={inspectedIndex}
                totalCount={visibleProducts.length}
                isWishlisted={wishlistIds.includes(inspectedProduct.id)}
                onBackToShelf={handleExitInspect}
                onPrev={handlePrevInspect}
                onNext={handleNextInspect}
                onAddToCart={handleAddWithFly}
                onToggleWishlist={toggleWishlist}
                onOpenFullPage={onOpenProduct}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
