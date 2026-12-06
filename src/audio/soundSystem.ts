// Web Audio API Sound System for USELESS®
// Exclusively uses the 3 supplied audio assets in /public/audio/

export const BG_VOLUME = 0.25;
export const BG2_VOLUME = 0.22;
export const CLICK_VOLUME = 0.26;
export const FADE_IN = 1.2;
export const CROSSFADE = 1.2;
export const CLICK_PITCH_JITTER = 0.025;
export const CLICK_SCOPE: 'intro' | 'global' = 'global';
export const SHOW_SOUND_TOGGLE = true;

const STORAGE_KEY = 'useless_sound_muted';
const TRACK_URLS = {
  bg1: '/audio/BG%20EFFECT.mp3',
  bg2: '/audio/BG%20EFFECT%202.mp3',
  click: '/audio/click.mp3',
} as const;

type TrackKey = keyof typeof TRACK_URLS;

export interface SoundState {
  unlocked: boolean;
  muted: boolean;
  scene: 'intro' | 'main';
  ready: boolean;
}

type Listener = (state: SoundState) => void;

class UselessSoundSystem {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private buffers: Partial<Record<TrackKey, AudioBuffer>> = {};
  private loading: Partial<Record<TrackKey, Promise<AudioBuffer | null>>> = {};

  private bg1Source: AudioBufferSourceNode | null = null;
  private bg1Gain: GainNode | null = null;
  private bg2Source: AudioBufferSourceNode | null = null;
  private bg2Gain: GainNode | null = null;
  private activeClickSource: AudioBufferSourceNode | null = null;
  private lastClickMs = 0;

  private listeners = new Set<Listener>();
  private state: SoundState = {
    unlocked: false,
    muted: this.readSavedMute(),
    scene: 'intro',
    ready: false,
  };
  private visibilityAttached = false;

