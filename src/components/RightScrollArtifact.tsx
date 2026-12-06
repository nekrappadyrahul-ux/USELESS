import React, { useEffect, useRef, useState } from 'react';
import { VolumeX, X } from 'lucide-react';

interface RightScrollArtifactProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

const USELESS_FACTS = [
  '0% useful. 100% confident.',
  'Fact: Bottled Silence passes strict 0.00 dB customs.',
  'Fact: Single Lens Glass saves 50% of your binocular budget.',
  'Fact: An empty cart still costs ₹0 in shipping.',
];

/**
 * Scroll-responsive cart logo element descending smoothly along the right side
 * of the viewport using the existing cart logo asset (/logo-small.webp).
 */
export const RightScrollArtifact: React.FC<RightScrollArtifactProps> = ({
  scrollProgressRef,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const [factIndex, setFactIndex] = useState(0);
  const [bubbleMuted, setBubbleMuted] = useState(() => {
    try {
      return localStorage.getItem('useless_mascot_muted') === '1';
    } catch {
      return false;
    }
  });
  const [bubbleText, setBubbleText] = useState<string | null>(() => {
    try {
      if (localStorage.getItem('useless_mascot_muted') === '1') return null;
      return USELESS_FACTS[0];
    } catch {
      return USELESS_FACTS[0];
    }
  });

  useEffect(() => {
    if (!bubbleText) return;
    const t = window.setTimeout(() => setBubbleText(null), 4600);
    return () => window.clearTimeout(t);
  }, [bubbleText]);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let smoothP = scrollProgressRef.current;

    const getTargetProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const nativeP = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      return Math.max(scrollProgressRef.current, nativeP) === scrollProgressRef.current &&
        Math.abs(scrollProgressRef.current - nativeP) < 0.05
        ? scrollProgressRef.current
        : nativeP;
    };

    const applyTransform = (p: number) => {
      if (!trackRef.current || !logoWrapRef.current) return;
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const size = vw < 640 ? 64 : 92;
      // Descends smoothly and vertically down the right side from upper header area
      const topStart = 82;
      const travel = Math.max(110, vh - topStart - size - 28);
      const y = topStart + p * travel;

      trackRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;

      if (!motionQuery.matches) {
        const rotY = Math.sin(p * Math.PI * 2.5) * 18;
        const rotZ = -6 + p * 14;
        const scale = 0.94 + Math.sin(p * Math.PI) * 0.1;
        logoWrapRef.current.style.transform = `rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      }
    };

    const update = () => {
      const target = getTargetProgress();
      smoothP += (target - smoothP) * (motionQuery.matches ? 1 : 0.16);
      applyTransform(smoothP);
      if (!motionQuery.matches) {
        rafId = requestAnimationFrame(update);
      }
    };

    const onScroll = () => {
      smoothP = getTargetProgress();
      applyTransform(smoothP);
    };

    const onMotionChange = () => {
      cancelAnimationFrame(rafId);
      smoothP = getTargetProgress();
      applyTransform(smoothP);
      if (!motionQuery.matches) {
        rafId = requestAnimationFrame(update);
      }
    };

    rafId = requestAnimationFrame(update);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    motionQuery.addEventListener?.('change', onMotionChange);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      motionQuery.removeEventListener?.('change', onMotionChange);
    };
  }, [scrollProgressRef]);

  const handleClick = () => {
    const next = (factIndex + 1) % USELESS_FACTS.length;
    setFactIndex(next);
    if (!bubbleMuted) setBubbleText(USELESS_FACTS[next]);
  };

  const handleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBubbleMuted(true);
    setBubbleText(null);
    try {
      localStorage.setItem('useless_mascot_muted', '1');
    } catch {
      // Ignore storage error
    }
  };

  return (
    <div
      ref={trackRef}
      data-right-cart-logo="true"
      className="pointer-events-none fixed right-3 top-0 z-30 sm:right-6"
      style={{
        perspective: '700px',
        transform: 'translate3d(0, 82px, 0)',
      }}
    >
      {bubbleText && (
        <div className="useless-glass pointer-events-auto absolute bottom-full right-0 mb-2 w-48 rounded-2xl p-2.5 text-[10px] leading-snug text-white shadow-xl sm:w-52">
          <div className="flex items-start justify-between gap-2">
            <p className="font-mono text-[#C5FF00]">{bubbleText}</p>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleMute}
                aria-label="Mute mascot speech"
                className="text-[#A1A1AA] hover:text-[#C5FF00] cursor-pointer"
              >
                <VolumeX className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBubbleText(null);
                }}
                aria-label="Dismiss speech bubble"
                className="text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        aria-label="USELESS cart emblem"
        className="pointer-events-auto relative block h-16 w-16 cursor-pointer rounded-full bg-transparent focus-visible:outline-none sm:h-24 sm:w-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 rounded-full opacity-75"
          style={{
            background:
              'radial-gradient(circle, rgba(197,255,0,0.2) 0%, rgba(5,5,5,0) 72%)',
          }}
        />
        <div
          ref={logoWrapRef}
          className="relative h-full w-full overflow-hidden rounded-2xl border border-[#C5FF00]/45 bg-[#0A0A0A]/90 p-1 shadow-[0_12px_28px_rgba(0,0,0,0.85),0_0_24px_rgba(197,255,0,0.18)] backdrop-blur-md transition-transform duration-150"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <img
            src="/logo-small.webp"
            alt="USELESS cart logo"
            width={96}
            height={96}
            className="h-full w-full rounded-xl object-contain"
          />
        </div>
      </button>
    </div>
  );
};
