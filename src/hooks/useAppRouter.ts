import { useCallback, useEffect, useRef, useState } from 'react';

export type AppRoute =
  | { view: 'home'; hash?: string }
  | { view: 'marketplace' }
  | { view: '3d-view' }
  | { view: 'department'; departmentId: string; subcategory?: string }
  | { view: 'category'; categoryId: string }
  | { view: 'product'; productId: string }
  | { view: 'wishlist' }
  | { view: 'cart' }
  | { view: 'checkout' }
  | { view: 'not-found'; path: string };

function parseLocation(): AppRoute {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash || undefined;
  const search = new URLSearchParams(window.location.search);

  if (pathname === '/' || pathname === '') {
    return { view: 'home', hash };
  }
  if (pathname === '/marketplace') {
    return { view: 'marketplace' };
  }
  if (pathname === '/3d-view') {
    return { view: '3d-view' };
  }
  if (pathname.startsWith('/department/')) {
    const departmentId = decodeURIComponent(
      pathname.slice('/department/'.length)
    );
    const subcategory = search.get('sub') || undefined;
    return { view: 'department', departmentId, subcategory };
  }
  if (pathname.startsWith('/category/')) {
    const categoryId = decodeURIComponent(pathname.slice('/category/'.length));
    return { view: 'category', categoryId };
  }
  if (pathname.startsWith('/product/')) {
    const productId = decodeURIComponent(pathname.slice('/product/'.length));
    return { view: 'product', productId };
  }
  if (pathname === '/wishlist') {
    return { view: 'wishlist' };
  }
  if (pathname === '/cart') {
    return { view: 'cart' };
  }
  if (pathname === '/checkout') {
    return { view: 'checkout' };
  }
  return { view: 'not-found', path: pathname };
}

export function useAppRouter(onRestoreScroll?: (y: number) => void) {
  const [route, setRoute] = useState<AppRoute>(() => parseLocation());
  const internalDepthRef = useRef(0);
  const restoreCallbackRef = useRef(onRestoreScroll);
  restoreCallbackRef.current = onRestoreScroll;

  useEffect(() => {
    const onPopState = (ev: PopStateEvent) => {
      const next = parseLocation();
      setRoute(next);
      const savedY =
        ev.state && typeof ev.state.scrollY === 'number'
          ? ev.state.scrollY
          : 0;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (restoreCallbackRef.current) {
            restoreCallbackRef.current(savedY);
          } else {
            window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior });
          }
        });
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const navigate = useCallback((to: string) => {
    const current =
      window.location.pathname + window.location.search + window.location.hash;
    // Persist current scrollY onto current history entry before moving forward
    window.history.replaceState(
      { ...(window.history.state || {}), scrollY: window.scrollY },
      '',
      current
    );

    if (current !== to) {
      window.history.pushState({ scrollY: 0 }, '', to);
      internalDepthRef.current += 1;
    }

    const next = parseLocation();
    setRoute(next);

    if (next.view === 'home' && next.hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(next.hash!.replace(/^#/, ''));
        el?.scrollIntoView({ behavior: 'auto' });
      });
    } else {
      if (restoreCallbackRef.current) {
        restoreCallbackRef.current(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    }
  }, []);

  const goBack = useCallback(
    (fallback = '/#marketplace') => {
      if (internalDepthRef.current > 0) {
        internalDepthRef.current -= 1;
        window.history.back();
      } else {
        navigate(fallback);
      }
    },
    [navigate]
  );

  const isDeepLink =
    route.view !== 'home' ||
    Boolean(window.location.hash && window.location.hash !== '#hero');

  return { route, navigate, goBack, isDeepLink };
}
