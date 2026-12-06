import React, { useEffect, useState } from 'react';
import {
  Box,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { DEPARTMENTS } from '../data/departments';
import { getProductsByDepartment } from '../data/products';
import { AppRoute } from '../hooks/useAppRouter';
import { useStore } from '../store/useStore';
import { SHOW_SOUND_TOGGLE, soundSystem } from '../audio/soundSystem';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (to: string) => void;
  onOpenSearch?: () => void;
  onScrollToHash?: (hash: string) => void;
}

const SECTION_LINKS = [
  { label: 'Philosophy', hash: '#philosophy', id: 'philosophy' },
  { label: 'Reviews', hash: '#reviews', id: 'reviews' },
];

export const Navbar: React.FC<NavbarProps> = ({
  route,
  onNavigate,
  onOpenSearch,
  onScrollToHash,
}) => {
  const cart = useStore((s) => s.cart);
  const wishlistIds = useStore((s) => s.wishlistIds);
  const setCartDrawerOpen = useStore((s) => s.setCartDrawerOpen);
  const setWishlistDrawerOpen = useStore((s) => s.setWishlistDrawerOpen);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [soundState, setSoundState] = useState(() => soundSystem.getState());

  useEffect(() => {
    return soundSystem.subscribe(setSoundState);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (route.view !== 'home') return;
    const ids = ['hero', 'marketplace', 'world', 'philosophy', 'experience', 'reviews'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [route.view]);

  const handleSectionClick = (hash: string) => {
    setMobileMenuOpen(false);
    setShopDropdownOpen(false);
    if (route.view !== 'home') {
      onNavigate(`/${hash}`);
    } else {
      window.history.replaceState({}, '', `/${hash}`);
      if (onScrollToHash) {
        onScrollToHash(hash);
      } else {
        const el = document.getElementById(hash.replace(/^#/, ''));
        el?.scrollIntoView({ behavior: 'auto' });
      }
    }
  };

  const isShopActive =
    route.view === 'marketplace' ||
    route.view === 'department' ||
    route.view === 'category' ||
    (route.view === 'home' && activeSection === 'marketplace');

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#292929]/80 bg-[#050505]/88 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:bg-[#C5FF00] focus:px-3 focus:py-1.5 focus:font-mono focus:text-xs focus:font-bold focus:text-[#050505]"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12">
        {/* Brand Identity + Official PNG Cart Logo */}
        <div className="flex items-center gap-4">
          <a
            href="/#hero"
            onClick={(e) => {
              e.preventDefault();
              void soundSystem.playClick();
              handleSectionClick('#hero');
            }}
            className="flex items-center gap-2.5 focus:outline-none"
          >
            <img
              src="/logo-small.webp"
              alt="USELESS Company Private Limited logo"
              width={34}
              height={34}
              className="h-8 w-8 shrink-0 rounded-lg object-contain sm:h-9 sm:w-9"
            />
            <span className="whitespace-nowrap font-display text-base font-bold tracking-tight text-white sm:text-lg">
              USELESS<sup className="text-[#C5FF00]">®</sup>
            </span>
          </a>
        </div>

        {/* Minimal Organized Header Navigation: Shop (with categories) + 3D View + Story */}
        <nav className="hidden items-center gap-4 md:flex lg:gap-7" aria-label="Primary">
          {/* Organized Shop Dropdown */}
          <div
            className="relative"
            onMouseLeave={() => setShopDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => {
                void soundSystem.playClick();
                setShopDropdownOpen((prev) => !prev);
              }}
              onMouseEnter={() => setShopDropdownOpen(true)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-display text-xs font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                shopDropdownOpen || isShopActive
                  ? 'text-[#C5FF00]'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              <span>Shop</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            <AnimatePresence>
              {shopDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.16 }}
                  className="useless-glass absolute left-0 top-full mt-3 w-[440px] rounded-2xl p-4 shadow-2xl"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-[#292929] pb-2.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF00]">
                      SHOP CATEGORIES
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setShopDropdownOpen(false);
                        void soundSystem.playClick();
                        onNavigate('/marketplace');
                      }}
                      className="font-mono text-[10px] uppercase tracking-[0.16em] text-white hover:text-[#C5FF00] cursor-pointer"
                    >
                      All Products →
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {DEPARTMENTS.map((dept) => (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => {
                          setShopDropdownOpen(false);
                          void soundSystem.playClick();
                          onNavigate(`/department/${dept.id}`);
                        }}
                        className="group flex items-center justify-between rounded-xl border border-[#292929]/80 bg-[#0A0A0A]/80 px-3 py-2.5 text-left transition-colors hover:border-[#C5FF00] cursor-pointer"
                      >
                        <span className="truncate font-display text-xs font-medium text-white group-hover:text-[#C5FF00]">
                          {dept.name}
                        </span>
                        <span className="font-mono text-[10px] text-[#A1A1AA]">
                          {getProductsByDepartment(dept.id).length}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Separate 3D View Option */}
          <button
            type="button"
            onClick={() => {
              void soundSystem.playClick();
              setShopDropdownOpen(false);
              onNavigate('/3d-view');
            }}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-display text-xs font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              route.view === '3d-view'
                ? 'text-[#C5FF00]'
                : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Box className="h-3.5 w-3.5 text-[#C5FF00]" />
            <span>3D View</span>
          </button>

          {SECTION_LINKS.map((link) => {
            const isActive = route.view === 'home' && activeSection === link.id;
            return (
              <a
                key={link.hash}
                href={`/${link.hash}`}
                onClick={(e) => {
                  e.preventDefault();
                  void soundSystem.playClick();
                  handleSectionClick(link.hash);
                }}
                className={`shrink-0 whitespace-nowrap font-display text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  isActive
                    ? 'text-[#C5FF00]'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {onOpenSearch && (
            <button
              type="button"
              onClick={() => {
                void soundSystem.playClick();
                onOpenSearch();
              }}
              aria-label="Quick search (Ctrl+K)"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#292929] bg-[#0A0A0A] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA] transition-colors hover:border-[#C5FF00]/60 hover:text-white cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-[#C5FF00]" />
              <span className="hidden lg:inline">Search</span>
            </button>
          )}

          {SHOW_SOUND_TOGGLE && (
            <button
              type="button"
              onClick={() => {
                void soundSystem.playClick();
                soundSystem.toggleMuted();
              }}
              aria-pressed={!soundState.muted}
              aria-label={soundState.muted ? 'Turn sound on' : 'Turn sound off'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                !soundState.muted
                  ? 'border-[#C5FF00]/60 bg-[#C5FF00]/10 text-[#C5FF00]'
                  : 'border-[#292929] bg-[#0A0A0A] text-[#A1A1AA] hover:border-white/40 hover:text-white'
              }`}
            >
              {soundState.muted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {soundState.muted ? 'OFF' : 'ON'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              void soundSystem.playClick();
              setWishlistDrawerOpen(true);
            }}
            aria-label="Open wishlist"
            className={`relative inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              route.view === 'wishlist'
                ? 'border-[#C5FF00] bg-[#C5FF00]/10 text-[#C5FF00]'
                : 'border-[#292929] bg-[#0A0A0A] text-[#A1A1AA] hover:border-[#C5FF00]/60 hover:text-white'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                wishlistIds.length > 0 ? 'fill-[#C5FF00] text-[#C5FF00]' : ''
              }`}
            />
            <span className="font-mono text-[11px]">{wishlistIds.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void soundSystem.playClick();
              setCartDrawerOpen(true);
            }}
            aria-label="Open shopping cart"
            className="inline-flex items-center gap-2 rounded-full border border-[#292929] bg-[#111111] px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#C5FF00] cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#C5FF00]" />
            <span className="hidden sm:inline">CART</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C5FF00] px-1.5 font-mono text-[11px] font-bold text-[#050505]">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-full border border-[#292929] bg-[#0A0A0A] p-2 text-white md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-h-[82vh] overflow-y-auto border-t border-[#292929] bg-[#050505]/98 backdrop-blur-xl md:hidden"
          >
            <nav className="flex flex-col space-y-2 px-4 py-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void soundSystem.playClick();
                  onNavigate('/3d-view');
                }}
                className="flex items-center gap-2 py-2 text-left font-display text-sm uppercase tracking-[0.16em] text-[#C5FF00]"
              >
                <Box className="h-4 w-4" />
                3D View
              </button>

              {SECTION_LINKS.map((link) => (
                <button
                  key={link.hash}
                  type="button"
                  onClick={() => handleSectionClick(link.hash)}
                  className="py-2 text-left font-display text-sm uppercase tracking-[0.16em] text-[#A1A1AA] hover:text-[#C5FF00]"
                >
                  {link.label}
                </button>
              ))}

              <div className="border-t border-[#292929] pt-3">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF00]">
                  SHOP BY DEPARTMENT
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('/marketplace');
                  }}
                  className="mb-2.5 w-full rounded-full bg-[#C5FF00] py-2 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505]"
                >
                  All Products
                </button>
                <div className="grid grid-cols-2 gap-2">
                  {DEPARTMENTS.map((dept) => (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate(`/department/${dept.id}`);
                      }}
                      className="truncate rounded-xl border border-[#292929] bg-[#0A0A0A] px-3 py-2 text-left font-display text-xs text-white hover:border-[#C5FF00]"
                    >
                      {dept.name}
                    </button>
                  ))}
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
