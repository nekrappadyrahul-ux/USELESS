import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ArrowDownRight, Volume2 } from 'lucide-react';
import { DEPARTMENTS } from '../data/departments';
import { PRODUCTS } from '../data/products';
import { DotMatrixBackground } from '../shaders/dot-matrix/DotMatrixBackground';
import '../shaders/threeui.css';
import { soundSystem } from '../audio/soundSystem';
import { OpeningCartWord } from './OpeningCartWord';

export const CTA_LABEL = 'ADD NOTHING TO CART ↘';

type IntroForm = 0 | 1 | 2;

const FORM_LABELS: { id: IntroForm; label: string; code: string }[] = [
  { id: 0, label: 'FORM 01 — SHOPPING TROLLEY', code: 'OBJ-USL-TROLLEY-01' },
  { id: 1, label: 'FORM 02 — HAND BASKET', code: 'OBJ-USL-BASKET-02' },
  { id: 2, label: 'FORM 03 — SHOPPING BAG', code: 'OBJ-USL-CARRY-03' },
];

interface IntroGateProps {
  onComplete: () => void;
}

/**
 * Generates three synchronized procedural point clouds (Trolley, Hand Basket, Shopping Bag)
 * plus an initial scattered noise cloud for a single-draw-call THREE.Points ShaderMaterial.
 */
