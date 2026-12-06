import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDownRight,
  Compass,
  Cpu,
  Fan,
  Gem,
  Layers,
  Shirt,
  Sparkles,
  Utensils,
  Wrench,
  Zap,
} from 'lucide-react';
import { soundSystem } from '../audio/soundSystem';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 230;
const getFrameSrc = (index: number): string => {
  const num = String(index + 1).padStart(3, '0');
  return `/frames/ezgif-frame-${num}.jpg`;
};

interface ScrollStage {
  code: string;
  title: string;
  caption: string;
  sub: string;
  cueGlow: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const SCROLL_STAGES: ScrollStage[] = [
  {
    code: 'STAGE 01 — THE ARRIVAL',
    title: 'WELCOME TO THE DEPARTMENT OF NOTHING.',
    caption: 'WELCOME TO THE DEPARTMENT OF NOTHING.',
    sub: 'Step inside Useless Company Private Limited, where engineering begins after purpose ends.',
    cueGlow: 'rgba(197,255,0,0.12)',
    Icon: Sparkles,
  },
  {
    code: 'STAGE 02 — THE IDEA',
    title: 'WE INVENT WHAT THE WORLD NEVER ASKED FOR.',
    caption: 'WE INVENT WHAT THE WORLD NEVER ASKED FOR.',
    sub: 'Born from Problem Statement 06 to celebrate unrequested brilliance.',
    cueGlow: 'rgba(255,255,255,0.08)',
    Icon: Zap,
  },
  {
    code: 'STAGE 03 — ELECTRONICS',
    title: 'TECHNOLOGY WITHOUT A REASON.',
    caption: 'TECHNOLOGY WITHOUT A REASON.',
    sub: 'Micro-machined circuitry delivering zero productive output with maximal poise.',
    cueGlow: 'rgba(197,255,0,0.14)',
    Icon: Cpu,
  },
  {
    code: 'STAGE 04 — HOME APPLIANCES',
    title: 'MAKING EVERYDAY LIFE UNNECESSARILY COMPLICATED.',
    caption: 'MAKING EVERYDAY LIFE UNNECESSARILY COMPLICATED.',
    sub: 'Bladeless plate fans and roadside thermal rigs calibrated for domestic confusion.',
    cueGlow: 'rgba(163,230,53,0.12)',
    Icon: Fan,
  },
  {
    code: 'STAGE 05 — FASHION',
    title: 'DRESSED FOR ABSOLUTELY NO OCCASION.',
    caption: 'DRESSED FOR ABSOLUTELY NO OCCASION.',
    sub: 'Single Lens Glass™ eyewear crafted for asymmetrical confidence.',
    cueGlow: 'rgba(197,255,0,0.16)',
    Icon: Shirt,
  },
  {
    code: 'STAGE 06 — FOOD',
    title: 'TASTE THE IMPOSSIBLE. QUESTION EVERYTHING.',
    caption: 'TASTE THE IMPOSSIBLE. QUESTION EVERYTHING.',
    sub: 'Culinary paradoxes bottled and sealed in obsidian glass.',
    cueGlow: 'rgba(255,255,255,0.10)',
    Icon: Utensils,
  },
  {
    code: 'STAGE 07 — IMPOSSIBLE INVENTIONS',
    title: 'IF IT MAKES NO SENSE, IT BELONGS HERE.',
    caption: 'IF IT MAKES NO SENSE, IT BELONGS HERE.',
    sub: 'Pedal-powered wheelchairs and wheeled crutches redefining lateral gravity.',
    cueGlow: 'rgba(197,255,0,0.15)',
    Icon: Layers,
  },
  {
    code: 'STAGE 08 — ENGINEERING',
    title: 'WE BROKE THE RULES OF PRACTICALITY.',
    caption: 'WE BROKE THE RULES OF PRACTICALITY.',
    sub: 'Aerospace tolerances applied strictly to 90-degree square wheels.',
    cueGlow: 'rgba(163,230,53,0.14)',
    Icon: Wrench,
  },
  {
    code: 'STAGE 09 — PREMIUM COLLECTION',
    title: 'LUXURY HAS NEVER BEEN THIS UNNECESSARY.',
    caption: 'LUXURY HAS NEVER BEEN THIS UNNECESSARY.',
    sub: 'Museum-grade finishes reserved for objects nobody requested.',
    cueGlow: 'rgba(197,255,0,0.18)',
    Icon: Gem,
  },
  {
    code: 'STAGE 10 — PRODUCT DISCOVERY',
    title: 'FIND SOMETHING YOU NEVER NEEDED.',
    caption: 'FIND SOMETHING YOU NEVER NEEDED.',
    sub: 'Explore twelve specialized divisions across the Department of Nothing.',
    cueGlow: 'rgba(255,255,255,0.09)',
    Icon: Compass,
  },
  {
    code: 'STAGE 11 — THE EXPERIENCE',
    title: 'EVERY PURCHASE IS A QUESTIONABLE DECISION.',
    caption: 'EVERY PURCHASE IS A QUESTIONABLE DECISION.',
    sub: 'Inspect artifacts in real photography or enter the interactive 3D Vault.',
    cueGlow: 'rgba(197,255,0,0.14)',
    Icon: Sparkles,
  },
  {
    code: 'STAGE 12 — THE INVITATION',
    title: 'EXPLORE NOTHING. OWN EVERYTHING.',
    caption: 'EXPLORE NOTHING. OWN EVERYTHING.',
    sub: 'Scroll below to enter the curated USELESS® marketplace.',
    cueGlow: 'rgba(197,255,0,0.20)',
    Icon: ArrowDownRight,
  },
];

interface FallingPaperSequenceProps {
  onExploreClick: () => void;
  onStoryClick: () => void;
}

export const FallingPaperSequence: React.FC<FallingPaperSequenceProps> = ({
  onExploreClick,
  onStoryClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(TOTAL_FRAMES).fill(null)
  );
  const targetFrameRef = useRef<number>(0);
  const currentFrameRef = useRef<number>(0);
  const lastDrawnFrameRef = useRef<number>(-1);
  const activeStageRef = useRef<number>(0);

  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [isFirstFrameReady, setIsFirstFrameReady] = useState<boolean>(false);
  const [activeFrameIndex, setActiveFrameIndex] = useState<number>(0);
  const [stageIndex, setStageIndex] = useState<number>(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    setPrefersReducedMotion(
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  const drawFrame = (frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let img = imagesRef.current[frameIndex];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        const lower = frameIndex - offset;
        const upper = frameIndex + offset;
        if (lower >= 0 && imagesRef.current[lower]?.complete && imagesRef.current[lower]!.naturalWidth > 0) {
          img = imagesRef.current[lower];
          break;
        }
        if (upper < TOTAL_FRAMES && imagesRef.current[upper]?.complete && imagesRef.current[upper]!.naturalWidth > 0) {
          img = imagesRef.current[upper];
          break;
        }
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.75);
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;
    if (displayWidth === 0 || displayHeight === 0) return;

    const targetWidth = Math.floor(displayWidth * dpr);
    const targetHeight = Math.floor(displayHeight * dpr);

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    ctx.save();
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = canvas.width / canvas.height;
    let drawW = canvas.width;
    let drawH = canvas.height;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawW = canvas.width;
      drawH = canvas.width / imgRatio;
      offsetY = (canvas.height - drawH) * 0.5;
    } else {
      drawH = canvas.height;
      drawW = canvas.height * imgRatio;
      offsetX = (canvas.width - drawW) * 0.5;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    ctx.restore();
  };

  // Preload 230 frames in progressive stride order
  useEffect(() => {
    let isCancelled = false;
    let loadedCount = 0;

    const orderedIndices: number[] = [0];
    const seen = new Set<number>([0]);
    for (let stride = 16; stride >= 1; stride = Math.floor(stride / 2)) {
      for (let i = 0; i < TOTAL_FRAMES; i += stride) {
        if (!seen.has(i)) {
          seen.add(i);
          orderedIndices.push(i);
        }
      }
      if (stride === 1) break;
    }

    const loadSingleFrame = async (idx: number) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = getFrameSrc(idx);

      await new Promise<void>((resolve) => {
        img.onload = async () => {
          try {
            if (typeof img.decode === 'function') await img.decode();
          } catch {
            // Ignore abort
          }
          resolve();
        };
        img.onerror = () => resolve();
      });

      if (isCancelled) return;
      imagesRef.current[idx] = img;
      loadedCount += 1;

      if (idx === 0) {
        setIsFirstFrameReady(true);
        drawFrame(0);
      }

      if (loadedCount === TOTAL_FRAMES || loadedCount % 8 === 0) {
        setLoadProgress(Math.round((loadedCount / TOTAL_FRAMES) * 100));
      }
    };

    const runPreload = async () => {
      await loadSingleFrame(0);
      const batchSize = window.innerWidth < 768 ? 8 : 12;
      for (let i = 1; i < orderedIndices.length; i += batchSize) {
        if (isCancelled) break;
        const batch = orderedIndices.slice(i, i + batchSize);
        await Promise.all(batch.map((idx) => loadSingleFrame(idx)));
      }
    };

    runPreload();

    return () => {
      isCancelled = true;
    };
  }, []);

  // Unified GSAP ScrollTrigger + shared GSAP ticker (no competing rAF loop!)
  useEffect(() => {
    if (prefersReducedMotion) {
      targetFrameRef.current = 0;
      currentFrameRef.current = 0;
      drawFrame(0);
      return;
    }

    const triggerEl = containerRef.current;
    if (!triggerEl) return;

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = Math.max(0, Math.min(1, self.progress));
        targetFrameRef.current = p * (TOTAL_FRAMES - 1);
        const nextStage = Math.min(
          SCROLL_STAGES.length - 1,
          Math.floor(p * SCROLL_STAGES.length)
        );
        if (nextStage !== activeStageRef.current) {
          activeStageRef.current = nextStage;
          setStageIndex(nextStage);
        }
      },
    });

