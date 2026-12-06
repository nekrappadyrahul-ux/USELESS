import React, { useEffect, useState } from 'react';

interface PaperPiece {
  id: number;
  leftPct: number;
  delay: number;
  duration: number;
  rotate: number;
  w: number;
  h: number;
  lime: boolean;
}

export const PaperConfetti: React.FC = () => {
  const [pieces, setPieces] = useState<PaperPiece[]>([]);

  useEffect(() => {
    const spawn = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const batch: PaperPiece[] = Array.from({ length: 34 }, (_, i) => ({
        id: Date.now() + i,
        leftPct: Math.random() * 100,
        delay: Math.random() * 0.45,
        duration: 1.8 + Math.random() * 1.4,
        rotate: -45 + Math.random() * 90,
        w: 8 + Math.round(Math.random() * 8),
        h: 11 + Math.round(Math.random() * 10),
        lime: i % 5 === 0,
      }));
      setPieces(batch);
      window.setTimeout(() => setPieces([]), 3600);
    };

    window.addEventListener('useless:paper-confetti', spawn);
    return () => window.removeEventListener('useless:paper-confetti', spawn);
  }, []);

  if (pieces.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      <style>{`
        @keyframes useless-paper-fall {
          0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0.95; }
          100% { transform: translate3d(24px, 108vh, 0) rotate(320deg); opacity: 0; }
        }
      `}</style>
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.leftPct}%`,
            top: 0,
            width: p.w,
            height: p.h,
            background: p.lime ? '#C5FF00' : '#F4F4F5',
            border: '1px solid rgba(5,5,5,0.4)',
            transform: `rotate(${p.rotate}deg)`,
            animation: `useless-paper-fall ${p.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${p.delay}s forwards`,
          }}
        />
      ))}
    </div>
  );
};
