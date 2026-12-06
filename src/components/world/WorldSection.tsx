import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, Globe2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export interface WorldChapter {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  locationLabel: string;
  lat: number;
  lon: number;
  distance: number;
  metricLabel: string;
  metricTarget: string;
  body: string;
}

const CHAPTERS: WorldChapter[] = [
  {
    id: 'origin',
    code: 'CH 01',
    title: 'ORIGIN POINT: SULLIA',
    subtitle: 'Founding R&D Lab — KVG College of Engineering',
    locationLabel: 'Sullia, Karnataka',
    lat: 12.56,
    lon: 75.39,
    distance: 3.15,
    metricLabel: 'UTILITY OUTPUT',
    metricTarget: '0.00%',
    body: 'Useless Company Private Limited began inside KVG College of Engineering, Sullia under Problem Statement 06, where Team BACK BENCH CODER decided luxury engineering deserved zero practical purpose.',
  },
  {
    id: 'logistics',
    code: 'CH 02',
    title: 'BENGALURU NON-LOGISTICS HUB',
    subtitle: 'Single Lens Glass™ Calibration Cleanroom',
    locationLabel: 'Bengaluru, IN',
    lat: 12.97,
    lon: 77.59,
    distance: 2.95,
    metricLabel: 'LENSES REMOVED',
    metricTarget: '1 / 2 OPTIC',
    body: 'Every Single Lens Glass™ frame undergoes laser alignment to confirm half the binocular field remains unapologetically unobstructed.',
  },
  {
    id: 'maritime',
    code: 'CH 03',
    title: 'ARABIAN SEA AIRLOCK',
    subtitle: 'Bottled Silence Maritime Transit',
    locationLabel: 'Mumbai Coastal Relay',
    lat: 19.07,
    lon: 72.87,
    distance: 3.25,
    metricLabel: 'DECIBEL RATING',
    metricTarget: '0.00 dB',
    body: 'Hermetically empty borosilicate vessels embark across night tides, guaranteeing zero acoustic cargo reaches destination boutiques.',
  },
  {
    id: 'desert',
    code: 'CH 04',
    title: 'DESERT THERMAL TESTBED',
    subtitle: 'Roadside Air Conditioner Open-Sky Run',
    locationLabel: 'Gulf Solar Corridor',
    lat: 25.2,
    lon: 55.27,
    distance: 3.1,
    metricLabel: 'WALL ENCLOSURE',
    metricTarget: 'NONE (OPEN)',
    body: 'Solar-powered compressor units attempt with noble persistence to chill the entire planetary exterior atmosphere.',
  },
  {
    id: 'patent',
    code: 'CH 05',
    title: 'ZERO-UTILITY ARCHIVE',
    subtitle: 'International Paradox Certification',
    locationLabel: 'London Patent Desk',
    lat: 51.5,
    lon: -0.12,
    distance: 3.2,
    metricLabel: 'PATENT VALIDITY',
    metricTarget: '100% ABSURD',
    body: 'Registered for theatrical exhibition: Square Wheel Pro, Wheeled Crutches, and the 360° Bladeless Plate Fan™ verified strictly unnecessary.',
  },
  {
    id: 'orbit',
    code: 'CH 06',
    title: 'PLANETARY DISTRIBUTION',
    subtitle: 'Global Dept. of Nothing Telemetry',
    locationLabel: 'Low-Earth Relay',
    lat: 28.6,
    lon: 42.0,
    distance: 3.85,
    metricLabel: 'ACTIVE ROUTES',
    metricTarget: '06 SECTORS',
    body: 'Built by RAHUL N and PRANAMYA N (Team BACK BENCH CODER, KVG College of Engineering, Sullia) for COGNEX — proving anything becomes irresistible when presented at orbital fidelity.',
  },
];

const EARTH_RADIUS = 1.15;

function latLonToVec3(lat: number, lon: number, radius = EARTH_RADIUS): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

function createGreatCircleCurve(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number }
): THREE.CatmullRomCurve3 {
  const va = latLonToVec3(a.lat, a.lon, EARTH_RADIUS * 1.005).normalize();
  const vb = latLonToVec3(b.lat, b.lon, EARTH_RADIUS * 1.005).normalize();
  const pts: THREE.Vector3[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const v = new THREE.Vector3().lerpVectors(va, vb, t).normalize();
    const lift = 1.008 + Math.sin(t * Math.PI) * 0.16;
    pts.push(v.multiplyScalar(EARTH_RADIUS * lift));
  }
  return new THREE.CatmullRomCurve3(pts);
}

