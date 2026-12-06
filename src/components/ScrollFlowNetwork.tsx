import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface FlowStage {
  code: string;
  shortLabel: string;
  caption: string;
  sub: string;
  cueGlow: string;
  Icon: React.ComponentType<{ className?: string }>;
}

interface ScrollFlowNetworkProps {
  stages: FlowStage[];
  activeStageIndex: number;
  progress: number; // 0..1 across hero scroll
  onSelectStage?: (index: number) => void;
}

// 12 organic node coordinates along a serpentine S-flow path inside 480x170 SVG
const NODE_COORDS: { x: number; y: number }[] = [
  { x: 24, y: 42 },
  { x: 64, y: 22 },
  { x: 106, y: 52 },
  { x: 146, y: 88 },
  { x: 188, y: 58 },
  { x: 228, y: 24 },
  { x: 270, y: 48 },
  { x: 310, y: 92 },
  { x: 350, y: 66 },
  { x: 390, y: 28 },
  { x: 430, y: 58 },
  { x: 460, y: 94 },
];

function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = (p0.x + p1.x) * 0.5;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export const ScrollFlowNetwork: React.FC<ScrollFlowNetworkProps> = ({
  stages,
  activeStageIndex,
  progress,
  onSelectStage,
}) => {
  const activePathRef = useRef<SVGPathElement>(null);
  const pulseDotRef = useRef<SVGCircleElement>(null);
  const pulseHaloRef = useRef<SVGCircleElement>(null);
  const [pathLength, setPathLength] = useState(580);

  const pathD = useMemo(() => buildSmoothPath(NODE_COORDS), []);

  useEffect(() => {
    if (activePathRef.current) {
      setPathLength(activePathRef.current.getTotalLength());
    }
  }, [pathD]);

  // Continuous traveling electrical pulse along the active segment
  useEffect(() => {
    const pathEl = activePathRef.current;
    if (!pathEl) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafId = 0;
    const start = performance.now();

    const animatePulse = (now: number) => {
      if (!document.hidden && activePathRef.current) {
        const len = activePathRef.current.getTotalLength();
        const segStart = (activeStageIndex / Math.max(1, stages.length - 1)) * len;
        const nextIdx = Math.min(stages.length - 1, activeStageIndex + 1);
        const segEnd = (nextIdx / Math.max(1, stages.length - 1)) * len;
        const t = reduced ? 0.5 : ((now - start) * 0.0011) % 1;
        const dist =
          segStart === segEnd
            ? len
            : segStart + (segEnd - segStart) * t;
        const pt = activePathRef.current.getPointAtLength(
          Math.max(0, Math.min(len, dist))
        );
        if (pulseDotRef.current) {
          pulseDotRef.current.setAttribute('cx', pt.x.toFixed(1));
          pulseDotRef.current.setAttribute('cy', pt.y.toFixed(1));
        }
        if (pulseHaloRef.current) {
          pulseHaloRef.current.setAttribute('cx', pt.x.toFixed(1));
          pulseHaloRef.current.setAttribute('cy', pt.y.toFixed(1));
        }
      }
      if (!reduced) rafId = requestAnimationFrame(animatePulse);
    };

    rafId = requestAnimationFrame(animatePulse);
    return () => cancelAnimationFrame(rafId);
  }, [activeStageIndex, stages.length]);

  const activeStage = stages[activeStageIndex] || stages[0];
  const StageIcon = activeStage.Icon;
  const clampedP = Math.max(0.03, Math.min(1, progress));
  const dashOffset = pathLength * (1 - clampedP);

  return (
    <div
      data-scroll-stage={activeStageIndex + 1}
      className="relative flex flex-col gap-4"
    >
      {/* Interactive 12-Node Electrical Signal Flow Map */}
      <div
        className="relative overflow-hidden border border-[#C5FF00]/30 bg-[#070707]/82 px-3 py-3 backdrop-blur-xl sm:px-5 sm:py-4"
        style={{
          borderRadius: '28px 18px 34px 20px / 22px 30px 18px 28px',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.08), 0 16px 40px rgba(0,0,0,0.6)',
        }}
      >
        <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-[#A1A1AA]">
          <span className="text-[#C5FF00]">
            SIGNAL FLOW // STAGE 01 → STAGE 12
          </span>
          <span className="tabular-nums text-white">
            NODE {String(activeStageIndex + 1).padStart(2, '0')} / 12
          </span>
        </div>

        <svg
          viewBox="0 0 484 118"
          className="h-24 w-full overflow-visible sm:h-28"
          role="img"
          aria-label={`Scroll stage ${activeStageIndex + 1} of 12 electrical flow map`}
        >
          <defs>
            <filter id="useless-pulse-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Inactive neural conduit */}
          <path
            d={pathD}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Illuminated progressive circuit path */}
          <path
            ref={activePathRef}
            d={pathD}
            fill="none"
            stroke="#C5FF00"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray={pathLength}
            strokeDashoffset={dashOffset}
            filter="url(#useless-pulse-glow)"
          />

          {/* Traveling electrical energy pulse */}
          <circle
            ref={pulseHaloRef}
            cx={NODE_COORDS[0].x}
            cy={NODE_COORDS[0].y}
            r="8"
            fill="rgba(197,255,0,0.28)"
          />
          <circle
            ref={pulseDotRef}
            cx={NODE_COORDS[0].x}
            cy={NODE_COORDS[0].y}
            r="3.8"
            fill="#FFFFFF"
            stroke="#C5FF00"
            strokeWidth="1.8"
            filter="url(#useless-pulse-glow)"
          />

          {/* 12 Progressive Organic Nodes */}
          {NODE_COORDS.map((pt, idx) => {
            const isPast = idx < activeStageIndex;
            const isActive = idx === activeStageIndex;
            return (
              <g
                key={idx}
                onClick={() => onSelectStage?.(idx)}
                className="cursor-pointer"
              >
                {isActive && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="13"
                    fill="rgba(197,255,0,0.18)"
                    stroke="rgba(197,255,0,0.7)"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 7.5 : isPast ? 5.5 : 4.5}
                  fill={isActive ? '#C5FF00' : isPast ? '#1e2806' : '#111111'}
                  stroke={isActive || isPast ? '#C5FF00' : '#3f3f46'}
                  strokeWidth={isActive ? 2 : 1.3}
                />
                <text
                  x={pt.x}
                  y={pt.y + (idx % 2 === 0 ? -13 : 19)}
                  textAnchor="middle"
                  fill={isActive ? '#C5FF00' : isPast ? '#d4d4d8' : '#71717a'}
                  fontSize="8.5"
                  fontWeight={isActive ? '700' : '500'}
                  fontFamily="monospace"
                >
                  {String(idx + 1).padStart(2, '0')}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Active Illuminated Stage Node Output (Curved Organic Glass) */}
      <div
        key={activeStage.code}
        className="relative overflow-hidden border border-[#C5FF00]/45 bg-[#080808]/84 p-5 backdrop-blur-xl transition-all duration-500 sm:p-6"
        style={{
          borderRadius: '34px 20px 38px 22px / 24px 36px 20px 32px',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.12), 0 20px 44px rgba(0,0,0,0.68), 0 0 28px rgba(197,255,0,0.08)',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5FF00]">
            <StageIcon className="h-3.5 w-3.5" />
            {activeStage.code}
          </span>
          <span className="rounded-full border border-[#C5FF00]/50 bg-[#C5FF00]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#C5FF00]">
            ACTIVE PULSE
          </span>
        </div>

        <h2 className="mt-3 font-serif-editorial text-2xl leading-[1.08] tracking-tight text-white sm:text-3xl">
          {activeStage.caption}
        </h2>
        <p className="mt-2.5 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
          {activeStage.sub}
        </p>
      </div>
    </div>
  );
};
