import React, { useEffect, useRef } from 'react';

interface RightScrollArtifactProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

/**
 * Separate neon-lime 3D artifact descending strictly vertically along the right
 * side of the viewport as scroll progresses, with zero horizontal entry and
 * zero extra WebGL context overhead.
 */
export const RightScrollArtifact: React.FC<RightScrollArtifactProps> = ({
  scrollProgressRef,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduced) return;

    let rafId = 0;
    let smoothP = scrollProgressRef.current;

    const update = () => {
      const target = scrollProgressRef.current;
      smoothP += (target - smoothP) * 0.14;

      if (trackRef.current && cubeRef.current && innerRef.current) {
        const vh = window.innerHeight;
        // Descends strictly vertically from upper-right (88px) down to ~62% of viewport height
        const travel = Math.max(120, vh * 0.56 - 90);
        const y = 88 + smoothP * travel;
        const opacity = smoothP < 0.015 ? smoothP / 0.015 : 0.92;

        trackRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        trackRef.current.style.opacity = String(opacity);

        const rotY = smoothP * 540 + 28;
        const rotX = -18 + Math.sin(smoothP * Math.PI * 3) * 24;
        const rotZ = smoothP * 90;
        cubeRef.current.style.transform = `rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg)`;
        innerRef.current.style.transform = `rotateX(${(-rotX * 1.4).toFixed(1)}deg) rotateY(${(-rotY * 0.8).toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [scrollProgressRef]);

  const faceStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    border: '1px solid rgba(197, 255, 0, 0.65)',
    background:
      'linear-gradient(135deg, rgba(197,255,0,0.10) 0%, rgba(5,5,5,0.82) 70%)',
    boxShadow: 'inset 0 0 14px rgba(197, 255, 0, 0.12)',
    backfaceVisibility: 'visible',
  };

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      data-right-3d-artifact="true"
      className="pointer-events-none fixed right-4 top-0 z-20 hidden opacity-0 md:block lg:right-7"
      style={{
        width: 72,
        height: 72,
        perspective: '720px',
        transform: 'translate3d(0, 88px, 0)',
      }}
    >
      {/* Subtle dark blend aura */}
      <div
        className="absolute -inset-4 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(197,255,0,0.14) 0%, rgba(5,5,5,0) 70%)',
        }}
      />

      {/* Outer Neon-Lime 3D Cube */}
      <div
        ref={cubeRef}
        className="relative h-full w-full"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div style={{ ...faceStyle, transform: 'translateZ(26px)' }} />
        <div style={{ ...faceStyle, transform: 'rotateY(180deg) translateZ(26px)' }} />
        <div style={{ ...faceStyle, transform: 'rotateY(90deg) translateZ(26px)' }} />
        <div style={{ ...faceStyle, transform: 'rotateY(-90deg) translateZ(26px)' }} />
        <div style={{ ...faceStyle, transform: 'rotateX(90deg) translateZ(26px)' }} />
        <div style={{ ...faceStyle, transform: 'rotateX(-90deg) translateZ(26px)' }} />

        {/* Inner counter-rotating core prism */}
        <div
          ref={innerRef}
          className="absolute inset-4"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              border: '1px solid #C5FF00',
              background: 'rgba(197,255,0,0.22)',
              transform: 'translateZ(14px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              border: '1px solid #C5FF00',
              background: 'rgba(197,255,0,0.12)',
              transform: 'rotateY(90deg) translateZ(14px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              border: '1px solid #C5FF00',
              background: 'rgba(197,255,0,0.12)',
              transform: 'rotateX(90deg) translateZ(14px)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