const EARTH_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const EARTH_FRAGMENT = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uSpecMap;
  uniform sampler2D uNormalMap;
  uniform vec3 uSunDir;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Subtle procedural bump blend from normal map luminance
    vec3 nSample = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;
    N = normalize(N + nSample * 0.12);

    float ndotl = dot(N, L);
    float dayMask = smoothstep(-0.16, 0.24, ndotl);
    float twilight = exp(-pow(ndotl * 4.5, 2.0));

    vec3 dayTex = texture2D(uDayMap, vUv).rgb;
    vec3 nightTex = texture2D(uNightMap, vUv).rgb;
    float oceanMask = texture2D(uSpecMap, vUv).r;

    // Ocean specular glint on sunlit side
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0) * oceanMask * max(0.0, ndotl);

    vec3 dayLit = dayTex * (0.22 + 0.95 * max(0.0, ndotl)) + vec3(0.75, 0.95, 0.35) * spec * 0.45;
    vec3 sunsetTint = vec3(0.95, 0.42, 0.16) * twilight * 0.24;
    vec3 nightLit = nightTex * (1.0 - dayMask) * vec3(1.15, 1.05, 0.75);

    vec3 finalCol = mix(nightLit + vec3(0.015, 0.015, 0.015), dayLit, dayMask) + sunsetTint;

    // Soft atmospheric rim glint
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    finalCol += vec3(0.77, 1.0, 0.0) * fresnel * 0.14;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

const ATMOS_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMOS_FRAGMENT = /* glsl */ `
  uniform vec3 uSunDir;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(0.66 - dot(-N, V), 3.2);
    float sunSide = smoothstep(-0.4, 0.7, dot(-N, normalize(uSunDir)));
    vec3 col = mix(vec3(0.22, 0.26, 0.32), vec3(0.773, 1.0, 0.0), 0.32 * sunSide);
    gl_FragColor = vec4(col, clamp(rim, 0.0, 0.75) * (0.35 + 0.65 * sunSide));
  }
`;

