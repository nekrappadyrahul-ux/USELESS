import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { DEPARTMENTS } from '../data/departments';
import { PRODUCTS, formatINR } from '../data/products';

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (to: string) => void;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  open,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const matchedDepts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEPARTMENTS.slice(0, 4);
    return DEPARTMENTS.filter((d) =>
      `${d.name} ${d.code} ${d.tagline}`.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [query]);

  const matchedProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 6);
    return PRODUCTS.filter((p) =>
      `${p.name} ${p.id} ${p.departmentName} ${p.subcategory} ${p.description}`
        .toLowerCase()
        .includes(q)
    ).slice(0, 8);
  }, [query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search command palette"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-24 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="useless-glass w-full max-w-2xl overflow-hidden rounded-sm"
      >
        <div className="flex items-center gap-3 border-b border-[#292929] bg-[#050505]/90 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#C5FF00]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 80 unnecessary products or 12 departments..."
            aria-label="Quick search input"
            className="w-full bg-transparent text-sm text-white placeholder-[#A1A1AA] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="flex h-7 w-7 items-center justify-center border border-[#292929] text-[#A1A1AA] hover:border-[#C5FF00] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div data-lenis-prevent className="max-h-[62vh] overflow-y-auto p-4 space-y-5">
          {matchedDepts.length > 0 && (
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF00]">
                DEPARTMENTS
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {matchedDepts.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate(`/department/${d.id}`);
                    }}
                    className="flex items-center justify-between border border-[#292929] bg-[#0A0A0A]/90 px-3 py-2 text-left transition-colors hover:border-[#C5FF00] cursor-pointer"
                  >
                    <span className="truncate font-display text-xs font-medium text-white">
                      {d.code} · {d.name}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#C5FF00]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA]">
              PRODUCTS ({matchedProducts.length})
            </p>
            {matchedProducts.length === 0 ? (
              <p className="py-6 text-center font-mono text-xs text-[#A1A1AA]">
                Nothing found. Appropriately useless.
              </p>
            ) : (
              <div className="space-y-1.5">
                {matchedProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate(`/product/${p.id}`);
                    }}
                    className="flex w-full items-center gap-3 border border-[#292929] bg-[#0A0A0A]/90 p-2.5 text-left transition-colors hover:border-[#C5FF00] cursor-pointer"
                  >
                    <img
                      src={p.images?.cutout.w512 ?? p.image}
                      alt={p.name}
                      className="h-10 w-10 shrink-0 border border-[#292929] bg-[#050505] object-contain p-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-xs font-semibold text-white">
                        {p.name}
                      </p>
                      <p className="truncate font-mono text-[10px] text-[#A1A1AA]">
                        {p.id} · {p.departmentName}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#C5FF00]">
                      {formatINR(p.price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