function buildIntroGeometries(count: number) {
  const posTrolley = new Float32Array(count * 3);
  const posBasket = new Float32Array(count * 3);
  const posBag = new Float32Array(count * 3);
  const posScatter = new Float32Array(count * 3);
  const roleAttr = new Float32Array(count); // 0 = blue basket, 1 = red wheels/handle/rim
  const seedAttr = new Float32Array(count);

  const rand = (min: number, max: number) => min + Math.random() * (max - min);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    seedAttr[i] = Math.random();

    // Random ambient noise shell
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const radius = rand(2.6, 5.2);
    posScatter[i3] = radius * Math.sin(phi) * Math.cos(theta);
    posScatter[i3 + 1] = radius * Math.cos(phi);
    posScatter[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    // ---------------------------------------------------------
    // FORM 0: SHOPPING TROLLEY (Wire basket, front/back/side grids,
    // base, upper rim, handle, chassis, supporting rails, 4 wheels)
    // ---------------------------------------------------------
    const p = i / count;
    let tx = 0;
    let ty = 0;
    let tz = 0;
    let role = 0; // blue default

    if (p < 0.24) {
      // Side wire grids (left & right)
      const side = i % 2 === 0 ? -1 : 1;
      const u = Math.random();
      const v = Math.random();
      const taperX = 0.56 + v * 0.14;
      // snap gently toward wire grid lines for crisp basket lattice
      const snapZ = Math.round(u * 14) / 14;
      const snapY = Math.round(v * 8) / 8;
      const useH = Math.random() > 0.5;
      tz = -0.82 + (useH ? u : snapZ) * 1.56;
      ty = -0.15 + (useH ? snapY : v) * 0.92;
      tx = side * taperX + rand(-0.014, 0.014);
      role = v > 0.94 ? 1 : 0;
    } else if (p < 0.44) {
      // Front & back grid + slanted front gate
      const isFront = i % 2 === 0;
      const u = Math.random();
      const v = Math.random();
      const snapU = Math.round(u * 10) / 10;
      const snapV = Math.round(v * 8) / 8;
      const useH = Math.random() > 0.5;
      const uu = useH ? u : snapU;
      const vv = useH ? snapV : v;
      const halfW = 0.56 + vv * 0.14;
      tx = -halfW + uu * halfW * 2;
      ty = -0.15 + vv * 0.92;
      tz = isFront ? 0.74 + vv * 0.12 : -0.82 - vv * 0.06;
      role = vv > 0.94 ? 1 : 0;
    } else if (p < 0.56) {
      // Basket base wire floor
      const u = Math.random();
      const v = Math.random();
      const snapU = Math.round(u * 10) / 10;
      const snapV = Math.round(v * 14) / 14;
      const useX = Math.random() > 0.5;
      tx = -0.56 + (useX ? u : snapU) * 1.12;
      tz = -0.82 + (useX ? snapV : v) * 1.56;
      ty = -0.15 + rand(-0.015, 0.015);
      role = 0;
    } else if (p < 0.65) {
      // Upper rim perimeter
      const seg = i % 4;
      const t = Math.random();
      if (seg === 0) {
        tx = -0.7 + t * 1.4;
        tz = 0.86;
      } else if (seg === 1) {
        tx = -0.7 + t * 1.4;
        tz = -0.88;
      } else if (seg === 2) {
        tx = -0.7;
        tz = -0.88 + t * 1.74;
      } else {
        tx = 0.7;
        tz = -0.88 + t * 1.74;
      }
      ty = 0.78 + rand(-0.02, 0.02);
      role = 1;
    } else if (p < 0.75) {
      // Push handle + angled stem arms
      const sub = (p - 0.65) / 0.1;
      if (sub < 0.55) {
        // Horizontal ergonomic bar
        tx = rand(-0.74, 0.74);
        ty = 0.98 + rand(-0.025, 0.025);
        tz = -1.16 + rand(-0.025, 0.025);
      } else {
        // Left & right support horns
        const side = i % 2 === 0 ? -1 : 1;
        const t = Math.random();
        tx = side * (0.7 + t * 0.04) + rand(-0.015, 0.015);
        ty = 0.78 + t * 0.2;
        tz = -0.88 - t * 0.28;
      }
      role = 1;
    } else if (p < 0.86) {
      // Lower chassis + diagonal supporting rails
      const sub = (p - 0.75) / 0.11;
      if (sub < 0.55) {
        // Rectangular lower chassis frame
        const seg = i % 4;
        const t = Math.random();
        if (seg === 0) {
          tx = -0.58 + t * 1.16;
          tz = 0.72;
        } else if (seg === 1) {
          tx = -0.58 + t * 1.16;
          tz = -0.82;
        } else if (seg === 2) {
          tx = -0.58;
          tz = -0.82 + t * 1.54;
        } else {
          tx = 0.58;
          tz = -0.82 + t * 1.54;
        }
        ty = -0.68 + rand(-0.02, 0.02);
      } else {
        // Rear diagonal & vertical support struts
        const side = i % 2 === 0 ? -1 : 1;
        const t = Math.random();
        tx = side * 0.58 + rand(-0.015, 0.015);
        ty = -0.68 + t * 0.54;
        tz = -0.82 + t * 0.18;
      }
      role = sub > 0.75 ? 1 : 0;
    } else {
      // 4 Caster Wheels (2 front, 2 rear)
      const wheelIdx = i % 4;
      const wx = wheelIdx % 2 === 0 ? -0.56 : 0.56;
      const wz = wheelIdx < 2 ? 0.66 : -0.76;
      const a = Math.random() * Math.PI * 2;
      const rWheel = rand(0.11, 0.17);
      const thick = rand(-0.04, 0.04);
      tx = wx + thick;
      ty = -0.88 + Math.sin(a) * rWheel;
      tz = wz + Math.cos(a) * rWheel;
      role = 1;
    }

    posTrolley[i3] = tx;
    posTrolley[i3 + 1] = ty;
    posTrolley[i3 + 2] = tz;
    roleAttr[i] = role;

    // ---------------------------------------------------------
    // FORM 1: HAND BASKET (Open tapered basket + twin handles)
    // ---------------------------------------------------------
    let bx = 0;
    let by = 0;
    let bz = 0;
    if (p < 0.72) {
      const face = i % 5;
      const u = Math.random();
      const v = Math.random();
      if (face === 4) {
        bx = -0.65 + u * 1.3;
        bz = -0.45 + v * 0.9;
        by = -0.42 + rand(-0.015, 0.015);
      } else {
        const taper = 0.65 + v * 0.22;
        const taperZ = 0.45 + v * 0.16;
        by = -0.42 + v * 0.75;
        if (face === 0 || face === 1) {
          bx = -taper + u * taper * 2;
          bz = face === 0 ? taperZ : -taperZ;
        } else {
          bz = -taperZ + u * taperZ * 2;
          bx = face === 2 ? taper : -taper;
        }
      }
    } else if (p < 0.84) {
      // Thick top rim
      const seg = i % 4;
      const t = Math.random();
      bx = seg < 2 ? -0.87 + t * 1.74 : seg === 2 ? -0.87 : 0.87;
      bz = seg >= 2 ? -0.61 + t * 1.22 : seg === 0 ? 0.61 : -0.61;
      by = 0.34 + rand(-0.02, 0.02);
    } else {
      // Twin arched handles
      const side = i % 2 === 0 ? -1 : 1;
      const a = Math.random() * Math.PI;
      bx = Math.cos(a) * 0.56;
      by = 0.34 + Math.sin(a) * 0.52;
      bz = side * 0.36 + rand(-0.02, 0.02);
    }
    posBasket[i3] = bx;
    posBasket[i3 + 1] = by;
    posBasket[i3 + 2] = bz;

    // ---------------------------------------------------------
    // FORM 2: SHOPPING BAG (Tall structured luxury tote + loops)
    // ---------------------------------------------------------
    let gx = 0;
    let gy = 0;
    let gz = 0;
    if (p < 0.78) {
      const face = i % 5;
      const u = Math.random();
      const v = Math.random();
      if (face === 4) {
        gx = -0.58 + u * 1.16;
        gz = -0.34 + v * 0.68;
        gy = -0.78;
      } else {
        gy = -0.78 + v * 1.32;
        if (face === 0 || face === 1) {
          gx = -0.58 + u * 1.16;
          gz = face === 0 ? 0.34 : -0.34;
        } else {
          gz = -0.34 + u * 0.68;
          gx = face === 2 ? 0.58 : -0.58;
        }
      }
    } else {
      const side = i % 2 === 0 ? -1 : 1;
      const a = Math.random() * Math.PI;
      gx = Math.cos(a) * 0.28;
      gy = 0.54 + Math.sin(a) * 0.38;
      gz = side * 0.34 + rand(-0.015, 0.015);
    }
    posBag[i3] = gx;
    posBag[i3 + 1] = gy;
    posBag[i3 + 2] = gz;
  }

  return { posTrolley, posBasket, posBag, posScatter, roleAttr, seedAttr };
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aPosTrolley;
  attribute vec3 aPosBasket;
  attribute vec3 aPosBag;
  attribute vec3 aPosScatter;
  attribute float aRole;
  attribute float aSeed;

  uniform float uTime;
  uniform float uAssemble;
  uniform float uMorph1;
  uniform float uMorph2;
  uniform float uBurst;
  uniform float uPixelRatio;
  uniform vec2 uMouse;

  varying float vRole;
  varying float vTwinkle;
  varying float vBurst;

  void main() {
    // Staggered morph across particle seeds
    float m1 = clamp((uMorph1 * 1.35) - aSeed * 0.35, 0.0, 1.0);
    float m2 = clamp((uMorph2 * 1.35) - aSeed * 0.35, 0.0, 1.0);

    vec3 shapePos = mix(aPosTrolley, aPosBasket, m1);
    shapePos = mix(shapePos, aPosBag, m2);

    // Smooth assembly from noise cloud
    float easeA = 1.0 - pow(1.0 - clamp(uAssemble, 0.0, 1.0), 3.0);
    vec3 pos = mix(aPosScatter, shapePos, easeA);

    // Subtle breathing & floating
    pos.y += sin(uTime * 1.3 + aSeed * 6.2831) * 0.025 * easeA;
    pos.x += cos(uTime * 0.9 + aSeed * 5.1) * 0.012 * easeA;

    // Cursor repulsion in projected view space
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vec2 ndc = mvPos.xy / max(0.5, -mvPos.z);
    vec2 diff = ndc - uMouse * 0.72;
    float dist = length(diff);
    if (dist < 0.34) {
      float push = (1.0 - dist / 0.34) * 0.22;
      pos.xy += normalize(diff + vec2(0.0001)) * push;
    }

    // 1.6s Exit transition: swirl and accelerate toward camera
    if (uBurst > 0.001) {
      float angle = uBurst * (2.6 + aSeed * 3.0);
      float c = cos(angle);
      float s = sin(angle);
      pos.xz = mat2(c, -s, s, c) * pos.xz;
      pos.z += uBurst * (4.5 + aSeed * 5.5);
      pos.xy *= 1.0 + uBurst * (1.2 + aSeed * 1.6);
    }

    vec4 finalMv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * finalMv;

    float size = mix(14.0, 22.0, aRole) * (1.0 + 0.25 * sin(uTime * 2.5 + aSeed * 12.0));
    gl_PointSize = clamp((size * uPixelRatio) / max(0.8, -finalMv.z), 1.5, 18.0);

    vRole = aRole;
    vTwinkle = 0.65 + 0.35 * sin(uTime * 3.2 + aSeed * 25.0);
    vBurst = uBurst;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uBurst;
  varying float vRole;
  varying float vTwinkle;
  varying float vBurst;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float alpha = smoothstep(0.5, 0.05, d) * vTwinkle;

    // Cool white across basket (0), acid lime (#C5FF00) across wheels, handle & rim (1)
    vec3 coolWhiteCol = vec3(0.92, 0.96, 0.94);
    vec3 rimLimeCol = vec3(0.773, 1.0, 0.0);
    vec3 baseCol = mix(coolWhiteCol, rimLimeCol, vRole);

    // Transition burst shifts particles -> acid lime (#C5FF00) -> pure white
    vec3 limeCol = vec3(0.773, 1.0, 0.0);
    vec3 whiteCol = vec3(1.0, 1.0, 1.0);
    vec3 col = mix(baseCol, limeCol, smoothstep(0.05, 0.55, uBurst));
    col = mix(col, whiteCol, smoothstep(0.55, 0.95, uBurst));

    gl_FragColor = vec4(col, alpha * 0.92);
  }
`;

const AnimatedSplitHeading: React.FC<{
  text: string;
  className?: string;
  baseDelay?: number;
}> = ({ text, className = '', baseDelay = 0.15 }) => {
  return (
    <span className={className} aria-label={text}>
      {text.split('').map((ch, idx) => (
        <span
          key={`${ch}-${idx}`}
          data-intro-letter
          style={{
            display: ch === ' ' ? 'inline' : 'inline-block',
            transitionDelay: `${baseDelay + idx * 0.018}s`,
          }}
          className="will-change-transform"
        >
          {ch}
        </span>
      ))}
    </span>
  );
};

export const IntroGate: React.FC<IntroGateProps> = ({ onComplete }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);

  const [activeForm, setActiveForm] = useState<IntroForm>(0);
  const [statusText, setStatusText] = useState('ASSEMBLING GEOMETRY');
  const [coords, setCoords] = useState({ x: '0.00', y: '0.00' });
  const [revealed, setRevealed] = useState(false);
  const [statCounts, setStatCounts] = useState({ depts: 0, skus: 0 });
  const [isExiting, setIsExiting] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [stage3Ready, setStage3Ready] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [ctaAdded, setCtaAdded] = useState(false);
  const [soundState, setSoundState] = useState(() => soundSystem.getState());

  useEffect(() => {
    return soundSystem.subscribe(setSoundState);
  }, []);

  const isTouch = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches,
    []
  );

  const particleCount = useMemo(() => {
    if (typeof window === 'undefined') return 45000;
    const isSmall = window.innerWidth < 768;
    const lowCores =
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4;
    return isSmall || isTouch ? 15000 : lowCores ? 28000 : 45000;
  }, [isTouch]);

  const uniformsRef = useRef<{
    uTime: { value: number };
    uAssemble: { value: number };
    uMorph1: { value: number };
    uMorph2: { value: number };
    uBurst: { value: number };
    uPixelRatio: { value: number };
    uMouse: { value: THREE.Vector2 };
  } | null>(null);

  // Trigger letter-by-letter & counter animations on mount
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 60);
    const statObj = { d: 0, s: 0 };
    const tween = gsap.to(statObj, {
      d: DEPARTMENTS.length,
      s: PRODUCTS.length,
      duration: 1.5,
      ease: 'power3.out',
      onUpdate: () => {
        setStatCounts({
          depts: Math.round(statObj.d),
          skus: Math.round(statObj.s),
        });
      },
    });
    return () => {
      clearTimeout(t);
      tween.kill();
    };
  }, []);

  // Three.js procedural particle system
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0.2, 4.1);

    const { posTrolley, posBasket, posBag, posScatter, roleAttr, seedAttr } =
      buildIntroGeometries(particleCount);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(posTrolley, 3));
    geometry.setAttribute('aPosTrolley', new THREE.BufferAttribute(posTrolley, 3));
    geometry.setAttribute('aPosBasket', new THREE.BufferAttribute(posBasket, 3));
    geometry.setAttribute('aPosBag', new THREE.BufferAttribute(posBag, 3));
    geometry.setAttribute('aPosScatter', new THREE.BufferAttribute(posScatter, 3));
    geometry.setAttribute('aRole', new THREE.BufferAttribute(roleAttr, 1));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seedAttr, 1));

    const uniforms = {
      uTime: { value: 0 },
      uAssemble: { value: 0.25 },
      uMorph1: { value: 0 },
      uMorph2: { value: 0 },
      uBurst: { value: 0 },
      uPixelRatio: { value: dpr },
      uMouse: { value: new THREE.Vector2(99, 99) },
    };
    uniformsRef.current = uniforms;

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // 1.5s assembly animation
    const assembleTween = gsap.to(uniforms.uAssemble, {
      value: 1,
      duration: 1.5,
      ease: 'power3.out',
      onComplete: () => setStatusText('READY // AWAITING IMPULSE'),
    });

    const mouseTarget = { x: 0, y: 0 };
    const mouseCurrent = { x: 0, y: 0 };

    const onPointerMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseTarget.x = nx;
      mouseTarget.y = ny;
      uniforms.uMouse.value.set(nx, ny);
      setCoords({ x: nx.toFixed(2), y: ny.toFixed(2) });
    };

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth;
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    if (!isTouch) {
      window.addEventListener('mousemove', onPointerMove, { passive: true });
    }
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      const elapsed = clock.getElapsedTime();
      uniforms.uTime.value = elapsed;

      if (isTouch) {
        points.rotation.y = elapsed * 0.35;
        points.rotation.x = Math.sin(elapsed * 0.5) * 0.1;
      } else {
        mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.06;
        mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.06;
        points.rotation.y = elapsed * 0.14 + mouseCurrent.x * 0.48;
        points.rotation.x = -mouseCurrent.y * 0.24 + 0.14;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      assembleTween.kill();
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      uniformsRef.current = null;
    };
  }, [particleCount, isTouch]);

  // Form morphing (0 -> Trolley, 1 -> Basket, 2 -> Bag)
  const handleSelectForm = (form: IntroForm) => {
    void soundSystem.unlockAndStart('intro');
    void soundSystem.playClick();
    setActiveForm(form);
    const u = uniformsRef.current;
    if (!u) return;
    gsap.to(u.uMorph1, {
      value: form === 1 ? 1 : 0,
      duration: 0.9,
      ease: 'power3.out',
    });
    gsap.to(u.uMorph2, {
      value: form === 2 ? 1 : 0,
      duration: 0.9,
      ease: 'power3.out',
    });
  };

  // 1.6s Cinematic GSAP exit transition (with hard completion safety timer)
  const triggerEnter = (instant = false) => {
    if (isExiting) return;
    setIsExiting(true);
    sessionStorage.setItem('useless_intro_seen', '1');
    void soundSystem.playClick();
    void soundSystem.transitionToMain();

    if (instant || !uniformsRef.current || webglFailed) {
      onComplete();
      return;
    }

    setStatusText('INITIATING MARKETPLACE TRANSFER');
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onComplete();
    };
    const safetyTimer = window.setTimeout(finish, 1750);

    const tl = gsap.timeline({
      onComplete: () => {
        window.clearTimeout(safetyTimer);
        finish();
      },
    });

    // 1. Fade out UI controls & typography
    if (uiRef.current) {
      tl.to(
        uiRef.current,
        { opacity: 0, y: -12, duration: 0.35, ease: 'power3.out' },
        0
      );
    }

    // 2-4. Accelerate particles toward camera, swirl, shift blue/red -> acid lime -> white
    tl.to(
      uniformsRef.current.uBurst,
      { value: 1, duration: 1.15, ease: 'expo.inOut' },
      0.1
    );

    // 5. Short cinematic flash
    if (flashRef.current) {
      tl.to(
        flashRef.current,
        { opacity: 0.85, duration: 0.25, ease: 'power2.in' },
        1.05
      );
      tl.to(
        flashRef.current,
        { opacity: 0, duration: 0.3, ease: 'power3.out' },
        1.3
      );
    }

    if (rootRef.current) {
      tl.to(rootRef.current, { opacity: 0, duration: 0.35 }, 1.25);
    }
  };

  const handleAddNothingCta = () => {
    if (ctaAdded || isExiting) return;
    void soundSystem.unlockAndStart('intro');
    void soundSystem.playClick();
    setCtaAdded(true);
    window.setTimeout(() => {
      triggerEnter(false);
    }, 400);
  };

  const currentMeta = FORM_LABELS[activeForm];

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="USELESS Cinematic Introduction"
      onPointerDown={() => {
        void soundSystem.unlockAndStart('intro');
        void soundSystem.playClick();
      }}
      className="fixed inset-0 z-[80] flex flex-col justify-between overflow-hidden bg-[#060606] text-white"
    >
      {/* Page 01 ONLY: Verified ThreeUI DotMatrix Background tuned to acid-lime/emerald */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <DotMatrixBackground
          speed={1}
          gridScale={60}
          mouseAmount={0.04}
          pulseSpeed={0.4}
          radius={0.15}
          opacity={0.35}
          hue={-105}
        />
      </div>

      {/* Stage 1 & 2 Opening Sequence (700 mini 3D carts -> particle burst -> Stage 3) */}
      {!stage3Ready && (
        <OpeningCartWord
          onUserInteract={() => {
            void soundSystem.unlockAndStart('intro');
            void soundSystem.playClick();
          }}
          onStageComplete={() => setStage3Ready(true)}
        />
      )}
      {/* Hairline blueprint grid & vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 25%, rgba(6,6,6,0.88) 85%, #060606 100%)',
        }}
      />

      {/* Crosshair ticks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 border border-[#292929]/50"
      >
        <span className="absolute -left-1 -top-1 h-2 w-2 border-l border-t border-[#C5FF00]" />
        <span className="absolute -right-1 -top-1 h-2 w-2 border-r border-t border-[#C5FF00]" />
        <span className="absolute -bottom-1 -left-1 h-2 w-2 border-b border-l border-[#C5FF00]" />
        <span className="absolute -bottom-1 -right-1 h-2 w-2 border-b border-r border-[#C5FF00]" />
      </div>

      {/* Particle Canvas Host */}
      <div ref={canvasHostRef} className="absolute inset-0">
        {webglFailed && (
          <div className="flex h-full w-full items-center justify-center">
            <div className="h-56 w-56 rounded-full border border-[#C5FF00]/40 bg-[#C5FF00]/5 blur-xl" />
          </div>
        )}
      </div>

      {/* Flash overlay */}
      <div
        ref={flashRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 bg-white opacity-0"
      />

      {/* HUD Typography & Controls */}
      <div
        ref={uiRef}
        className="relative z-20 flex h-full flex-col justify-between p-8 sm:p-12"
      >
        {/* Top Row: Top-left Headline + Technical Callouts */}
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="mb-3 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#A1A1AA]">
              <span className="font-display font-bold text-white">
                USELESS<sup className="text-[#C5FF00]">®</sup>
              </span>
              <span>/</span>
              <span className="text-[#C5FF00]">{currentMeta.code}</span>
            </div>

            <h1
              className={`font-display text-3xl font-bold tracking-tight text-white transition-all duration-500 sm:text-5xl lg:text-6xl ${
                revealed
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-80 translate-y-2'
              }`}
            >
              <AnimatedSplitHeading text="THINGS YOU DON'T NEED." />
            </h1>
          </div>

          <div className="flex flex-col items-end gap-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA]">
            <span>
              PARTICLES:{' '}
              <strong className="text-white">
                {particleCount.toLocaleString('en-IN')}
              </strong>
            </span>
            <span>
              COORDS:{' '}
              <strong className="text-[#C5FF00]">
                X {coords.x} / Y {coords.y}
              </strong>
            </span>
              <span>
                STATUS: <strong className="text-white">{statusText}</strong>
              </span>
              {!soundState.unlocked && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void soundSystem.unlockAndStart('intro');
                    void soundSystem.playClick();
                  }}
                  className="mt-1 inline-flex items-center gap-1.5 border border-[#C5FF00]/60 bg-[#0A0A0A]/90 px-2.5 py-1 font-mono text-[10px] text-[#C5FF00] transition-colors hover:bg-[#C5FF00] hover:text-[#050505] cursor-pointer"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>TAP FOR SOUND</span>
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerEnter(true);
                }}
                className="mt-2 border border-[#292929] bg-[#0A0A0A]/80 px-3 py-1.5 text-[10px] text-[#A1A1AA] transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
              >
                SKIP INTRO
              </button>
          </div>
        </div>

        {/* Center-Bottom Form Selector + Stats + Bottom-right Headline & CTAs */}
        <div className="flex flex-col gap-8">
          {/* Form Selector */}
          <div className="flex flex-wrap items-center gap-2">
            {FORM_LABELS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => handleSelectForm(f.id)}
                className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                  activeForm === f.id
                    ? 'border-[#C5FF00] bg-[#C5FF00]/15 text-[#C5FF00]'
                    : 'border-[#292929] bg-[#0A0A0A]/75 text-[#A1A1AA] hover:border-white/40 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Bottom Split Row */}
          <div className="flex flex-col justify-between gap-6 border-t border-[#292929]/80 pt-6 lg:flex-row lg:items-end">
            {/* 3 Animated Mono Stats from real data + CTAs */}
            <div className="space-y-5">
              <div className="flex flex-wrap gap-6 font-mono text-xs uppercase tracking-[0.18em]">
                <div>
                  <span className="block text-[10px] text-[#A1A1AA]">
                    DEPARTMENTS
                  </span>
                  <strong className="text-lg text-white">
                    {statCounts.depts}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] text-[#A1A1AA]">
                    USELESS SKUS
                  </span>
                  <strong className="text-lg text-[#C5FF00]">
                    {statCounts.skus}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] text-[#A1A1AA]">
                    PRACTICAL UTILITY
                  </span>
                  <strong className="text-lg text-white">0.0%</strong>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddNothingCta();
                  }}
                  className="inline-flex items-center gap-2 bg-[#C5FF00] px-6 py-3.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#050505] transition-colors hover:bg-white cursor-pointer"
                >
                  <span>{ctaAdded ? 'ADDED ✓' : CTA_LABEL}</span>
                  {!ctaAdded && <ArrowDownRight className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerEnter(true);
                  }}
                  className="border border-[#292929] bg-[#0A0A0A]/90 px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA] transition-colors hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
                >
                  or skip to marketplace
                </button>
              </div>
            </div>

            {/* Bottom-right headline */}
            <h2
              className={`text-left font-display text-3xl font-bold tracking-tight text-[#C5FF00] transition-all duration-500 sm:text-5xl lg:text-right lg:text-6xl ${
                revealed
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-80 translate-y-2'
              }`}
            >
              <AnimatedSplitHeading
                text="THINGS YOU CAN'T RESIST."
                baseDelay={0.2}
              />
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
};