  private readSavedMute(): boolean {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  private saveMute(muted: boolean) {
    try {
      window.localStorage.setItem(STORAGE_KEY, muted ? 'true' : 'false');
    } catch {
      // Ignore storage errors
    }
  }

  private emit() {
    const snapshot = { ...this.state };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public getState(): SoundState {
    return { ...this.state };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      try {
        this.ctx = new Ctx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(
          this.state.muted ? 0 : 1,
          this.ctx.currentTime
        );
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }

    if (!this.visibilityAttached) {
      this.visibilityAttached = true;
      document.addEventListener('visibilitychange', this.handleVisibility);
    }

    return this.ctx;
  }

  private handleVisibility = () => {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    if (document.hidden) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.35);
    } else if (!this.state.muted) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(1, now + 0.45);
    }
  };

  private async loadBuffer(key: TrackKey): Promise<AudioBuffer | null> {
    if (this.buffers[key]) return this.buffers[key] ?? null;
    if (this.loading[key]) return this.loading[key] ?? null;

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = (async () => {
      try {
        const res = await fetch(TRACK_URLS[key]);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr.slice(0));
        this.buffers[key] = decoded;
        return decoded;
      } catch {
        return null;
      } finally {
        delete this.loading[key];
      }
    })();

    this.loading[key] = promise;
    return promise;
  }

  public preloadAll() {
    void this.loadBuffer('click');
    void this.loadBuffer('bg1');
    void this.loadBuffer('bg2');
  }

  public async preloadCritical(): Promise<void> {
    try {
      await Promise.all([
        fetch(TRACK_URLS.bg1).catch(() => null),
        fetch(TRACK_URLS.click).catch(() => null),
      ]);
    } catch {
      // Non-blocking fallback
    }
  }

  public async unlockAndStart(scene: 'intro' | 'main' = this.state.scene) {
    this.state.scene = scene;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Autoplay still blocked until next user gesture
      }
    }

    if (ctx.state === 'running' && !this.state.unlocked) {
      this.state.unlocked = true;
      this.emit();
    }

    if (scene === 'intro') {
      await this.ensureBg1Playing();
      void this.loadBuffer('bg2');
      void this.loadBuffer('click');
    } else {
      await this.ensureBg2Playing();
    }
  }

  private async ensureBg1Playing() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (this.bg1Source) return;

    const buffer = await this.loadBuffer('bg1');
    if (!buffer || this.bg1Source || this.state.scene !== 'intro') return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(BG_VOLUME, now + FADE_IN);

    source.connect(gain);
    gain.connect(this.masterGain);
    try {
      source.start(now);
      this.bg1Source = source;
      this.bg1Gain = gain;
      this.state.ready = true;
      this.emit();
    } catch {
      // Ignored if context is still suspended
    }
  }

  private async ensureBg2Playing(fadeSeconds = FADE_IN) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (this.bg2Source) return;

    const buffer = await this.loadBuffer('bg2');
    if (!buffer || this.bg2Source || this.state.scene !== 'main') return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    // Equal-power curve ramp using setValueCurveAtTime when safe
    const steps = 24;
    const curve = new Float32Array(steps);
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      curve[i] = Math.sin(t * Math.PI * 0.5) * BG2_VOLUME;
    }
    try {
      gain.gain.setValueCurveAtTime(curve, now, fadeSeconds);
    } catch {
      gain.gain.linearRampToValueAtTime(BG2_VOLUME, now + fadeSeconds);
    }

    source.connect(gain);
    gain.connect(this.masterGain);
    try {
      source.start(now);
      this.bg2Source = source;
      this.bg2Gain = gain;
      this.state.ready = true;
      this.emit();
    } catch {
      // Ignored if suspended
    }
  }

  public async transitionToMain() {
    this.state.scene = 'main';
    this.emit();

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
        if ((ctx.state as AudioContextState) === 'running') {
          this.state.unlocked = true;
          this.emit();
        }
      } catch {
        // Ignored
      }
    }

    // Equal-power fade out BG 1
    if (this.bg1Gain && this.bg1Source) {
      const now = ctx.currentTime;
      const startVol = this.bg1Gain.gain.value || BG_VOLUME;
      const steps = 24;
      const curve = new Float32Array(steps);
      for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);
        curve[i] = Math.cos(t * Math.PI * 0.5) * startVol;
      }
      try {
        this.bg1Gain.gain.cancelScheduledValues(now);
        this.bg1Gain.gain.setValueCurveAtTime(curve, now, CROSSFADE);
      } catch {
        this.bg1Gain.gain.linearRampToValueAtTime(0, now + CROSSFADE);
      }
      const oldSrc = this.bg1Source;
      const oldGain = this.bg1Gain;
      this.bg1Source = null;
      this.bg1Gain = null;
      window.setTimeout(() => {
        try {
          oldSrc.stop();
          oldSrc.disconnect();
          oldGain.disconnect();
        } catch {
          // Already stopped
        }
      }, CROSSFADE * 1000 + 120);
    }

    await this.ensureBg2Playing(CROSSFADE);
  }

  public async transitionToIntro() {
    this.state.scene = 'intro';
    this.emit();
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.bg2Gain && this.bg2Source) {
      const now = ctx.currentTime;
      this.bg2Gain.gain.cancelScheduledValues(now);
      this.bg2Gain.gain.setValueAtTime(this.bg2Gain.gain.value, now);
      this.bg2Gain.gain.linearRampToValueAtTime(0, now + 0.6);
      const oldSrc = this.bg2Source;
      const oldGain = this.bg2Gain;
      this.bg2Source = null;
      this.bg2Gain = null;
      window.setTimeout(() => {
        try {
          oldSrc.stop();
          oldSrc.disconnect();
          oldGain.disconnect();
        } catch {
          // Ignore
        }
      }, 700);
    }

    await this.ensureBg1Playing();
  }

  public async playClick(forceGlobal = false) {
    if (CLICK_SCOPE === 'intro' && this.state.scene !== 'intro' && !forceGlobal) {
      return;
    }
    if (this.state.muted) return;

    const nowMs = performance.now();
    if (nowMs - this.lastClickMs < 80) return;
    this.lastClickMs = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
        if ((ctx.state as AudioContextState) === 'running' && !this.state.unlocked) {
          this.state.unlocked = true;
          this.emit();
        }
      } catch {
        return;
      }
    }

    const buffer = await this.loadBuffer('click');
    if (!buffer) return;

    // Prevent overlapping click audio
    if (this.activeClickSource) {
      try {
        this.activeClickSource.stop();
        this.activeClickSource.disconnect();
      } catch {
        // Already stopped
      }
      this.activeClickSource = null;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const jitter = 1 + (Math.random() * 2 - 1) * CLICK_PITCH_JITTER;
    source.playbackRate.setValueAtTime(jitter, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(CLICK_VOLUME, ctx.currentTime);

    source.connect(gain);
    gain.connect(this.masterGain);
    this.activeClickSource = source;
    source.onended = () => {
      if (this.activeClickSource === source) {
        this.activeClickSource = null;
      }
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Ignore
      }
    };
    try {
      source.start();
    } catch {
      // Ignore
    }
  }

  public dispose() {
    document.removeEventListener('visibilitychange', this.handleVisibility);
    this.visibilityAttached = false;
    [this.bg1Source, this.bg2Source, this.activeClickSource].forEach((src) => {
      if (src) {
        try {
          src.stop();
          src.disconnect();
        } catch {}
      }
    });
    this.bg1Source = null;
    this.bg2Source = null;
    this.activeClickSource = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  public setMuted(muted: boolean) {
    this.state.muted = muted;
    this.saveMute(muted);
    this.emit();

    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : 1, now + 0.3);
      if (!muted) {
        void this.unlockAndStart(this.state.scene);
      }
    }
  }

  public toggleMuted() {
    this.setMuted(!this.state.muted);
  }
}

export const soundSystem = new UselessSoundSystem();
