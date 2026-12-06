import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { view: 'home'; hash?: string }
  | { view: 'marketplace' }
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

export function useAppRouter() {
  const [route, setRoute] = useState<AppRoute>(() => parseLocation());

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseLocation());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const navigate = useCallback((to: string) => {
    const current = window.location.pathname + window.location.search + window.location.hash;
    if (current !== to) {
      window.history.pushState({}, '', to);
    }
    const next = parseLocation();
    setRoute(next);

    if (next.view === 'home' && next.hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(next.hash!.replace(/^#/, ''));
        if (el) {
          el.scrollIntoView({ behavior: 'auto' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const isDeepLink =
    route.view !== 'home' ||
    Boolean(window.location.hash && window.location.hash !== '#hero');

  return { route, navigate, isDeepLink };
}
