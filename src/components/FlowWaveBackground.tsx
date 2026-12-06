import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

// Refined USELESS® Obsidian + Charcoal + Controlled Neon-Lime Flow Wave
const FLOW_CONFIG = {
  background: '#050505',
  lowColor: '#161616',
  highColor: '#C5FF00',
  cornerFlameA: '#A3E635',
  cornerFlameB: '#E5E7EB',
  ambientColor: '#C5FF00',
  ambientCount: 200,
  ambientSize: 18,
  ambientSpeed: 0.75,
  pointOpacity: 0.17,
  pointSize: 4.2,
  brightness: 0.28,
  waveHeight: 2.6,
  flow: 0.85,
  scale: 0.275,
  scrollRise: 0.9,
  camStartY: 7,
  camStartZ: 16,
  camEndY: 0.8,
  camEndZ: -2,
  lookStartZ: 2,
  lookEndZ: -16,
  parallax: 1.0,
} as const;

const SIMPLEX_GLSL = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }
`;

const WAVE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uWaveHeight;
  uniform float uFlow;
  uniform float uScale;
  uniform float uPointSize;
  uniform float uPixelRatio;
  uniform float uScrollRise;
  uniform float uScroll;
  uniform vec2 uMouse;

  varying float vElevation;
  varying float vFlameMix;
  varying float vEdgeFade;

  ${SIMPLEX_GLSL}

  void main() {
    // Expand sphere surface coordinates onto rolling digital ocean terrain
    vec3 raw = position;
    vec2 plane = vec2(raw.x * 6.8, raw.z * 6.8);
    float sheetLift = raw.y * 0.22;

    float flowT = uTime * 0.22 * uFlow;
    vec3 p1 = vec3(plane.x * uScale, plane.y * uScale - flowT, uTime * 0.09);
    vec3 p2 = vec3(plane.x * uScale * 1.9 + 11.4, plane.y * uScale * 1.9 - flowT * 1.35, uTime * 0.14 + 4.2);

    float n1 = snoise(p1);
    float n2 = snoise(p2) * 0.45;
    float wave = (n1 + n2) * uWaveHeight + sheetLift + (uScroll * 0.65 * uScrollRise);

    // Subtle pointer hover repulsion & ripple
    vec2 mouseWorld = vec2(uMouse.x * 11.0, -uMouse.y * 8.0);
    float dMouse = length(plane - mouseWorld);
    float ripple = exp(-dMouse * 0.22) * sin(dMouse * 1.2 - uTime * 3.0) * 0.48;
    wave += ripple;

    vec3 displaced = vec3(plane.x, wave - 1.6, plane.y - 4.0);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float distCam = max(1.0, -mvPos.z);
    gl_PointSize = clamp((uPointSize * uPixelRatio * 10.5) / distCam, 1.0, 14.0);

    vElevation = clamp((n1 + n2 + 1.1) * 0.5, 0.0, 1.0);
    vFlameMix = smoothstep(-2.0, 16.0, plane.x + plane.y * 0.4);
    vEdgeFade = smoothstep(32.0, 10.0, length(plane));
  }
`;

const WAVE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uLowColor;
  uniform vec3 uHighColor;
  uniform vec3 uFlameA;
  uniform vec3 uFlameB;
  uniform float uOpacity;
  uniform float uBrightness;

  varying float vElevation;
  varying float vFlameMix;
  varying float vEdgeFade;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float soft = smoothstep(0.5, 0.04, d);
    vec3 baseCol = mix(uLowColor, uHighColor, smoothstep(0.15, 0.92, vElevation));
    vec3 flameCol = mix(uFlameA, uFlameB, smoothstep(0.55, 1.0, vElevation));
    vec3 finalCol = mix(baseCol, flameCol, vFlameMix * 0.32 * vElevation);

    float alpha = soft * uOpacity * (0.45 + 0.55 * vElevation) * vEdgeFade;
    gl_FragColor = vec4(finalCol * (0.75 + uBrightness), alpha);
  }
`;

const AMBIENT_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += mod(uTime * uSpeed * (0.28 + aSeed * 0.35) + aSeed * 14.0, 14.0) - 5.0;
    pos.x += sin(uTime * 0.4 + aSeed * 9.0) * 0.65;
    pos.z += cos(uTime * 0.35 + aSeed * 7.0) * 0.65;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((uSize * uPixelRatio) / max(1.0, -mvPos.z), 1.5, 12.0);
    vAlpha = 0.25 + 0.45 * sin(uTime * 1.4 + aSeed * 12.0);
  }
`;

const AMBIENT_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.0);
    gl_FragColor = vec4(uColor, glow * clamp(vAlpha, 0.08, 0.65));
  }
