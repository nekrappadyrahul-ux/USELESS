import React, { useState } from 'react';
import { ArrowUpRight, Check, Plus, RotateCw, Sparkles } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/products';
import { ProductExperienceCanvas } from './ProductExperienceCanvas';
import { useStore } from '../store/useStore';

interface Vault3DProps {
  onOpenProduct: (product: Product) => void;
}

const VAULT_IDS = [
  'USL-001',
  'USL-008',
  'USL-009',
  'USL-010',
  'USL-012',
  'USL-013',
  'USL-002',
  'USL-007',
];

export const BottledSilence3D: React.FC<Vault3DProps> = ({ onOpenProduct }) => {
  const addToCart = useStore((s) => s.addToCart);

  const vaultProducts = VAULT_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id)
  ).filter((p): p is Product => Boolean(p));

  const [selectedId, setSelectedId] = useState(vaultProducts[0].id);
  const [triggerParadox, setTriggerParadox] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [added, setAdded] = useState(false);

  const active =
    vaultProducts.find((p) => p.id === selectedId) || vaultProducts[0];

  return (
    <section
      id="featured-3d"
      className="relative border-t border-[#292929] bg-[#0A0A0A] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-[#C5FF00]">
              <Sparkles className="h-3.5 w-3.5" />
              02 // THE INTERACTIVE 3D VAULT
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              INSPECT IMPOSSIBLE{' '}
              <span className="font-serif-editorial italic font-normal text-[#C5FF00]">
                ARTIFACTS.
              </span>
            </h2>
          </div>

          <p className="max-w-md text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
            Switch between flagship inventions from our live marketplace
            catalogue. Every artifact loads its own procedural 3D environment,
            lighting palette, and particle field.
          </p>
        </div>

        {/* Vault Switcher Pills */}
        <div className="mb-6 flex flex-wrap gap-2">
          {vaultProducts.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setTriggerParadox(false);
                }}
                className={`border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#C5FF00] bg-[#C5FF00] font-bold text-[#050505]'
                    : 'border-[#292929] bg-[#050505] text-[#A1A1AA] hover:border-white/50 hover:text-white'
                }`}
              >
                {item.id} // {item.name}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Info & Controls */}
          <div className="lg:col-span-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
              {active.departmentName} · {active.subcategory}
            </span>

            <h3 className="mt-3 font-serif-editorial text-4xl leading-none tracking-tight text-white sm:text-5xl">
              {active.name}
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              {active.description}
            </p>

            {/* Telemetry Readout */}
            <div className="mt-6 grid grid-cols-2 gap-3 border border-[#292929] bg-[#111111] p-4">
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
                  PRIMARY SPEC
                </span>
                <span className="mt-1 block truncate font-display text-sm font-bold text-[#C5FF00] sm:text-base">
                  {active.specs[0]?.value}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
                  UNIT PRICE
                </span>
                <span className="mt-1 block font-display text-lg font-bold text-white">
                  {formatINR(active.price)}
                </span>
              </div>
            </div>

            {/* 3D Interactive Toggles */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setTriggerParadox((s) => !s)}
                className={`border px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  triggerParadox
                    ? 'border-[#C5FF00] bg-[#C5FF00]/15 text-[#C5FF00]'
                    : 'border-[#292929] bg-[#050505] text-white hover:border-[#C5FF00]'
                }`}
              >
                {triggerParadox ? 'RESET ARTIFACT' : 'ACTIVATE PARADOX'}
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                className="inline-flex items-center gap-2 border border-[#292929] bg-[#050505] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#A1A1AA] hover:border-white hover:text-white cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5 text-[#C5FF00]" />
                {autoRotate ? 'PAUSE ORBIT' : 'AUTO ORBIT'}
              </button>
            </div>

            {/* Purchase & Full Experience CTAs */}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  addToCart(active, 1);
                  setAdded(true);
                  setTimeout(() => setAdded(false), 1200);
                }}
                className={`inline-flex items-center gap-2 px-5 py-3.5 font-display text-xs font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                  added
                    ? 'bg-white text-[#050505]'
                    : 'bg-[#C5FF00] text-[#050505] hover:bg-white'
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    ADDED TO CART
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    ADD TO CART — {formatINR(active.price)}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onOpenProduct(active)}
                className="inline-flex items-center gap-2 border border-[#292929] bg-[#111111] px-5 py-3.5 font-display text-xs font-semibold uppercase tracking-[0.18em] text-white hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
              >
                OPEN PRODUCT PAGE
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Dynamic 3D Canvas */}
          <div className="relative lg:col-span-7">
            <ProductExperienceCanvas
              product={active}
              autoRotate={autoRotate}
              interactiveTrigger={triggerParadox}
              className="h-[380px] sm:h-[490px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
