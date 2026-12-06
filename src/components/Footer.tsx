import React from 'react';
import { ArrowUp } from 'lucide-react';
import { DEPARTMENTS } from '../data/departments';

interface FooterProps {
  onNavigate?: (to: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const go = (to: string) => {
    if (onNavigate) {
      onNavigate(to);
    } else {
      window.location.href = to;
    }
  };

  return (
    <footer
      id="site-footer"
      className="border-t border-[#292929] bg-[#050505]/82 pt-16 pb-10 backdrop-blur-sm"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 border-b border-[#292929] pb-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <div className="font-display text-3xl font-bold tracking-tight text-white">
              USELESS<sup className="text-[#C5FF00]">®</sup>
            </div>
            <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF00]">
              THINGS YOU DON&apos;T NEED. THINGS YOU CAN&apos;T RESIST.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
              Useless Company Private Limited manufactures luxury-grade
              unnecessary inventions across 12 departments with aerospace
              tolerances and zero practical return on investment.
            </p>
          </div>

          {/* Departments Navigation */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-white">
              DEPARTMENTS
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2 text-xs text-[#A1A1AA]">
              {DEPARTMENTS.slice(0, 6).map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => go(`/department/${d.id}`)}
                    className="text-left hover:text-[#C5FF00] transition-colors cursor-pointer"
                  >
                    {d.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => go('/marketplace')}
                  className="font-mono text-[#C5FF00] hover:underline cursor-pointer"
                >
                  View All 12 Departments →
                </button>
              </li>
            </ul>
          </div>

          {/* Main Section Links */}
          <div className="md:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-white">
              NAVIGATION
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
              <li>
                <button
                  type="button"
                  onClick={() => go('/#hero')}
                  className="hover:text-[#C5FF00] transition-colors cursor-pointer"
                >
                  Falling Papers Hero
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('/marketplace')}
                  className="hover:text-[#C5FF00] transition-colors cursor-pointer"
                >
                  Marketplace
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('/#featured-3d')}
                  className="hover:text-[#C5FF00] transition-colors cursor-pointer"
                >
                  3D Vault
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('/#philosophy')}
                  className="hover:text-[#C5FF00] transition-colors cursor-pointer"
                >
                  Philosophy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('/#reviews')}
                  className="hover:text-[#C5FF00] transition-colors cursor-pointer"
                >
                  Reviews
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('/wishlist')}
                  className="hover:text-[#C5FF00] transition-colors cursor-pointer"
                >
                  Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('/cart')}
                  className="hover:text-[#C5FF00] transition-colors cursor-pointer"
                >
                  Cart
                </button>
              </li>
            </ul>
          </div>

          {/* Competition & Team Information */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C5FF00]">
              COMPETITION &amp; TEAM DOSSIER
            </h3>
            <div className="mt-4 space-y-2 border border-[#292929] bg-[#0A0A0A] p-4 text-xs">
              <p className="text-[#A1A1AA]">
                Event:{' '}
                <span className="font-medium text-white">
                  COGNEX UI/UX Design Battle
                </span>
              </p>
              <p className="text-[#A1A1AA]">
                College:{' '}
                <span className="text-white">
                  KVG College of Engineering, Sullia
                </span>
              </p>
              <p className="text-[#A1A1AA]">
                Problem 06:{' '}
                <span className="text-white">
                  The World&apos;s Most Useless Company
                </span>
              </p>
              <div className="mt-3 border-t border-[#292929] pt-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF00]">
                  BUILT BY · BACK BENCH CODER
                </p>
                <p className="mt-1.5 font-display text-xs font-semibold leading-relaxed text-white">
                  RAHUL N &amp; PRANAMYA N
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#A1A1AA]">
          <p className="font-mono">
            © {new Date().getFullYear()} USELESS COMPANY PRIVATE LIMITED. ALL
            RIGHTS UNNECESSARY.
          </p>
          <a
            href="/#hero"
            onClick={(e) => {
              e.preventDefault();
              go('/#hero');
            }}
            className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.16em] text-white hover:text-[#C5FF00]"
          >
            BACK TO TOP <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
};
