import { useEffect } from 'react';

export type MascotMood =
  | 'idle'
  | 'curious'
  | 'happy'
  | 'excited'
  | 'surprised'
  | 'sleepy'
  | 'wave'
  | 'celebrate';

export interface MascotEvent {
  mood: MascotMood;
  durationMs?: number;
  label?: string;
}

type MascotListener = (ev: MascotEvent) => void;

const listeners = new Set<MascotListener>();

export const mascotBus = {
  emit(mood: MascotMood, opts?: { durationMs?: number; label?: string }) {
    const payload: MascotEvent = {
      mood,
      durationMs: opts?.durationMs,
      label: opts?.label,
    };
    listeners.forEach((fn) => fn(payload));
  },
  subscribe(fn: MascotListener): () => void {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

export function useMascot() {
  return {
    emit: mascotBus.emit,
  };
}

export function useMascotListener(handler: MascotListener) {
  useEffect(() => {
    return mascotBus.subscribe(handler);
  }, [handler]);
}
