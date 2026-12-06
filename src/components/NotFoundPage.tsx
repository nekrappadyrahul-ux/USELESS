import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  path: string;
  onNavigate: (to: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  path,
  onNavigate,
}) => {
  return (
    <section className="flex min-h-[82vh] items-center justify-center bg-[#050505]/80 px-4 pt-24 pb-20">
      <div className="useless-glass max-w-xl rounded-sm p-8 text-center sm:p-12">
        <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#C5FF00]">
          404 // EVEN MORE NOTHING FOUND
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          YOU DISCOVERED PURE VOID.
        </h1>
        <p className="mt-3 font-mono text-xs text-[#A1A1AA]">
          Requested path: <span className="text-white">{path}</span>
        </p>
        <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
          Remarkably, this route contains even less utility than our flagship
          catalogue. Return to the Department of Nothing.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 bg-[#C5FF00] px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/marketplace')}
            className="border border-[#292929] bg-[#0A0A0A] px-5 py-3 font-display text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#C5FF00] cursor-pointer"
          >
            Open Marketplace
          </button>
        </div>
      </div>
    </section>
  );
};