export const WorldSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const pinLayerRef = useRef<HTMLDivElement>(null);

  const [activeChapter, setActiveChapter] = useState(0);
  const [progress, setProgress] = useState(0);
  const [inViewport, setInViewport] = useState(false);
  const [webglFailed, setWebglFailed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const progressRef = useRef(0);
  const chapterIndexRef = useRef(0);

  // Scrambled glyph display for the active chapter metric
  const [scrambledMetric, setScrambledMetric] = useState(
    CHAPTERS[0].metricTarget
  );
  useEffect(() => {
    const target = CHAPTERS[activeChapter].metricTarget;
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789%.';
    let frame = 0;
    const interval = window.setInterval(() => {
      frame += 1;
      if (frame >= 9) {
        setScrambledMetric(target);
        window.clearInterval(interval);
        return;
      }
      setScrambledMetric(
        target
          .split('')
          .map((ch, idx) =>
            idx < Math.floor((frame / 9) * target.length) || ch === ' '
              ? ch
              : glyphs[(idx * 7 + frame * 3) % glyphs.length]
          )
          .join('')
      );
    }, 32);
    return () => window.clearInterval(interval);
  }, [activeChapter]);

  // IntersectionObserver for WebGL context discipline
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInViewport(entry.isIntersecting);
      },
      { rootMargin: '300px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ScrollTrigger timeline driving chapter progress
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const triggerEl = sectionRef.current;
    if (!triggerEl) return;

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.65,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        progressRef.current = p;
        setProgress(p);
        const idx = Math.min(
          CHAPTERS.length - 1,
          Math.floor(p * CHAPTERS.length)
        );
        if (idx !== chapterIndexRef.current) {
          chapterIndexRef.current = idx;
          setActiveChapter(idx);
        }
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  // Three.js Photorealistic Earth renderer
  useEffect(() => {
    if (!inViewport || webglFailed) return;
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);

    const loader = new THREE.TextureLoader();
    const dayMap = loader.load('/earth/earth_atmos_2048.jpg');
    dayMap.colorSpace = THREE.SRGBColorSpace;
    const nightMap = loader.load('/earth/earth_lights_2048.png');
    nightMap.colorSpace = THREE.SRGBColorSpace;
    const cloudMap = loader.load('/earth/earth_clouds_1024.png');
    cloudMap.colorSpace = THREE.SRGBColorSpace;
    const specMap = loader.load('/earth/earth_specular_2048.jpg');
    const normalMap = loader.load('/earth/earth_normal_2048.jpg');

    const earthUniforms = {
      uDayMap: { value: dayMap },
      uNightMap: { value: nightMap },
      uSpecMap: { value: specMap },
      uNormalMap: { value: normalMap },
      uSunDir: { value: new THREE.Vector3(1.2, 0.45, 0.9).normalize() },
    };

    const earthGeom = new THREE.SphereGeometry(EARTH_RADIUS, 64, 64);
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERTEX,
      fragmentShader: EARTH_FRAGMENT,
      uniforms: earthUniforms,
    });
    const earthMesh = new THREE.Mesh(earthGeom, earthMat);
    scene.add(earthMesh);

    // Cloud shell
    const cloudGeom = new THREE.SphereGeometry(EARTH_RADIUS * 1.014, 48, 48);
    const cloudMat = new THREE.MeshBasicMaterial({
      map: cloudMap,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cloudMesh = new THREE.Mesh(cloudGeom, cloudMat);
    scene.add(cloudMesh);

    // Atmosphere Fresnel halo shell
    const atmosGeom = new THREE.SphereGeometry(EARTH_RADIUS * 1.055, 48, 48);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: ATMOS_VERTEX,
      fragmentShader: ATMOS_FRAGMENT,
      uniforms: { uSunDir: earthUniforms.uSunDir },
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmosGeom, atmosMat));

    // Great-circle milestone arc tubes
    for (let i = 0; i < CHAPTERS.length - 1; i++) {
      const curve = createGreatCircleCurve(CHAPTERS[i], CHAPTERS[i + 1]);
      const tubeGeom = new THREE.TubeGeometry(curve, 36, 0.0055, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xc5ff00 : 0xa3e635,
        transparent: true,
        opacity: 0.7,
      });
      scene.add(new THREE.Mesh(tubeGeom, tubeMat));
    }

    // Subtle deep-field starfield
    const starCount = 700;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 12 + Math.random() * 14;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = r * Math.cos(ph);
      starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xd4d4d8,
      size: 0.05,
      transparent: true,
      opacity: 0.5,
    });
    scene.add(new THREE.Points(starGeom, starMat));

    const pinVectors = CHAPTERS.map((ch) =>
      latLonToVec3(ch.lat, ch.lon, EARTH_RADIUS * 1.02)
    );

    const smoothCam = new THREE.Vector3();
    const startDir = latLonToVec3(
      CHAPTERS[0].lat,
      CHAPTERS[0].lon,
      CHAPTERS[0].distance
    );
    smoothCam.copy(startDir);

    const onResize = () => {
      if (!host) return;
      const nw = Math.max(1, host.clientWidth);
      const nh = Math.max(1, host.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(animate);
        return;
      }

      const t = clock.getElapsedTime();
      cloudMesh.rotation.y = t * 0.015;

      // Scrub smoothly between chapter target coordinates
      const p = progressRef.current * (CHAPTERS.length - 1);
      const i0 = Math.min(CHAPTERS.length - 1, Math.floor(p));
      const i1 = Math.min(CHAPTERS.length - 1, i0 + 1);
      const f = p - i0;

      const c0 = latLonToVec3(CHAPTERS[i0].lat, CHAPTERS[i0].lon, 1).normalize();
      const c1 = latLonToVec3(CHAPTERS[i1].lat, CHAPTERS[i1].lon, 1).normalize();
      const dir = new THREE.Vector3().lerpVectors(c0, c1, f).normalize();
      const dist = THREE.MathUtils.lerp(
        CHAPTERS[i0].distance,
        CHAPTERS[i1].distance,
        f
      );

      const targetCam = dir.multiplyScalar(dist);
      smoothCam.lerp(targetCam, 0.08);
      camera.position.copy(smoothCam);
      camera.lookAt(0, 0, 0);

      // Slow solar terminator progression across chapters
      const sunAngle = progressRef.current * Math.PI * 1.4 + t * 0.03;
      earthUniforms.uSunDir.value
        .set(Math.cos(sunAngle), 0.35, Math.sin(sunAngle))
        .normalize();

      renderer.render(scene, camera);

      // Project 3D pins to HTML pin layer with horizon dot-product occlusion
      const pinLayer = pinLayerRef.current;
      if (pinLayer) {
        const hw = host.clientWidth;
        const hh = host.clientHeight;
        const camDir = camera.position.clone().normalize();
        const children = pinLayer.children;
        for (let idx = 0; idx < children.length; idx++) {
          const pinEl = children[idx] as HTMLElement;
          const worldPt = pinVectors[idx];
          const facing = worldPt.clone().normalize().dot(camDir);
          if (facing < 0.08) {
            pinEl.style.opacity = '0';
            continue;
          }
          const proj = worldPt.clone().project(camera);
          const sx = (proj.x * 0.5 + 0.5) * hw;
          const sy = (-proj.y * 0.5 + 0.5) * hh;
          pinEl.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
          pinEl.style.opacity = idx === chapterIndexRef.current ? '1' : '0.55';
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      [dayMap, nightMap, cloudMap, specMap, normalMap].forEach((tx) =>
        tx.dispose()
      );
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
  }, [inViewport, webglFailed]);

  const current = CHAPTERS[activeChapter];
  const cardRight = activeChapter % 2 === 1;

  const jumpToChapter = (idx: number) => {
    setActiveChapter(idx);
    chapterIndexRef.current = idx;
    const p = idx / Math.max(1, CHAPTERS.length - 1);
    progressRef.current = p;
    setProgress(p);
    const el = sectionRef.current;
    if (el) {
      const top =
        el.offsetTop + p * Math.max(0, el.offsetHeight - window.innerHeight);
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  // Reduced-motion clean stacked editorial fallback
  const isReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  if (isReducedMotion) {
    return (
      <section
        id="world"
        className="relative border-t border-[#292929] bg-[#050505]/75 py-20 backdrop-blur-[2px]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-[#C5FF00]">
            <Globe2 className="h-3.5 w-3.5" />
            03 // GLOBAL OPERATIONS
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
            From Sullia to Orbit.
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CHAPTERS.map((ch) => (
              <div
                key={ch.id}
                className="border border-[#292929] bg-[#0A0A0A]/90 p-5"
              >
                <span className="font-mono text-[10px] text-[#C5FF00]">
                  {ch.code} • {ch.locationLabel}
                </span>
                <h3 className="mt-2 font-serif-editorial text-2xl text-white">
                  {ch.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  {ch.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="world"
      ref={sectionRef}
      className="relative border-t border-[#292929] bg-[#050505]/76 backdrop-blur-[2px]"
      style={{ minHeight: '300vh' }}
    >
      {/* Pinned Viewport Stage */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-4 pt-20 pb-6 sm:px-8 lg:px-12">
        {/* Three.js Earth Host */}
        <div
          ref={canvasHostRef}
          className="pointer-events-none absolute inset-0 z-0"
        >
          {webglFailed && (
            <div className="flex h-full w-full items-center justify-center">
              <div className="h-72 w-72 rounded-full border border-[#C5FF00]/35 bg-[#0A0A0A]/90 shadow-[0_0_90px_rgba(197,255,0,0.12)]" />
            </div>
          )}
        </div>

        {/* Back-face Occluded Projected Pin Markers */}
        <div
          ref={pinLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        >
          {CHAPTERS.map((ch, idx) => (
            <div
              key={ch.id}
              className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-200"
            >
              <div className="flex items-center gap-1.5 border border-[#C5FF00]/60 bg-[#050505]/90 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    idx === activeChapter ? 'bg-[#C5FF00]' : 'bg-white/60'
                  }`}
                />
                <span>{ch.locationLabel}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Top Chapter Header & Selector */}
        <div className="relative z-20 flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-[#C5FF00]">
              <Compass className="h-3.5 w-3.5" />
              03 // PLANETARY LOGISTICS OF NOTHING
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Scroll to Orbit{' '}
              <span className="font-serif-editorial italic font-normal text-[#C5FF00]">
                Useless HQ.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(idx)}
                className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  idx === activeChapter
                    ? 'border-[#C5FF00] bg-[#C5FF00] font-bold text-[#050505]'
                    : 'border-[#292929] bg-[#050505]/85 text-[#A1A1AA] hover:border-[#C5FF00]/60 hover:text-white'
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Active Side Glass Story Card (alternates left / right by chapter) */}
        <div
          className={`relative z-20 my-auto flex w-full ${
            cardRight ? 'justify-end' : 'justify-start'
          }`}
        >
          <article className="useless-glass w-full max-w-md rounded-sm p-5 transition-all duration-300 sm:p-6">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
              <span className="text-[#C5FF00]">
                {current.code} // {current.locationLabel}
              </span>
              <span className="text-[#A1A1AA]">
                {current.lat.toFixed(2)}°, {current.lon.toFixed(2)}°
              </span>
            </div>

            <h3 className="mt-3 font-serif-editorial text-2xl leading-tight text-white sm:text-3xl">
              {current.title}
            </h3>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
              {current.subtitle}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
              {current.body}
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-[#292929] pt-3 font-mono text-xs">
              <span className="text-[#A1A1AA]">{current.metricLabel}</span>
              <strong className="text-[#C5FF00]">{scrambledMetric}</strong>
            </div>
          </article>
        </div>

        {/* Bottom Telemetry HUD */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-t border-[#292929]/90 bg-[#050505]/80 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA] backdrop-blur-md">
          <span>
            CH 0{activeChapter + 1} / 0{CHAPTERS.length} •{' '}
            <strong className="text-white">{current.locationLabel}</strong>
          </span>
          <span>
            LAT <strong className="text-[#C5FF00]">{current.lat.toFixed(2)}</strong> / LON{' '}
            <strong className="text-[#C5FF00]">{current.lon.toFixed(2)}</strong>
          </span>
          <span>
            SCROLL TELEMETRY:{' '}
            <strong className="text-white">{Math.round(progress * 100)}%</strong>
          </span>
        </div>
      </div>
    </section>
  );
};
