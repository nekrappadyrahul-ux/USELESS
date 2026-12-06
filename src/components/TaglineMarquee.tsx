import React, { useEffect, useRef, useState } from 'react';

const TAGLINES = [
  'THINGS YOU DON’T NEED. THINGS YOU CAN’T RESIST.',
  '0% PRACTICAL UTILITY · 100% OVER-ENGINEERED',
  'SINGLE LENS GLASS™ — SEE HALF AS MUCH',
  'DEPARTMENT OF ABSOLUTELY NOTHING',
  'BACK BENCH CODER · KVG COLLEGE OF ENGINEERING, SULLIA',
];

export const TaglineMarquee: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '80px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const repeated = [...TAGLINES, ...TAGLINES];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="useless-marquee-wrap relative overflow-hidden border-y border-[#C5FF00]/25 bg-[#050505]/85 py-3 backdrop-blur-sm"
    >
      <div
        className="useless-marquee-track flex w-max items-center gap-10 whitespace-nowrap"
        style={{ animationPlayState: inView ? undefined : 'paused' }}
      >
        {repeated.map((line, i) => (
          <span
            key={`${i}-${line}`}
            className="inline-flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.24em] text-[#A1A1AA]"
          >
            <span>{line}</span>
            <span className="h-1.5 w-1.5 bg-[#C5FF00]" />
          </span>
        ))}
      </div>
    </div>
  );
};
