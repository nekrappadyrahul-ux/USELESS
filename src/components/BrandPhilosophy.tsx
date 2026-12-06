import React from 'react';
import { motion } from 'framer-motion';

const PILLARS = [
  {
    code: 'PRINCIPLE 01',
    title: 'LUXURY OVER UTILITY',
    body: 'Anyone can manufacture something useful. It takes extraordinary industrial discipline to machine Grade-5 titanium for a task that literally does not exist.',
  },
  {
    code: 'PRINCIPLE 02',
    title: 'PRECISION PARADOX',
    body: 'Every corner of our Square Wheel Pro is milled to 90.0° ± 0.001°. We apply aerospace tolerances to deeply questionable engineering decisions.',
  },
  {
    code: 'PRINCIPLE 03',
    title: 'UNAPOLOGETICALLY ZERO',
    body: 'Useless Company Private Limited publishes zero productivity whitepapers, promises zero efficiency gains, and celebrates absolute non-achievement.',
  },
];

export const BrandPhilosophy: React.FC = () => {
  return (
    <section
      id="philosophy"
      className="relative border-t border-[#292929] bg-[#050505]/72 py-20 backdrop-blur-[2px] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="useless-glass max-w-4xl rounded-sm p-6 sm:p-9"
        >
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#C5FF00]">
            03 // BRAND PHILOSOPHY
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-6xl">
            WE SOLVE PROBLEMS{' '}
            <span className="font-serif-editorial italic font-normal text-[#C5FF00]">
              THAT DON&apos;T EXIST.
            </span>
          </h2>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            Founded on the conviction that modern technology has solved far too
            many real problems, Useless Company Private Limited pioneers
            high-craft artifacts engineered purely for aesthetic poise and
            philosophical confusion.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="useless-glass useless-glass-hover rounded-sm p-6 sm:p-8"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5FF00]">
                {pillar.code}
              </span>
              <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-white">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                {pillar.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
