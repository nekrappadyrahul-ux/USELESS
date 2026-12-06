import React from 'react';
import { motion } from 'framer-motion';

const METRICS = [
  {
    value: '0',
    label: 'useful features.',
    note: 'Verified across every SKU',
  },
  {
    value: '100%',
    label: 'unnecessary innovation.',
    note: 'R&D budget spent wisely poorly',
  },
  {
    value: '0',
    label: 'problems solved.',
    note: 'Zero interference with reality',
  },
  {
    value: '∞',
    label: 'Infinite confidence.',
    note: 'Priced accordingly',
  },
];

export const UselessExperience: React.FC = () => {
  return (
    <section
      id="experience"
      className="relative border-t border-[#292929] bg-[#0A0A0A]/75 py-20 backdrop-blur-[2px] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#C5FF00]">
              04 // THE USELESS EXPERIENCE
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              PERFORMANCE BENCHMARKS
            </h2>
          </div>
          <p className="max-w-sm font-mono text-xs uppercase tracking-[0.14em] text-[#A1A1AA]">
            AUDITED BY THE DEPARTMENT OF ABSOLUTELY NOTHING
          </p>
        </div>

        {/* 3D Translucent Dark Glass Benchmark Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METRICS.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="useless-glass useless-glass-hover relative flex flex-col justify-between rounded-sm p-7 transition-transform duration-300 hover:-translate-y-1"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C5FF00]/60 to-transparent"
              />
              <span className="font-display text-5xl font-bold tracking-tight text-[#C5FF00] sm:text-6xl">
                {metric.value}
              </span>
              <div className="mt-6 border-t border-[#292929]/80 pt-4">
                <p className="font-display text-lg font-medium text-white">
                  {metric.label}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  {metric.note}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Info Summary Glass Box */}
        <div className="useless-glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-sm px-6 py-4">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#C5FF00]">
            AUDIT VERDICT // 100% NON-FUNCTIONAL LUXURY
          </span>
          <span className="font-mono text-xs text-[#A1A1AA]">
            Zero productivity impact guaranteed under Department of Nothing
            Charter.
          </span>
        </div>
      </div>
    </section>
  );
};