`;

export const FlowWaveBackground: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setFallbackMode(true);
      return;
    }

    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const isSmall = width < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.75);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(new THREE.Color(FLOW_CONFIG.background), 1);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(FLOW_CONFIG.background);
    scene.fog = new THREE.FogExp2(FLOW_CONFIG.background, 0.036);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 120);
    camera.position.set(0, FLOW_CONFIG.camStartY, FLOW_CONFIG.camStartZ);

    // SphereGeometry wave ocean surface (reduced density on mobile)
    const sphereGeom = new THREE.SphereGeometry(
      4.2,
      isSmall ? 85 : 180,
      isSmall ? 180 : 440
    );

    const waveUniforms = {
      uTime: { value: 0 },
      uWaveHeight: { value: FLOW_CONFIG.waveHeight },
      uFlow: { value: FLOW_CONFIG.flow },
      uScale: { value: FLOW_CONFIG.scale },
      uPointSize: { value: FLOW_CONFIG.pointSize },
      uPixelRatio: { value: dpr },
      uScrollRise: { value: FLOW_CONFIG.scrollRise },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uLowColor: { value: new THREE.Color(FLOW_CONFIG.lowColor) },
      uHighColor: { value: new THREE.Color(FLOW_CONFIG.highColor) },
      uFlameA: { value: new THREE.Color(FLOW_CONFIG.cornerFlameA) },
      uFlameB: { value: new THREE.Color(FLOW_CONFIG.cornerFlameB) },
      uOpacity: { value: FLOW_CONFIG.pointOpacity },
      uBrightness: { value: FLOW_CONFIG.brightness },
    };

    const waveMaterial = new THREE.ShaderMaterial({
      vertexShader: WAVE_VERTEX_SHADER,
      fragmentShader: WAVE_FRAGMENT_SHADER,
      uniforms: waveUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const wavePoints = new THREE.Points(sphereGeom, waveMaterial);
    scene.add(wavePoints);

    // Ambient floating luminous particles (reduced on mobile)
    const ambCount = isSmall ? 90 : FLOW_CONFIG.ambientCount;
    const ambPositions = new Float32Array(ambCount * 3);
    const ambSeeds = new Float32Array(ambCount);
    for (let i = 0; i < ambCount; i++) {
      ambPositions[i * 3] = (Math.random() - 0.5) * 34;
      ambPositions[i * 3 + 1] = Math.random() * 10 - 2;
      ambPositions[i * 3 + 2] = (Math.random() - 0.5) * 34 - 4;
      ambSeeds[i] = Math.random();
    }
    const ambGeom = new THREE.BufferGeometry();
    ambGeom.setAttribute('position', new THREE.BufferAttribute(ambPositions, 3));
    ambGeom.setAttribute('aSeed', new THREE.BufferAttribute(ambSeeds, 1));

    const ambUniforms = {
      uTime: { value: 0 },
      uSpeed: { value: FLOW_CONFIG.ambientSpeed },
      uSize: { value: FLOW_CONFIG.ambientSize },
      uPixelRatio: { value: dpr },
      uColor: { value: new THREE.Color(FLOW_CONFIG.ambientColor) },
    };

    const ambMaterial = new THREE.ShaderMaterial({
      vertexShader: AMBIENT_VERTEX_SHADER,
      fragmentShader: AMBIENT_FRAGMENT_SHADER,
      uniforms: ambUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ambPoints = new THREE.Points(ambGeom, ambMaterial);
    scene.add(ambPoints);

    // Post-processing on desktop only with restrained neon-lime bloom
    let composer: EffectComposer | null = null;
    if (!isSmall) {
      try {
        composer = new EffectComposer(renderer);
        const renderPass = new RenderPass(scene, camera);
        composer.addPass(renderPass);

        const bloomPass = new UnrealBloomPass(
          new THREE.Vector2(width, height),
          0.22,
          0.45,
          0.38
        );
        composer.addPass(bloomPass);

        const gammaPass = new ShaderPass(GammaCorrectionShader);
        composer.addPass(gammaPass);

        const outputPass = new OutputPass();
        composer.addPass(outputPass);
      } catch {
        composer = null;
      }
    }

    const mouseTarget = { x: 0, y: 0 };
    const mouseSmooth = { x: 0, y: 0 };
    let scrollTarget = 0;
    let scrollStage1 = 0;
    let scrollStage2 = 0;

    const readScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    readScroll();

    const onPointerMove = (e: PointerEvent) => {
      mouseTarget.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      mouseTarget.y = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    };

    const onResize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
    };

    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(animate);
        return;
      }

      const elapsed = clock.getElapsedTime();
      waveUniforms.uTime.value = elapsed;
      ambUniforms.uTime.value = elapsed;

      // Double-damped scroll progress
      scrollStage1 += (scrollTarget - scrollStage1) * 0.08;
      scrollStage2 += (scrollStage1 - scrollStage2) * 0.08;
      waveUniforms.uScroll.value = scrollStage2;

      mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * 0.06;
      mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * 0.06;
      waveUniforms.uMouse.value.set(mouseSmooth.x, mouseSmooth.y);

      const camY = THREE.MathUtils.lerp(
        FLOW_CONFIG.camStartY,
        FLOW_CONFIG.camEndY,
        scrollStage2
      );
      const camZ = THREE.MathUtils.lerp(
        FLOW_CONFIG.camStartZ,
        FLOW_CONFIG.camEndZ,
        scrollStage2
      );
      const lookZ = THREE.MathUtils.lerp(
        FLOW_CONFIG.lookStartZ,
        FLOW_CONFIG.lookEndZ,
        scrollStage2
      );

      camera.position.set(
        mouseSmooth.x * FLOW_CONFIG.parallax,
        camY + mouseSmooth.y * FLOW_CONFIG.parallax * 0.45,
        camZ
      );
      camera.lookAt(mouseSmooth.x * 0.35, 0, lookZ);

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      sphereGeom.dispose();
      waveMaterial.dispose();
      ambGeom.dispose();
      ambMaterial.dispose();
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        data-flow-wave="fallback"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 80%, rgba(197,255,0,0.08), #050505 68%)',
        }}
      />
    );
  }

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-flow-wave="active"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
};
