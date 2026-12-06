import React, { Component, ReactNode, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { VolumeX, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { MascotMood, mascotBus, useMascotListener } from './mascotBus';

export const MASCOT_CONFIG = {
  MODEL_URL: '/models/mascot.glb',
  RIDE_RAIL: true,
  IDLE_SLEEP_MS: 20000,
  MOBILE_SIZE: 120,
  DESKTOP_SIZE: 186,
} as const;

const USELESS_FACTS = [
  '0% useful. 100% confident.',
  'Fact: Bottled Silence passes strict 0.00 dB customs.',
  'Fact: Square Wheel Pro guarantees 4 corners per revolution.',
  'Fact: Single Lens Glass saves 50% of your binocular budget.',
  'Fact: An empty cart still costs ₹0 in shipping.',
];

interface PersistentMascotProps {
  routeView: string;
}

class MascotErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

const MascotStage: React.FC<PersistentMascotProps> = ({ routeView }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const railBarRef = useRef<HTMLDivElement>(null);

  const isCartOpen = useStore((s) => s.isCartDrawerOpen);
  const isWishlistOpen = useStore((s) => s.isWishlistDrawerOpen);
  const cartTotalCount = useStore((s) =>
    s.cart.reduce((sum, item) => sum + item.quantity, 0)
  );
  const wishlistCount = useStore((s) => s.wishlistIds.length);
  const lastOrderRef = useStore((s) => s.lastOrder?.orderRef ?? null);

  const [modelLoaded, setModelLoaded] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [mood, setMood] = useState<MascotMood>('idle');
  const [clickCombo, setClickCombo] = useState(0);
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

  const moodRef = useRef<MascotMood>('idle');
  const moodUntilRef = useRef(0);
  const clickJumpRef = useRef(0);
  const clickSpinRef = useRef(0);
  const sparkBurstRef = useRef(0);
  const prevCartRef = useRef(cartTotalCount);
  const prevWishRef = useRef(wishlistCount);
  const prevOrderRef = useRef(lastOrderRef);
  const greetedScrollRef = useRef(false);
  const goodbyeFooterRef = useRef(false);
  const bubbleTimerRef = useRef<number | null>(null);

  const showBubble = (text: string, ms = 4200) => {
    if (bubbleMuted) return;
    setBubbleText(text);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubbleText(null);
    }, ms);
  };

  useEffect(() => {
    if (!bubbleText) return;
    bubbleTimerRef.current = window.setTimeout(() => setBubbleText(null), 5000);
    return () => {
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  const triggerMood = (nextMood: MascotMood, durationMs = 2000) => {
    moodRef.current = nextMood;
    moodUntilRef.current = performance.now() + durationMs;
    setMood(nextMood);
    if (nextMood === 'happy' || nextMood === 'celebrate' || nextMood === 'excited') {
      sparkBurstRef.current = 1;
    }
  };

  useMascotListener((ev) => {
    triggerMood(ev.mood, ev.durationMs ?? 2200);
    if (ev.label) showBubble(ev.label, 3800);
  });

  useEffect(() => {
    if (cartTotalCount > prevCartRef.current) {
      triggerMood('wave', 2200);
      clickJumpRef.current = 1;
      showBubble('Added! Utility remains 0.00%.', 3200);
    }
    prevCartRef.current = cartTotalCount;
  }, [cartTotalCount]);

  useEffect(() => {
    if (wishlistCount > prevWishRef.current) {
      triggerMood('happy', 1800);
      sparkBurstRef.current = 1;
    }
    prevWishRef.current = wishlistCount;
  }, [wishlistCount]);

  useEffect(() => {
    if (lastOrderRef && lastOrderRef !== prevOrderRef.current) {
      triggerMood('celebrate', 3400);
      clickSpinRef.current = 1;
      showBubble('Congratulations! Zero utility acquired.', 4500);
    }
    prevOrderRef.current = lastOrderRef;
  }, [lastOrderRef]);

  const hiddenByOverlay =
    isCartOpen || isWishlistOpen || routeView === 'checkout';

  useEffect(() => {
    const host = canvasHostRef.current;
    const wrapper = wrapperRef.current;
    if (!host || !wrapper) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isMobile = window.innerWidth < 640;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const boxSize = isMobile
      ? MASCOT_CONFIG.MOBILE_SIZE
      : MASCOT_CONFIG.DESKTOP_SIZE;

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(boxSize, boxSize);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 0.08, 3.25);

    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(2.5, 3.6, 3.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc5ff00, 2.1);
    rimLight.position.set(-3.2, 1.8, -2.2);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xa3e635, 0.85, 10);
    fillLight.position.set(0, -1.8, 2.2);
    scene.add(fillLight);

    const pivot = new THREE.Group();
    scene.add(pivot);

    // Accent spark particles around mascot
    const sparkCount = 24;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      const a = (i / sparkCount) * Math.PI * 2;
      sparkPos[i * 3] = Math.cos(a) * 0.7;
      sparkPos[i * 3 + 1] = ((i % 5) - 2) * 0.18;
      sparkPos[i * 3 + 2] = Math.sin(a) * 0.7;
      sparkVel[i * 3] = Math.cos(a) * 0.9;
      sparkVel[i * 3 + 1] = 0.6 + (i % 3) * 0.35;
      sparkVel[i * 3 + 2] = Math.sin(a) * 0.9;
    }
    const sparkGeom = new THREE.BufferGeometry();
    sparkGeom.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0xc5ff00,
      size: 0.06,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparks = new THREE.Points(sparkGeom, sparkMat);
    scene.add(sparks);

    let mixer: THREE.AnimationMixer | null = null;
    let gltfRoot: THREE.Object3D | null = null;
    let disposed = false;

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(
      'https://www.gstatic.com/draco/versioned/decoders/1.5.7/'
    );
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    // Defer 78MB mascot GLB fetch slightly so initial landing paint stays instant
    const loadTimer = window.setTimeout(() => {
      if (disposed) return;
      loader.load(
        MASCOT_CONFIG.MODEL_URL,
        (gltf) => {
          if (disposed) return;
          gltfRoot = gltf.scene;

          const box = new THREE.Box3().setFromObject(gltfRoot);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const normScale = 1.48 / maxDim;
          gltfRoot.scale.setScalar(normScale);
          gltfRoot.position.set(
            -center.x * normScale,
            -center.y * normScale,
            -center.z * normScale
          );

          if (gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(gltfRoot);
            const idleClip =
              gltf.animations.find((a) => /idle|breath/i.test(a.name)) ??
              gltf.animations[0];
            mixer.clipAction(idleClip).play();
          }

          pivot.add(gltfRoot);
          setModelLoaded(true);
        },
        undefined,
        () => {
          if (!disposed) setWebglFailed(true);
        }
      );
    }, 650);

    let pointerX = 0;
    let pointerY = 0;
    let smoothLookX = 0;
    let smoothLookY = 0;
    let lastPointerTime = performance.now();
    let lastMouseClientX = 0;
    let lastMouseClientY = 0;
    let scrollY = window.scrollY;
    let prevScrollY = window.scrollY;
    let scrollVel = 0;

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const speed = Math.hypot(
        e.clientX - lastMouseClientX,
        e.clientY - lastMouseClientY
      );
      lastMouseClientX = e.clientX;
      lastMouseClientY = e.clientY;
      lastPointerTime = now;

      pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerY = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;

      if (speed > 110 && moodRef.current === 'idle' && !reducedMotion) {
        triggerMood('excited', 1100);
      } else if (moodRef.current === 'sleepy') {
        triggerMood('surprised', 900);
      }
    };

    const onScroll = () => {
      lastPointerTime = performance.now();
      scrollY = window.scrollY;
      const delta = scrollY - prevScrollY;
      prevScrollY = scrollY;
      scrollVel = THREE.MathUtils.clamp(delta * 0.02, -1, 1);

      if (!greetedScrollRef.current && scrollY > 60) {
        greetedScrollRef.current = true;
        triggerMood('wave', 1500);
      }
      if (Math.abs(delta) > 180 && !reducedMotion) {
        triggerMood('surprised', 900);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const clock = new THREE.Clock();
    let rafId = 0;
    let lastRenderMs = 0;
    let smoothX = window.innerWidth - boxSize - 20;
    let smoothY = window.innerHeight - boxSize - 20;
    let smoothScale = 1;

    const tick = (nowMs: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      const inactiveMs = nowMs - lastPointerTime;
      if (
        inactiveMs > MASCOT_CONFIG.IDLE_SLEEP_MS &&
        moodRef.current === 'idle'
      ) {
        moodRef.current = 'sleepy';
        setMood('sleepy');
      }
      const minFrameGap = moodRef.current === 'sleepy' ? 32 : 15;
      if (nowMs - lastRenderMs < minFrameGap) return;
      lastRenderMs = nowMs;

      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      if (moodUntilRef.current > 0 && nowMs > moodUntilRef.current) {
        moodUntilRef.current = 0;
        if (moodRef.current !== 'sleepy') {
          moodRef.current = 'idle';
          setMood('idle');
        }
      }

      const vh = Math.max(1, window.innerHeight);
      const vw = Math.max(1, window.innerWidth);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - vh
      );
      const docProgress = THREE.MathUtils.clamp(scrollY / maxScroll, 0, 1);

      if (railBarRef.current && MASCOT_CONFIG.RIDE_RAIL) {
        railBarRef.current.style.transform = `scaleY(${Math.max(0.02, docProgress)})`;
      }

      const worldEl = document.getElementById('world');
      const footerEl = document.getElementById('site-footer');
      const worldRect = worldEl?.getBoundingClientRect();
      const footerRect = footerEl?.getBoundingClientRect();
      const inWorld = Boolean(
        worldRect && worldRect.top < vh * 0.55 && worldRect.bottom > vh * 0.35
      );
      const inFooter = Boolean(footerRect && footerRect.top < vh * 0.88);

      if (inFooter && !goodbyeFooterRef.current) {
        goodbyeFooterRef.current = true;
        triggerMood('wave', 1800);
      } else if (!inFooter) {
        goodbyeFooterRef.current = false;
      }

      let targetX = vw - boxSize - 18;
      let targetY = vh - boxSize - 22;
      let targetScale = 1;

      if (!isMobile) {
        if (inWorld) {
          targetX = 18;
          targetY = vh - boxSize - 56;
          targetScale = 0.88;
        } else if (inFooter) {
          targetX = vw - boxSize - 24;
          targetY = vh - boxSize - 28;
          targetScale = 0.94;
        }
      }

      const posAlpha = 1 - Math.exp(-(reducedMotion ? 20 : 10) * dt);
      smoothX += (targetX - smoothX) * posAlpha;
      smoothY += (targetY - smoothY) * posAlpha;
      smoothScale += (targetScale - smoothScale) * posAlpha;

      wrapper.style.width = `${boxSize}px`;
      wrapper.style.height = `${boxSize}px`;
      wrapper.style.transform = `translate3d(${smoothX.toFixed(1)}px, ${smoothY.toFixed(1)}px, 0) scale(${smoothScale.toFixed(3)})`;

      if (mixer) mixer.update(dt);

      const targetLookX = inWorld ? 0.45 : pointerX * 0.48;
      const targetLookY = pointerY * 0.28;
      smoothLookX += (targetLookX - smoothLookX) * 0.08;
      smoothLookY += (targetLookY - smoothLookY) * 0.08;

      scrollVel *= 0.9;
      clickJumpRef.current *= 0.88;
      clickSpinRef.current *= 0.92;
      sparkBurstRef.current *= 0.94;

      const breathe = reducedMotion ? 0 : Math.sin(elapsed * 2.2) * 0.035;
      const bobY = reducedMotion
        ? 0
        : Math.sin(elapsed * 1.9) * 0.04 + clickJumpRef.current * 0.24;

      const moodRoll =
        moodRef.current === 'wave'
          ? Math.sin(elapsed * 8) * 0.14
          : moodRef.current === 'sleepy'
            ? -0.12
            : 0;

      pivot.position.y = bobY;
      pivot.rotation.y =
        smoothLookX +
        clickSpinRef.current * Math.PI * 2 +
        (reducedMotion ? 0 : Math.sin(elapsed * 0.7) * 0.08);
      pivot.rotation.x =
        -smoothLookY * 0.7 +
        scrollVel * 0.24 +
        (moodRef.current === 'sleepy' ? 0.18 : 0);
      pivot.rotation.z = moodRoll - scrollVel * 0.14;

      const squash = 1 + clickJumpRef.current * 0.14;
      pivot.scale.set(
        (1 + breathe * 0.4) / Math.sqrt(squash),
        squash + breathe,
        (1 + breathe * 0.4) / Math.sqrt(squash)
      );

      if (sparkBurstRef.current > 0.03) {
        const posAttr = sparkGeom.getAttribute('position') as THREE.BufferAttribute;
        const burstProg = 1 - sparkBurstRef.current;
        for (let i = 0; i < sparkCount; i++) {
          const a = (i / sparkCount) * Math.PI * 2;
          posAttr.setXYZ(
            i,
            Math.cos(a) * (0.55 + burstProg * 0.75),
            ((i % 5) - 2) * 0.16 + burstProg * sparkVel[i * 3 + 1] * 0.45,
            Math.sin(a) * (0.55 + burstProg * 0.75)
          );
        }
        posAttr.needsUpdate = true;
        sparkMat.opacity = sparkBurstRef.current * 0.9;
      } else {
        sparkMat.opacity = 0;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.clearTimeout(loadTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      dracoLoader.dispose();
      sparkGeom.dispose();
      sparkMat.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const m = (obj as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((mat) => mat.dispose());
        else if (m) m.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleMascotClick = () => {
    const nextCombo = (clickCombo + 1) % 3;
    setClickCombo(nextCombo);
    const fact = USELESS_FACTS[(clickCombo + 1) % USELESS_FACTS.length];
    showBubble(fact, 4200);
    if (nextCombo === 0) {
      triggerMood('wave', 1600);
      mascotBus.emit('wave', { durationMs: 1600 });
    } else if (nextCombo === 1) {
      triggerMood('happy', 1800);
      clickJumpRef.current = 1;
    } else {
      triggerMood('celebrate', 2200);
      clickSpinRef.current = 1;
      sparkBurstRef.current = 1;
    }
  };

  const toggleBubbleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !bubbleMuted;
    setBubbleMuted(next);
    if (next) setBubbleText(null);
    try {
      localStorage.setItem('useless_mascot_muted', next ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  };

  if (webglFailed) return null;

  return (
    <>
      {MASCOT_CONFIG.RIDE_RAIL && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed right-0 top-16 bottom-0 z-30 hidden w-[2px] bg-[#292929]/50 sm:block"
        >
          <div
            ref={railBarRef}
            className="h-full w-full origin-top bg-[#C5FF00]/80"
            style={{ transform: 'scaleY(0.02)' }}
          />
        </div>
      )}

      <div
        ref={wrapperRef}
        className={`pointer-events-none fixed left-0 top-0 z-30 origin-center transition-opacity duration-300 ${
          hiddenByOverlay ? 'opacity-15' : 'opacity-100'
        }`}
      >
        {/* Witty Speech Bubble (first visit + click useless facts) */}
        {bubbleText && !hiddenByOverlay && (
          <div className="useless-glass pointer-events-auto absolute bottom-full right-2 mb-2 w-56 rounded-sm p-2.5 text-[11px] leading-snug text-white shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <p className="font-mono text-[10px] text-[#C5FF00]">
                {bubbleText}
              </p>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={toggleBubbleMute}
                  aria-label="Mute mascot speech"
                  title="Mute mascot lines"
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

        {/* Lightweight brand mark while 3D model streams */}
        {!modelLoaded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <img
              src="/logo-small.webp"
              alt=""
              width={64}
              height={64}
              className="h-14 w-14 animate-pulse object-contain opacity-80"
            />
          </div>
        )}

        <div
          ref={canvasHostRef}
          aria-hidden="true"
          className="pointer-events-none h-full w-full"
        />

        <button
          type="button"
          onClick={handleMascotClick}
          aria-label={`USELESS mascot (${mood}) — click for useless fact`}
          className={`absolute left-1/2 top-1/2 h-[68%] w-[68%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5FF00] ${
            hiddenByOverlay ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'
          }`}
        />
      </div>
    </>
  );
};

export const PersistentMascot: React.FC<PersistentMascotProps> = (props) => (
  <MascotErrorBoundary>
    <MascotStage {...props} />
  </MascotErrorBoundary>
);
