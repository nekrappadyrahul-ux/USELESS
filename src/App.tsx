import { Component, ReactNode, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS, getProductById } from './data/products';
import { useAppRouter } from './hooks/useAppRouter';
import { useStore } from './store/useStore';
import { LoadingScreen } from './components/LoadingScreen';
import { IntroGate } from './components/IntroGate';
import { CustomCursor } from './components/CustomCursor';
import { ToastContainer } from './components/ToastContainer';
import { Navbar } from './components/Navbar';
import { FlowWaveBackground } from './components/FlowWaveBackground';
import { FallingPaperSequence } from './components/FallingPaperSequence';
import { Marketplace } from './components/Marketplace';
import { BrandPhilosophy } from './components/BrandPhilosophy';
import { UselessExperience } from './components/UselessExperience';
import { CustomerReviews } from './components/CustomerReviews';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { Footer } from './components/Footer';
import { RightScrollArtifact } from './components/RightScrollArtifact';
import { QuickSearchModal } from './components/QuickSearchModal';
import { PaperConfetti } from './components/PaperConfetti';
import { TaglineMarquee } from './components/TaglineMarquee';
import { soundSystem } from './audio/soundSystem';

const ThreeDVaultSection = lazy(() =>
  import('./components/3d-vault/ThreeDVaultSection').then((m) => ({
    default: m.ThreeDVaultSection,
  }))
);
const WorldSection = lazy(() =>
  import('./components/world/WorldSection').then((m) => ({
    default: m.WorldSection,
  }))
);
const ProductDetailView = lazy(() =>
  import('./components/ProductDetailView').then((m) => ({
    default: m.ProductDetailView,
  }))
);
const CartPage = lazy(() =>
  import('./components/CartPage').then((m) => ({ default: m.CartPage }))
);
const WishlistPage = lazy(() =>
  import('./components/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const CheckoutPage = lazy(() =>
  import('./components/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

gsap.registerPlugin(ScrollTrigger);

class SectionErrorBoundary extends Component<
  { label: string; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-4xl border border-[#292929] bg-[#0A0A0A] p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF00]">
            {this.props.label} // FALLBACK MODE
          </p>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            This 3D module could not initialize on the current GPU context.
            Continue browsing products seamlessly.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const restoreScrollPosition = useCallback((y: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { immediate: true });
    } else {
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const { route, navigate: rawNavigate, goBack, isDeepLink } = useAppRouter(
    restoreScrollPosition
  );
  const isCartOpen = useStore((s) => s.isCartDrawerOpen);
  const isWishlistOpen = useStore((s) => s.isWishlistDrawerOpen);

  const [bootReady, setBootReady] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [curtainActive, setCurtainActive] = useState(false);

  const scrollProgressRef = useRef(0);
  const topProgressBarRef = useRef<HTMLDivElement>(null);

  // Never skip Landing Page 1 on mobile or reduced-motion; only skip for explicit deep links or repeat session view
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const seen = sessionStorage.getItem('useless_intro_seen') === '1';
    const isDirectDeepLink =
      window.location.pathname !== '/' ||
      Boolean(window.location.hash && window.location.hash !== '#hero');
    return !seen && !isDirectDeepLink;
  });

  useEffect(() => {
    if (isDeepLink && showIntro) {
      sessionStorage.setItem('useless_intro_seen', '1');
      setShowIntro(false);
    }
  }, [isDeepLink, showIntro]);

  // Smooth curtain transition when switching top-level routes (preserve scroll restoration on back)
  const navigate = useCallback(
    (to: string) => {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      const targetPath = to.split('#')[0] || '/';
      const currentPath = window.location.pathname || '/';
      if (reduced || targetPath === currentPath || targetPath.startsWith('/product/')) {
        rawNavigate(to);
        return;
      }
      setCurtainActive(true);
      window.setTimeout(() => {
        rawNavigate(to);
        window.setTimeout(() => setCurtainActive(false), 220);
      }, 180);
    },
    [rawNavigate]
  );

  const scrollToHash = useCallback((hash: string) => {
    const id = hash.replace(/^#/, '');
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 0.9 });
    } else {
      el.scrollIntoView({ behavior: 'auto' });
    }
  }, []);

  // Unified Lenis + GSAP ScrollTrigger loop (one shared loop, native touch on mobile)
  useEffect(() => {
    if (!bootReady || showIntro) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e: { progress?: number }) => {
      ScrollTrigger.update();
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p =
        typeof e.progress === 'number'
          ? Math.max(0, Math.min(1, e.progress))
          : Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollProgressRef.current = p;
      if (topProgressBarRef.current) {
        topProgressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 240);

    return () => {
      window.clearTimeout(refreshId);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [bootReady, showIntro]);

  // Pause Lenis cleanly when overlay/modal/drawer/loader is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (!bootReady || showIntro || isCartOpen || isWishlistOpen || searchOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [bootReady, showIntro, isCartOpen, isWishlistOpen, searchOpen]);

  // Update scroll progress bar cleanly even under reduced-motion
  useEffect(() => {
    const onNativeScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollProgressRef.current = p;
      if (topProgressBarRef.current) {
        topProgressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    return () => window.removeEventListener('scroll', onNativeScroll);
  }, []);

  // Deep-link / Page 02 audio unlock on first gesture
  useEffect(() => {
    if (!bootReady || showIntro) return;
    const unlockMain = () => {
      void soundSystem.unlockAndStart('main');
    };
    window.addEventListener('pointerdown', unlockMain, { once: true, passive: true });
    window.addEventListener('keydown', unlockMain, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockMain);
      window.removeEventListener('keydown', unlockMain);
    };
  }, [bootReady, showIntro]);

  // Handle initial hash scroll on mount when deep-linked
  useEffect(() => {
    if (bootReady && !showIntro && route.view === 'home' && route.hash) {
      const t = window.setTimeout(() => {
        scrollToHash(route.hash!);
      }, 180);
      return () => window.clearTimeout(t);
    }
  }, [bootReady, showIntro, route, scrollToHash]);

  // Global Ctrl/Cmd+K quick search + "nothing" Easter egg
  useEffect(() => {
    let buffer = '';
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        buffer = (buffer + e.key.toLowerCase()).slice(-7);
        if (buffer === 'nothing') {
          buffer = '';
          window.dispatchEvent(new CustomEvent('useless:paper-confetti'));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeProduct =
    route.view === 'product'
      ? getProductById(route.productId) || PRODUCTS[0]
      : null;

  return (
    <div className="relative min-h-screen bg-[#050505] text-white">
      {!bootReady && <LoadingScreen onReady={() => setBootReady(true)} />}

      {/* Top 1px Neon-Lime Scroll Progress Indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          ref={topProgressBarRef}
          className="h-full w-full origin-left bg-[#C5FF00]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Subtle static cinematic film grain */}
      <div
        aria-hidden="true"
        className="useless-grain pointer-events-none fixed inset-0 z-40"
      />

      {/* Page Transition Curtain (<0.55s) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[85] flex items-center justify-center bg-[#050505] transition-opacity duration-250 ${
          curtainActive ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.26em] text-[#C5FF00]">
          <span className="h-2 w-2 animate-ping rounded-full bg-[#C5FF00]" />
          <span>USELESS®</span>
        </div>
      </div>

      <CustomCursor />
      <ToastContainer />
      <PaperConfetti />

      {bootReady && showIntro && (
        <IntroGate onComplete={() => setShowIntro(false)} />
      )}

      {bootReady && !showIntro && <FlowWaveBackground />}
      {bootReady && !showIntro && (
        <RightScrollArtifact scrollProgressRef={scrollProgressRef} />
      )}

      <Navbar
        route={route}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
        onScrollToHash={scrollToHash}
      />

      <main id="main-content" className="relative z-10">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
              LOADING MODULE...
            </div>
          }
        >
          {route.view === 'home' && (
            <>
              <FallingPaperSequence
                onExploreClick={() => scrollToHash('#marketplace')}
                onStoryClick={() => scrollToHash('#philosophy')}
              />

              <TaglineMarquee />

              <Marketplace
                onNavigate={navigate}
                onOpenProduct={(p) => navigate(`/product/${p.id}`)}
              />

              <SectionErrorBoundary label="WORLD SECTION">
                <WorldSection />
              </SectionErrorBoundary>

              <BrandPhilosophy />
              <UselessExperience />
              <CustomerReviews />
            </>
          )}

          {route.view === '3d-view' && (
            <SectionErrorBoundary label="3D VIEW">
              <ThreeDVaultSection
                onOpenProduct={(p) => navigate(`/product/${p.id}`)}
              />
            </SectionErrorBoundary>
          )}

          {route.view === 'marketplace' && (
            <Marketplace
              standalone
              onNavigate={navigate}
              onOpenProduct={(p) => navigate(`/product/${p.id}`)}
            />
          )}

          {route.view === 'department' && (
            <Marketplace
              standalone
              initialDepartmentId={route.departmentId}
              initialSubcategory={route.subcategory || 'all'}
              onNavigate={navigate}
              onOpenProduct={(p) => navigate(`/product/${p.id}`)}
            />
          )}

          {route.view === 'category' && (
            <Marketplace
              standalone
              initialCategoryFilter={route.categoryId}
              onNavigate={navigate}
              onOpenProduct={(p) => navigate(`/product/${p.id}`)}
            />
          )}

          {route.view === 'product' && activeProduct && (
            <ProductDetailView
              product={activeProduct}
              onNavigate={navigate}
              onBack={() => goBack('/#marketplace')}
            />
          )}

          {route.view === 'wishlist' && <WishlistPage onNavigate={navigate} />}
          {route.view === 'cart' && <CartPage onNavigate={navigate} />}
          {route.view === 'checkout' && <CheckoutPage onNavigate={navigate} />}
          {route.view === 'not-found' && (
            <NotFoundPage path={route.path} onNavigate={navigate} />
          )}
        </Suspense>
      </main>

      <div className="relative z-10">
        <Footer onNavigate={navigate} />
      </div>

      <CartDrawer onNavigate={navigate} />
      <WishlistDrawer onNavigate={navigate} />
      <QuickSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />
    </div>
  );
}

export default App;
