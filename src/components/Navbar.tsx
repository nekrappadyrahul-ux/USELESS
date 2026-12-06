import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Heart,
  Layers,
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
  { label: 'Marketplace', hash: '#marketplace', id: 'marketplace' },
  { label: '3D Vault', hash: '#3d-vault', id: '3d-vault' },
  { label: 'World', hash: '#world', id: 'world' },
  { label: 'Philosophy', hash: '#philosophy', id: 'philosophy' },
  { label: 'Metrics', hash: '#experience', id: 'experience' },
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
  const [deptDropdownOpen, setDeptDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [soundState, setSoundState] = useState(() => soundSystem.getState());

  useEffect(() => {
    return soundSystem.subscribe(setSoundState);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Track active section on the home route
  useEffect(() => {
    if (route.view !== 'home') return;
    const ids = ['hero', 'marketplace', '3d-vault', 'featured-3d', 'world', 'philosophy', 'experience', 'reviews'];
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
    setDeptDropdownOpen(false);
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

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[#292929]/80 bg-[#050505]/88 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:bg-[#C5FF00] focus:px-3 focus:py-1.5 focus:font-mono focus:text-xs focus:font-bold focus:text-[#050505]"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12">
        {/* Brand */}
        <div className="flex items-center gap-3">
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
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 object-contain"
            />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              USELESS<sup className="text-[#C5FF00]">®</sup>
            </span>
            <span className="hidden border-l border-[#292929] pl-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA] lg:inline-block">
              DEPT. OF NOTHING
            </span>
          </a>

          {/* Desktop Shop by Department trigger */}
          <div
            className="relative hidden xl:block"
            onMouseLeave={() => setDeptDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDeptDropdownOpen((prev) => !prev)}
              onMouseEnter={() => setDeptDropdownOpen(true)}
              className={`ml-2 inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                deptDropdownOpen || route.view === 'department'
                  ? 'border-[#C5FF00] bg-[#C5FF00]/10 text-[#C5FF00]'
                  : 'border-[#292929] bg-[#0A0A0A] text-[#A1A1AA] hover:border-white/40 hover:text-white'
              }`}
            >
              <Layers className="h-3 w-3 text-[#C5FF00]" />
              <span>Departments (12)</span>
              <ChevronDown className="h-3 w-3" />
            </button>

            <AnimatePresence>
              {deptDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute left-0 top-full mt-2 w-[660px] border border-[#292929] bg-[#0A0A0A]/98 p-4 shadow-2xl backdrop-blur-xl"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-[#292929] pb-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF00]">
                      SHOP BY DEPARTMENT // 12 DIVISIONS
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDeptDropdownOpen(false);
                        onNavigate('/marketplace');
                      }}
                      className="font-mono text-[10px] uppercase tracking-[0.16em] text-white hover:text-[#C5FF00] cursor-pointer"
                    >
                      VIEW FULL MARKETPLACE →
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {DEPARTMENTS.map((dept) => (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => {
                          setDeptDropdownOpen(false);
                          onNavigate(`/department/${dept.id}`);
                        }}
                        className="group flex flex-col border border-[#292929]/70 bg-[#111111]/80 p-2.5 text-left transition-colors hover:border-[#C5FF00] cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[9px] text-[#A1A1AA]">
                            {dept.code}
                          </span>
                          <span className="font-mono text-[9px] text-[#C5FF00]">
                            {getProductsByDepartment(dept.id).length}
                          </span>
                        </div>
                        <span className="mt-1 truncate font-display text-xs font-semibold text-white group-hover:text-[#C5FF00]">
                          {dept.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Desktop Section Links */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {SECTION_LINKS.map((link) => {
            const isActive =
              (route.view === 'home' && activeSection === link.id) ||
              (link.id === 'marketplace' &&
                (route.view === 'marketplace' ||
                  route.view === 'department' ||
                  route.view === 'category'));
            return (
              <a
                key={link.hash}
                href={`/${link.hash}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSectionClick(link.hash);
                }}
                className={`font-display text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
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
              className="inline-flex items-center gap-1.5 border border-[#292929] bg-[#0A0A0A] px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA] transition-colors hover:border-[#C5FF00]/60 hover:text-white cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-[#C5FF00]" />
              <span className="hidden lg:inline">SEARCH</span>
              <kbd className="hidden border border-[#292929] px-1 py-0.2 text-[9px] text-[#A1A1AA] xl:inline">
                ⌘K
              </kbd>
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
              className={`inline-flex items-center gap-1.5 border px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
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
                {soundState.muted ? 'SOUND OFF' : 'SOUND ON'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setWishlistDrawerOpen(true)}
            aria-label="Open wishlist"
            className={`relative inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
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
            onClick={() => setCartDrawerOpen(true)}
            aria-label="Open shopping cart"
            className="inline-flex items-center gap-2 border border-[#292929] bg-[#111111] px-3.5 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#C5FF00] cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#C5FF00]" />
            <span className="hidden sm:inline">CART</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center bg-[#C5FF00] px-1.5 font-mono text-[11px] font-bold text-[#050505]">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center border border-[#292929] bg-[#0A0A0A] p-2 text-white md:hidden cursor-pointer"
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
            className="max-h-[80vh] overflow-y-auto border-t border-[#292929] bg-[#050505] md:hidden"
          >
            <nav className="flex flex-col space-y-2 px-4 py-4">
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
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('/marketplace');
                  }}
                  className="mb-2 w-full bg-[#C5FF00] py-2 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505]"
                >
                  All 12 Departments
                </button>
                <div className="grid grid-cols-2 gap-1.5">
                  {DEPARTMENTS.map((dept) => (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate(`/department/${dept.id}`);
                      }}
                      className="truncate border border-[#292929] bg-[#0A0A0A] px-2.5 py-2 text-left font-mono text-[10px] text-[#A1A1AA] hover:border-[#C5FF00] hover:text-white"
                    >
                      {dept.shortName}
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
