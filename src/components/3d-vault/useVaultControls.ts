import { useCallback, useEffect, useRef } from 'react';
import * as THREE from 'three';

interface UseVaultControlsParams {
  containerRef: React.RefObject<HTMLDivElement | null>;
  minScrollX: number;
  maxScrollX: number;
  inspectedId: string | null;
  onWalkInteract: () => void;
  onExitInspect: () => void;
  onPrevInspect: () => void;
  onNextInspect: () => void;
}

export function useVaultControls({
  containerRef,
  minScrollX,
  maxScrollX,
  inspectedId,
  onWalkInteract,
  onExitInspect,
  onPrevInspect,
  onNextInspect,
}: UseVaultControlsParams) {
  const scrollTargetRef = useRef(0);
  const scrollSmoothRef = useRef(0);
  const inspectRotRef = useRef({ yaw: 0, pitch: 0 });
  const isDraggingRef = useRef(false);
  const movedDistRef = useRef(0);

  // Clamp scroll when layout bounds shrink
  useEffect(() => {
    scrollTargetRef.current = THREE.MathUtils.clamp(
      scrollTargetRef.current,
      minScrollX,
      maxScrollX
    );
    scrollSmoothRef.current = THREE.MathUtils.clamp(
      scrollSmoothRef.current,
      minScrollX,
      maxScrollX
    );
  }, [minScrollX, maxScrollX]);

  // Reset inspection tilt when switching items
  useEffect(() => {
    inspectRotRef.current = { yaw: 0, pitch: 0 };
  }, [inspectedId]);

  const nudgeScroll = useCallback(
    (delta: number) => {
      scrollTargetRef.current = THREE.MathUtils.clamp(
        scrollTargetRef.current + delta,
        minScrollX,
        maxScrollX
      );
      onWalkInteract();
    },
    [minScrollX, maxScrollX, onWalkInteract]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === 'Escape' && inspectedId) {
        onExitInspect();
        return;
      }

      if (inspectedId) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          onPrevInspect();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          onNextInspect();
        }
        return;
      }

      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.9 && rect.bottom > 80;
      if (!inView) return;

      if (e.key === 'ArrowLeft') {
        nudgeScroll(-2.2);
      } else if (e.key === 'ArrowRight') {
        nudgeScroll(2.2);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    containerRef,
    inspectedId,
    nudgeScroll,
    onExitInspect,
    onPrevInspect,
    onNextInspect,
  ]);

  // Pointer drag & horizontal wheel walk
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      movedDistRef.current = 0;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDistRef.current = Math.hypot(e.clientX - startX, e.clientY - startY);

      if (inspectedId) {
        inspectRotRef.current.yaw += dx * 0.008;
        inspectRotRef.current.pitch += dy * 0.006;
      } else {
        scrollTargetRef.current = THREE.MathUtils.clamp(
          scrollTargetRef.current - dx * 0.015,
          minScrollX,
          maxScrollX
        );
        if (movedDistRef.current > 6) {
          onWalkInteract();
        }
      }
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (inspectedId) return;
      // Only hijack horizontal gestures or Shift+Wheel so normal page vertical scroll stays 100% smooth
      const horizontalIntent =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horizontalIntent) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      scrollTargetRef.current = THREE.MathUtils.clamp(
        scrollTargetRef.current + delta * 0.01,
        minScrollX,
        maxScrollX
      );
      onWalkInteract();
    };

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    el.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('wheel', onWheel);
    };
  }, [containerRef, inspectedId, maxScrollX, minScrollX, onWalkInteract]);

  return {
    scrollTargetRef,
    scrollSmoothRef,
    inspectRotRef,
    movedDistRef,
    nudgeScroll,
  };
}