    const onTick = () => {
      if (document.hidden) return;
      const diff = targetFrameRef.current - currentFrameRef.current;
      if (Math.abs(diff) > 0.04) {
        currentFrameRef.current += diff * 0.24;
      } else {
        currentFrameRef.current = targetFrameRef.current;
      }

      const nextFrame = Math.max(
        0,
        Math.min(TOTAL_FRAMES - 1, Math.round(currentFrameRef.current))
      );

      if (nextFrame !== lastDrawnFrameRef.current) {
        drawFrame(nextFrame);
        lastDrawnFrameRef.current = nextFrame;
        setActiveFrameIndex(nextFrame);
      }
    };

    gsap.ticker.add(onTick);

    const handleResize = () => {
      drawFrame(lastDrawnFrameRef.current >= 0 ? lastDrawnFrameRef.current : 0);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      st.kill();
      gsap.ticker.remove(onTick);
      window.removeEventListener('resize', handleResize);
    };
  }, [prefersReducedMotion]);

  const activeStage = SCROLL_STAGES[stageIndex];
  const StageIcon = activeStage.Icon;
  const progressPct = Math.round(((activeFrameIndex + 1) / TOTAL_FRAMES) * 100);

  return (
    <section
      ref={containerRef}
      id="hero"
      aria-label="USELESS Falling Corporate Papers Hero Sequence"
      className={
        prefersReducedMotion
          ? 'relative h-screen w-full bg-[#050505]'
          : 'relative h-[420vh] w-full bg-[#050505]'
      }
    >
      {/* Pinned full-screen viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050505]">
        {/* HTML5 Sequence Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block h-full w-full bg-[#050505]"
        />

        {/* Per-stage subtle atmospheric light cue */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-500"
          style={{
            background: `radial-gradient(circle at 75% 42%, ${activeStage.cueGlow} 0%, rgba(5,5,5,0.22) 45%, rgba(5,5,5,0.88) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#050505]/80 to-transparent"
        />

        {!isFirstFrameReady && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#050505] px-6">
            <span className="font-mono text-xs uppercase tracking-[0.35em] text-[#C5FF00]">
              Useless Company Private Limited
            </span>
            <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-white">
              STAGING FALLING PAPERS
            </p>
          </div>
        )}

        {/* Split Hero Composition: Left Primary Brand + Right 12-Stage Scrollytelling Caption */}
        <div className="relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pb-8 pt-24 sm:px-8 lg:px-12">
          <div className="my-auto grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            {/* Preserved Left Brand Card */}
            <div className="useless-glass rounded-sm p-5 sm:p-7 lg:col-span-6">
              <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em]">
                <span className="inline-flex items-center gap-1.5 text-[#C5FF00]">
                  <Sparkles className="h-3 w-3" />
                  USELESS®
                </span>
                <span className="text-[#292929]">/</span>
                <span className="text-[#A1A1AA]">
                  Useless Company Private Limited
                </span>
              </div>

              <h1 className="font-display text-3xl font-bold leading-[1.02] tracking-tight text-white sm:text-5xl">
                THINGS YOU DON&apos;T NEED.
                <br />
                <span className="text-[#C5FF00]">THINGS YOU CAN&apos;T RESIST.</span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#A1A1AA]">
                Welcome to the future of absolutely nothing. Discover
                extraordinary products that solve problems you never had.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    void soundSystem.playClick();
                    onExploreClick();
                  }}
                  className="group inline-flex items-center gap-2 bg-[#C5FF00] px-5 py-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#050505] transition-colors hover:bg-white cursor-pointer"
                >
                  EXPLORE NOTHING
                  <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void soundSystem.playClick();
                    onStoryClick();
                  }}
                  className="inline-flex items-center gap-2 border border-[#292929] bg-[#0A0A0A]/90 px-5 py-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
                >
                  DISCOVER OUR STORY
                </button>
              </div>
            </div>

            {/* Right-Side Single Active Stage Scrollytelling Caption (01 / 12) */}
            <div className="lg:col-span-6 lg:pl-6">
              <div
                key={activeStage.code}
                className="useless-glass rounded-sm p-5 transition-all duration-500 sm:p-7"
                data-scroll-stage={stageIndex + 1}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#C5FF00]">
                    <StageIcon className="h-3.5 w-3.5" />
                    {activeStage.code}
                  </span>
                  <span className="font-mono text-[11px] font-bold tabular-nums text-white">
                    {String(stageIndex + 1).padStart(2, '0')} /{' '}
                    <span className="text-[#A1A1AA]">12</span>
                  </span>
                </div>

                {/* Thin 01/12 chapter progress bar */}
                <div className="mt-3 h-[2px] w-full bg-[#292929]">
                  <div
                    className="h-full bg-[#C5FF00] transition-all duration-300"
                    style={{
                      width: `${((stageIndex + 1) / SCROLL_STAGES.length) * 100}%`,
                    }}
                  />
                </div>

                <h2 className="mt-4 font-serif-editorial text-2xl leading-[1.08] tracking-tight text-white sm:text-3xl lg:text-4xl">
                  {activeStage.caption}
                </h2>
                <p className="mt-3 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  {activeStage.sub}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom telemetry bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#292929]/70 pt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]">
            <div className="flex items-center gap-4">
              <span>
                SEQ{' '}
                <strong className="text-white">
                  {String(activeFrameIndex + 1).padStart(3, '0')}
                </strong>{' '}
                / {TOTAL_FRAMES}
              </span>
              <span className="hidden text-[#292929] sm:inline">|</span>
              <span className="hidden sm:inline">
                CACHE{' '}
                <strong className={loadProgress === 100 ? 'text-[#C5FF00]' : 'text-white'}>
                  {loadProgress}%
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2 text-[#C5FF00]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C5FF00]" />
              <span>SCROLL THROUGH 12 CHAPTERS</span>
            </div>

            <div className="hidden items-center gap-2 md:flex">
              <div className="h-[2px] w-24 bg-[#292929]">
                <div
                  className="h-full bg-[#C5FF00]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span>{progressPct}%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FallingPaperSequence;
