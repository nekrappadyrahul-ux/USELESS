import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Quote } from 'lucide-react';

const REVIEWS = [
  {
    name: 'Aarav Menon',
    role: 'Fictional Minimalist Architect',
    product: 'BOTTLED SILENCE',
    quote:
      'I opened Bottled Silence during an argument. Everyone paused to ask why I spent ₹999 on an empty bottle. Technically, it worked.',
  },
  {
    name: 'Diya Kulkarni',
    role: 'Imaginary Motorsport Collector',
    product: 'SQUARE WHEEL PRO',
    quote:
      'Every commute now feels like descending concrete stairs in slow motion. Unmatched tactile feedback at every 90-degree interval.',
  },
  {
    name: 'Rohan Shenoy',
    role: 'Monsoon Optimist (Fictional)',
    product: 'INVISIBLE UMBRELLA',
    quote:
      'Completely drenched in coastal Karnataka rain, yet passersby clearly respected the carbon-fiber handle.',
  },
  {
    name: 'Meera Shetty',
    role: 'Amateur Dual-Astronomer',
    product: 'DUAL-DIRECTION TELESCOPE',
    quote:
      'Viewed Jupiter and my neighbor’s terrace simultaneously. My brain still has not recovered. Five stars.',
  },
];

export const CustomerReviews: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px 0px' }
    );
    obs.observe(sec);
    return () => obs.disconnect();
  }, []);

  // Smooth continuous marquee that pauses cleanly off-screen, on hover, or reduced motion
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isPaused && !document.hidden) {
        el.scrollLeft += dt * 42;
        if (el.scrollLeft >= el.scrollWidth / 2) {
          el.scrollLeft -= el.scrollWidth / 2;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, inView]);

  const nudgeScroll = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  const doubled = [...REVIEWS, ...REVIEWS];

  return (
    <section
      ref={sectionRef}
      id="reviews"
      className="relative border-t border-[#292929] bg-[#050505]/72 py-20 backdrop-blur-[2px] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#C5FF00]">
              05 // CUSTOMER REVIEWS
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              DELIGHTED BY NOTHING
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-[#292929] bg-[#111111] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
              CLEARLY FICTIONAL TESTIMONIALS
            </span>
            <button
              type="button"
              onClick={() => nudgeScroll(-1)}
              aria-label="Previous reviews"
              className="flex h-9 w-9 items-center justify-center border border-[#292929] bg-[#0A0A0A] text-white hover:border-[#C5FF00] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume marquee' : 'Pause marquee'}
              className="flex h-9 w-9 items-center justify-center border border-[#292929] bg-[#0A0A0A] text-[#C5FF00] hover:border-[#C5FF00] cursor-pointer"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => nudgeScroll(1)}
              aria-label="Next reviews"
              className="flex h-9 w-9 items-center justify-center border border-[#292929] bg-[#0A0A0A] text-white hover:border-[#C5FF00] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Smooth pause-on-hover & touch-scrollable carousel */}
        <div
          ref={trackRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setTimeout(() => setIsPaused(false), 1800)}
          className="flex gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {doubled.map((review, idx) => (
            <blockquote
              key={`${review.name}-${idx}`}
              className="useless-glass useless-glass-hover flex w-[86vw] shrink-0 flex-col justify-between rounded-sm p-6 sm:w-[460px] sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Quote className="h-5 w-5 text-[#C5FF00]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C5FF00]">
                    {review.product}
                  </span>
                </div>
                <p className="mt-5 font-serif-editorial text-2xl leading-snug text-white sm:text-[1.65rem]">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#292929] pt-4 text-xs">
                <span className="font-display font-semibold text-white">
                  {review.name}
                </span>
                <span className="font-mono text-[#A1A1AA]">{review.role}</span>
              </div>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
};
