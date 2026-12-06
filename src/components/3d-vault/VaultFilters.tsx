import React from 'react';
import { VaultCategoryChip } from './vault.types';

interface VaultFiltersProps {
  chips: VaultCategoryChip[];
  activeFilter: string;
  onSelectFilter: (id: string) => void;
  totalVisible: number;
  hasInteracted: boolean;
}

export const VaultFilters: React.FC<VaultFiltersProps> = ({
  chips,
  activeFilter,
  onSelectFilter,
  totalVisible,
  hasInteracted,
}) => {
  return (
    <div className="mb-5 flex flex-col gap-3 border-y border-[#292929]/90 bg-[#0A0A0A]/80 px-4 py-3.5 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {chips.map((chip) => {
          const active = activeFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => onSelectFilter(chip.id)}
              className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                active
                  ? 'border-[#C5FF00] bg-[#C5FF00] font-bold text-[#050505]'
                  : 'border-[#292929] bg-[#111111]/90 text-[#A1A1AA] hover:border-[#C5FF00]/60 hover:text-white'
              }`}
            >
              <span>{chip.label}</span>
              <span
                className={`px-1 text-[9px] ${
                  active ? 'bg-[#050505]/15 text-[#050505]' : 'text-[#C5FF00]'
                }`}
              >
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em]">
        <span className="text-[#A1A1AA]">
          EXHIBITS ON SHELF: <strong className="text-white">{totalVisible}</strong>
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-[#C5FF00] transition-opacity duration-500 ${
            hasInteracted ? 'opacity-45' : 'opacity-100'
          }`}
        >
          DRAG TO WALK THE SHELF →
        </span>
      </div>
    </div>
  );
};
