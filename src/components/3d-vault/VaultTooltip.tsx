import React from 'react';
import { formatINR } from '../../data/products';
import { HoveredSlotInfo } from './vault.types';

interface VaultTooltipProps {
  hovered: HoveredSlotInfo | null;
}

export const VaultTooltip: React.FC<VaultTooltipProps> = ({ hovered }) => {
  if (!hovered) return null;

  return (
    <div
      className="pointer-events-none absolute z-30 w-56 -translate-x-1/2 -translate-y-[115%] border border-[#C5FF00]/65 bg-[#050505]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-md transition-transform duration-100"
      style={{
        left: `${hovered.screenX}px`,
        top: `${hovered.screenY}px`,
      }}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.16em]">
        <span className="text-[#C5FF00]">{hovered.product.id}</span>
        {hovered.product.premium && (
          <span className="bg-[#C5FF00] px-1.5 py-0.5 font-bold text-[#050505]">
            PREMIUM
          </span>
        )}
      </div>
      <p className="mt-1 truncate font-serif-editorial text-lg leading-tight text-white">
        {hovered.product.name}
      </p>
      <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-[#A1A1AA]">
        <span>{formatINR(hovered.product.price)}</span>
        <span className="text-[#C5FF00]">CLICK TO INSPECT →</span>
      </div>
    </div>
  );
};
