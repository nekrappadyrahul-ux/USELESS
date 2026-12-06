import React, { useEffect, useRef, useState } from 'react';
import { soundSystem } from '../audio/soundSystem';

interface LoadingScreenProps {
  onReady: () => void;
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') await img.decode();
      } catch {
        // Ignore decode warning
      }
      resolve();
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onReady }) => {
  const [displayPct, setDisplayPct] = useState(0);
  const [stageLabel, setStageLabel] = useState('INITIALIZING USELESS®');
  const [exiting, setExiting] = useState(false);

  const targetPctRef = useRef(0);
  const currentPctRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const addProgress = (weight: number, label: string) => {
      if (cancelled) return;
      targetPctRef.current = Math.min(100, targetPctRef.current + weight);
      setStageLabel(label);
    };

    const tasks = [
      document.fonts.ready
        .catch(() => undefined)
        .then(() => addProgress(20, 'CALIBRATING TYPOGRAPHY')),
      preloadImage('/logo-small.webp').then(() =>
        addProgress(20, 'LOADING BRAND MARK')
      ),
      preloadImage('/frames/ezgif-frame-001.jpg').then(() =>
        addProgress(25, 'STAGING FALLING PAPERS')
      ),
      preloadImage('/items-processed/P1-512.webp').then(() =>
        addProgress(20, 'PREPARING FLAGSHIP P1')
      ),
      soundSystem.preloadCritical().then(() =>
        addProgress(15, 'ARMING AUDIO ENGINE')
      ),
    ];

    // Safety cap so slow network never traps visitor
    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) targetPctRef.current = 100;
    }, 3800);

    Promise.all(tasks).then(() => {
      if (!cancelled) {
        targetPctRef.current = 100;
        setStageLabel('DEPARTMENT OF NOTHING READY');
      }
    });

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const diff = targetPctRef.current - currentPctRef.current;
      const step = reducedMotion
        ? diff
        : Math.max(diff * Math.min(1, dt * 11), Math.min(diff, dt * 65));
      currentPctRef.current = Math.min(100, currentPctRef.current + step);

      const rounded = Math.round(currentPctRef.current);
      setDisplayPct(rounded);

      if (targetPctRef.current >= 100 && currentPctRef.current >= 99.6 && !doneRef.current) {
        doneRef.current = true;
        setDisplayPct(100);
        setExiting(true);
        window.setTimeout(() => {
          if (!cancelled) onReady();
        }, reducedMotion ? 80 : 280);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      cancelAnimationFrame(rafId);
    };
  }, [onReady]);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - displayPct / 100);
  const orbitDeg = (displayPct / 100) * 360 - 90;
  const orbitRad = (orbitDeg * Math.PI) / 180;
  const cartX = 76 + Math.cos(orbitRad) * radius;
  const cartY = 76 + Math.sin(orbitRad) * radius;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading USELESS marketplace ${displayPct}%`}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] transition-opacity duration-300 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex h-[152px] w-[152px] items-center justify-center">
        <svg
          width="152"
          height="152"
          viewBox="0 0 152 152"
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="76"
            cy="76"
            r={radius}
            fill="none"
            stroke="#292929"
            strokeWidth="2"
          />
          <circle
            cx="76"
            cy="76"
            r={radius}
            fill="none"
            stroke="#C5FF00"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeOffset}
          />
        </svg>

        {/* Orbiting miniature shopping cart along progress ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#C5FF00] bg-[#050505] shadow-[0_0_16px_rgba(197,255,0,0.45)]"
          style={{
            transform: `translate3d(${cartX}px, ${cartY}px, 0) translate(-50%, -50%)`,
          }}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#C5FF00"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M2 3h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h9.5a1.5 1.5 0 0 0 1.4-1.1L21.5 7H6" />
          </svg>
        </div>

        {/* Center counter */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-bold tabular-nums tracking-tight text-white">
            {String(displayPct).padStart(2, '0')}
            <span className="text-[#C5FF00]">%</span>
          </span>
          <span className="mt-0.5 font-display text-[10px] font-bold tracking-[0.26em] text-[#A1A1AA]">
            USELESS<sup className="text-[#C5FF00]">®</sup>
          </span>
        </div>
      </div>

      <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.24em] text-[#A1A1AA]">
        {stageLabel}
      </p>
    </div>
  );
};
