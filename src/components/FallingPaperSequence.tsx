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
import { FlowStage, ScrollFlowNetwork } from './ScrollFlowNetwork';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 230;
const getFrameSrc = (index: number): string => {
  const num = String(index + 1).padStart(3, '0');
  return `/frames/ezgif-frame-${num}.jpg`;
};

const SCROLL_STAGES: FlowStage[] = [
  {
    code: 'STAGE 01 — THE ARRIVAL',
    shortLabel: 'Arrival',
    caption: 'WELCOME TO THE DEPARTMENT OF NOTHING.',
    sub: 'Step inside Useless Company Private Limited, where engineering begins after purpose ends.',
    cueGlow: 'rgba(197,255,0,0.08)',
    Icon: Sparkles,
  },
  {
    code: 'STAGE 02 — THE IDEA',
    shortLabel: 'Idea',
    caption: 'WE INVENT WHAT THE WORLD NEVER ASKED FOR.',
    sub: 'Born from Problem Statement 06 to celebrate unrequested brilliance.',
    cueGlow: 'rgba(255,255,255,0.06)',
    Icon: Zap,
  },
  {
    code: 'STAGE 03 — ELECTRONICS',
    shortLabel: 'Electronics',
    caption: 'TECHNOLOGY WITHOUT A REASON.',
    sub: 'Micro-machined circuitry delivering zero productive output with maximal poise.',
    cueGlow: 'rgba(197,255,0,0.09)',
    Icon: Cpu,
  },
  {
    code: 'STAGE 04 — HOME APPLIANCES',
    shortLabel: 'Appliances',
    caption: 'MAKING EVERYDAY LIFE UNNECESSARILY COMPLICATED.',
    sub: 'Bladeless plate fans and roadside thermal rigs calibrated for domestic confusion.',
    cueGlow: 'rgba(163,230,53,0.08)',
    Icon: Fan,
  },
  {
    code: 'STAGE 05 — FASHION',
    shortLabel: 'Fashion',
    caption: 'DRESSED FOR ABSOLUTELY NO OCCASION.',
    sub: 'Single Lens Glass™ eyewear crafted for asymmetrical confidence.',
    cueGlow: 'rgba(197,255,0,0.1)',
    Icon: Shirt,
  },
  {
    code: 'STAGE 06 — FOOD',
    shortLabel: 'Food',
    caption: 'TASTE THE IMPOSSIBLE. QUESTION EVERYTHING.',
    sub: 'Culinary paradoxes bottled and sealed in obsidian glass.',
    cueGlow: 'rgba(255,255,255,0.07)',
    Icon: Utensils,
  },
  {
    code: 'STAGE 07 — IMPOSSIBLE INVENTIONS',
    shortLabel: 'Inventions',
    caption: 'IF IT MAKES NO SENSE, IT BELONGS HERE.',
    sub: 'Pedal-powered wheelchairs and wheeled crutches redefining lateral gravity.',
    cueGlow: 'rgba(197,255,0,0.09)',
    Icon: Layers,
  },
  {
    code: 'STAGE 08 — ENGINEERING',
    shortLabel: 'Engineering',
    caption: 'WE BROKE THE RULES OF PRACTICALITY.',
    sub: 'Aerospace tolerances applied strictly to 90-degree square wheels.',
    cueGlow: 'rgba(163,230,53,0.08)',
    Icon: Wrench,
  },
  {
    code: 'STAGE 09 — PREMIUM COLLECTION',
    shortLabel: 'Premium',
    caption: 'LUXURY HAS NEVER BEEN THIS UNNECESSARY.',
    sub: 'Museum-grade finishes reserved for objects nobody requested.',
    cueGlow: 'rgba(197,255,0,0.11)',
    Icon: Gem,
  },
  {
    code: 'STAGE 10 — PRODUCT DISCOVERY',
    shortLabel: 'Discovery',
    caption: 'FIND SOMETHING YOU NEVER NEEDED.',
    sub: 'Explore six curated divisions across the Department of Nothing.',
    cueGlow: 'rgba(255,255,255,0.06)',
    Icon: Compass,
  },
  {
    code: 'STAGE 11 — THE EXPERIENCE',
    shortLabel: 'Experience',
    caption: 'EVERY PURCHASE IS A QUESTIONABLE DECISION.',
    sub: 'Inspect artifacts in real photography or enter the interactive 3D View.',
    cueGlow: 'rgba(197,255,0,0.09)',
    Icon: Sparkles,
  },
  {
    code: 'STAGE 12 — THE INVITATION',
    shortLabel: 'Invitation',
    caption: 'EXPLORE NOTHING. OWN EVERYTHING.',
    sub: 'Scroll below to enter the curated USELESS® marketplace.',
    cueGlow: 'rgba(197,255,0,0.12)',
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
  const [scrollProgress, setScrollProgress] = useState<number>(0);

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

    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
    const displayWidth = canvas.clientWidth || window.innerWidth;
    const displayHeight = canvas.clientHeight || window.innerHeight;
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

    // Subtle lift in contrast/brightness so individual falling papers stay crisp across devices
    ctx.filter = 'contrast(1.12) brightness(1.12)';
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

  // Unified GSAP ScrollTrigger + native scroll fallback so mobile, tablet & desktop always sync smoothly
  useEffect(() => {
    const triggerEl = containerRef.current;
    if (!triggerEl) return;

    const applyProgress = (rawP: number) => {
      const p = Math.max(0, Math.min(1, rawP));
      targetFrameRef.current = p * (TOTAL_FRAMES - 1);
      setScrollProgress(p);
      const nextStage = Math.min(
        SCROLL_STAGES.length - 1,
        Math.floor(p * SCROLL_STAGES.length)
      );
      if (nextStage !== activeStageRef.current) {
        activeStageRef.current = nextStage;
        setStageIndex(nextStage);
      }
    };

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => applyProgress(self.progress),
    });

    const onNativeScroll = () => {
      const rect = triggerEl.getBoundingClientRect();
      const maxScroll = Math.max(1, triggerEl.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, -rect.top);
      applyProgress(scrolled / maxScroll);
    };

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
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    const handleResize = () => {
      drawFrame(lastDrawnFrameRef.current >= 0 ? lastDrawnFrameRef.current : 0);
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      st.kill();
      gsap.ticker.remove(onTick);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleSelectStage = (idx: number) => {
    const el = containerRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetTop =
      el.offsetTop + ((idx + 0.35) / SCROLL_STAGES.length) * maxScroll;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const activeStage = SCROLL_STAGES[stageIndex];
  const progressPct = Math.round(((activeFrameIndex + 1) / TOTAL_FRAMES) * 100);

  return (
    <section
      ref={containerRef}
      id="hero"
      aria-label="USELESS Falling Corporate Papers Hero Sequence"
      className="relative h-[380vh] w-full bg-[#050505] sm:h-[420vh]"
    >
      {/* Pinned full-screen viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050505]">
        {/* HTML5 Sequence Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block h-full w-full bg-[#050505]"
        />

        {/* Light vignette keeping individual falling papers clearly visible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-500"
          style={{
            background: `radial-gradient(circle at 68% 42%, ${activeStage.cueGlow} 0%, rgba(5,5,5,0.06) 52%, rgba(5,5,5,0.68) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050505] via-[#050505]/55 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#050505]/70 to-transparent"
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

        {/* Responsive Liquid Amoeba Brand Core + 12-Node Connected Electrical Flow Map */}
        <div className="relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pb-5 pt-20 sm:px-8 sm:pb-8 sm:pt-24 lg:px-12">
          <div className="my-auto grid grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-8">
            {/* Liquid Organic Amoeba Hero Container */}
            <div className="useless-amoeba-glass relative p-7 sm:p-10 lg:col-span-6">
              <div className="mb-2.5 flex flex-wrap items-center gap-2.5 text-[10px] font-medium uppercase tracking-[0.24em] sm:text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-[#C5FF00]">
                  <Sparkles className="h-3 w-3" />
                  USELESS®
                </span>
                <span className="text-[#3f3f46]">/</span>
                <span className="text-[#A1A1AA]">
                  Useless Company Private Limited
                </span>
              </div>

              <h1 className="font-display text-2xl font-bold leading-[1.03] tracking-tight text-white sm:text-4xl lg:text-5xl">
                THINGS YOU DON&apos;T NEED.
                <br />
                <span className="text-[#C5FF00]">THINGS YOU CAN&apos;T RESIST.</span>
              </h1>

              <p className="mt-3 max-w-md text-xs leading-relaxed text-[#A1A1AA] sm:mt-4 sm:text-sm">
                Welcome to the future of absolutely nothing. Discover
                extraordinary products that solve problems you never had.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    void soundSystem.playClick();
                    onExploreClick();
                  }}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#C5FF00] px-5 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-[#050505] transition-colors hover:bg-white sm:px-6 sm:py-3 sm:text-xs cursor-pointer"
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
                  className="inline-flex items-center gap-2 rounded-full border border-[#C5FF00]/40 bg-[#0A0A0A]/80 px-5 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] sm:px-6 sm:py-3 sm:text-xs cursor-pointer"
                >
                  RETURN / STORY
                </button>
              </div>
            </div>

            {/* Right-Side 12-Node Connected Electrical Signal Flow Map */}
            <div className="lg:col-span-6">
              <ScrollFlowNetwork
                stages={SCROLL_STAGES}
                activeStageIndex={stageIndex}
                progress={scrollProgress}
                onSelectStage={handleSelectStage}
              />
            </div>
          </div>

          {/* Bottom telemetry bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#292929]/70 pt-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA] sm:text-[11px]">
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
              <span>SCROLL SIGNAL // 12 NODES</span>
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
