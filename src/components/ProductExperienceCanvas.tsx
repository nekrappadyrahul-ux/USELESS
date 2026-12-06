import React, { Component, ReactNode, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Product } from '../data/products';
import { ModelGeometryType, ProductExperienceConfig } from '../data/productExperiences';

/**
 * Error boundary so any WebGL runtime issue falls back gracefully to the product's
 * high-resolution visual asset inside an animated themed chamber.
 */
class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/**
 * Procedural central hero geometry matched deterministically to each product's modelType.
 */
const ProductProceduralModel: React.FC<{
  modelType: ModelGeometryType;
  config: ProductExperienceConfig;
  autoRotate: boolean;
  interactiveTrigger: boolean;
}> = ({ modelType, config, autoRotate, interactiveTrigger }) => {
  const rootRef = useRef<THREE.Group>(null);
  const pointerOffset = useRef({ x: 0, y: 0 });
  const entranceScale = useRef(0.75);

  const primaryCol = config.theme.primary;
  const secondaryCol = config.theme.secondary;
  const accentCol = config.theme.accent;

  useEffect(() => {
    entranceScale.current = 0.75;
  }, [config.productId]);

  useFrame((state, delta) => {
    const g = rootRef.current;
    if (!g) return;

    // Smooth entrance scale-up
    entranceScale.current = THREE.MathUtils.lerp(entranceScale.current, 1, 0.16);
    g.scale.setScalar(entranceScale.current);

    if (autoRotate) {
      g.rotation.y += delta * config.animation.rotationSpeed;
    }

    if (config.interactions.cursorFollow) {
      pointerOffset.current.x = THREE.MathUtils.lerp(
        pointerOffset.current.x,
        state.pointer.x * 0.28,
        0.06
      );
      pointerOffset.current.y = THREE.MathUtils.lerp(
        pointerOffset.current.y,
        state.pointer.y * 0.18,
        0.06
      );
      g.rotation.x = THREE.MathUtils.lerp(
        g.rotation.x,
        -pointerOffset.current.y + (interactiveTrigger ? 0.25 : 0),
        0.08
      );
      g.rotation.z = THREE.MathUtils.lerp(
        g.rotation.z,
        pointerOffset.current.x * 0.4,
        0.08
      );
    }
  });

  const renderShape = () => {
    switch (modelType) {
      case 'bottle':
      case 'water-bottle':
        return (
          <group position={[0, -0.15, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[0.68, 0.68, 1.48, 48]} />
              <meshPhysicalMaterial
                color={modelType === 'water-bottle' ? '#c8ecff' : '#eef7ff'}
                transmission={0.86}
                transparent
                roughness={0.06}
                ior={1.52}
                thickness={0.6}
              />
            </mesh>
            <mesh position={[0, 0.85, 0]}>
              <cylinderGeometry args={[0.32, 0.68, 0.24, 48]} />
              <meshPhysicalMaterial
                color="#e5f2ff"
                transmission={0.85}
                transparent
                roughness={0.07}
              />
            </mesh>
            <mesh position={[0, 1.08, 0]}>
              <torusGeometry args={[0.34, 0.032, 16, 48]} />
              <meshStandardMaterial
                color={accentCol}
                emissive={accentCol}
                emissiveIntensity={0.65}
              />
            </mesh>
            <mesh position={[0, interactiveTrigger ? 1.48 : 1.18, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.36, 0.42, 40]} />
              <meshStandardMaterial
                color="#141416"
                metalness={0.92}
                roughness={0.22}
              />
            </mesh>
          </group>
        );

      case 'square-wheel':
      case 'square-steering':
        return (
          <group rotation={[0.15, 0.35, interactiveTrigger ? Math.PI / 4 : 0]}>
            <mesh castShadow>
              <boxGeometry args={[1.68, 1.68, 0.54]} />
              <meshStandardMaterial color="#121316" roughness={0.82} />
            </mesh>
            <mesh>
              <boxGeometry args={[1.22, 1.22, 0.58]} />
              <meshStandardMaterial
                color="#8c949e"
                metalness={0.92}
                roughness={0.22}
              />
            </mesh>
            <mesh position={[0, 0, 0.32]}>
              <torusGeometry args={[0.24, 0.045, 16, 48]} />
              <meshStandardMaterial
                color={accentCol}
                emissive={accentCol}
                emissiveIntensity={0.7}
              />
            </mesh>
          </group>
        );

      case 'one-wing-fan':
        return (
          <group>
            <mesh>
              <torusGeometry args={[0.98, 0.08, 24, 72]} />
              <meshStandardMaterial
                color="#191b1f"
                metalness={0.88}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <torusGeometry args={[0.9, 0.015, 16, 72]} />
              <meshStandardMaterial
                color={accentCol}
                emissive={accentCol}
                emissiveIntensity={0.8}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.74, 0.72, 0.22, 64, 1, true]} />
              <meshStandardMaterial
                color="#d4d9df"
                metalness={0.9}
                roughness={0.18}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0.38, 0, 0]}>
              <boxGeometry args={[0.72, 0.07, 0.14]} />
              <meshStandardMaterial color="#d4d9df" metalness={0.9} />
            </mesh>
          </group>
        );

      case 'v-pen':
        return (
          <group rotation={[0, 0, -0.24]}>
            <mesh position={[0, -0.95, 0]} rotation={[0, Math.PI / 4, Math.PI]}>
              <coneGeometry args={[0.1, 0.45, 4]} />
              <meshStandardMaterial
                color="#d8dee5"
                metalness={0.95}
                roughness={0.16}
              />
            </mesh>
            <mesh position={[0, -0.58, 0]}>
              <cylinderGeometry args={[0.14, 0.1, 0.34, 32]} />
              <meshStandardMaterial color="#18181b" metalness={0.85} />
            </mesh>
            <mesh position={[0, -0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.15, 0.024, 16, 48]} />
              <meshStandardMaterial
                color={accentCol}
                emissive={accentCol}
                emissiveIntensity={0.8}
              />
            </mesh>
            <mesh position={[-0.36, 0.32, 0]} rotation={[0, 0, 0.42]}>
              <cylinderGeometry args={[0.09, 0.08, 1.55, 32]} />
              <meshPhysicalMaterial
                color="#dbeafe"
                transmission={0.84}
                transparent
                roughness={0.08}
              />
            </mesh>
            <mesh position={[0.36, 0.32, 0]} rotation={[0, 0, -0.42]}>
              <cylinderGeometry args={[0.09, 0.08, 1.55, 32]} />
              <meshPhysicalMaterial
                color="#dbeafe"
                transmission={0.84}
                transparent
                roughness={0.08}
              />
            </mesh>
            <mesh position={[-0.45, 0.52, 0]} rotation={[0, 0, 0.42]}>
              <cylinderGeometry args={[0.036, 0.036, 0.9, 16]} />
              <meshStandardMaterial color={accentCol} emissive={accentCol} emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0.45, 0.52, 0]} rotation={[0, 0, -0.42]}>
              <cylinderGeometry args={[0.036, 0.036, 0.9, 16]} />
              <meshStandardMaterial color={accentCol} emissive={accentCol} emissiveIntensity={0.4} />
            </mesh>
          </group>
        );

      case 'dual-telescope':
        return (
          <group rotation={[0.15, 0.3, 0]}>
            <mesh position={[0, -0.15, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.19, 0.45, 32]} />
              <meshStandardMaterial color="#18181b" metalness={0.85} />
            </mesh>
            <mesh position={[-0.48, 0.05, 0.32]} rotation={[Math.PI / 2, 0, 0.48]}>
              <cylinderGeometry args={[0.22, 0.18, 1.35, 32]} />
              <meshStandardMaterial color="#adb5bd" metalness={0.92} roughness={0.22} />
            </mesh>
            <mesh position={[0.48, 0.05, 0.32]} rotation={[Math.PI / 2, 0, -0.48]}>
              <cylinderGeometry args={[0.22, 0.18, 1.35, 32]} />
              <meshStandardMaterial color="#adb5bd" metalness={0.92} roughness={0.22} />
            </mesh>
            <mesh position={[-0.78, 0.05, 0.88]} rotation={[Math.PI / 2, 0, 0.48]}>
              <torusGeometry args={[0.21, 0.024, 16, 40]} />
              <meshStandardMaterial color={primaryCol} emissive={primaryCol} emissiveIntensity={0.75} />
            </mesh>
            <mesh position={[0.78, 0.05, 0.88]} rotation={[Math.PI / 2, 0, -0.48]}>
              <torusGeometry args={[0.21, 0.024, 16, 40]} />
              <meshStandardMaterial color={primaryCol} emissive={primaryCol} emissiveIntensity={0.75} />
            </mesh>
          </group>
        );

      case 'umbrella':
        return (
          <group position={[0, -0.1, 0]}>
            <mesh position={[0, -0.2, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 1.9, 24]} />
              <meshStandardMaterial color="#18181b" metalness={0.85} />
            </mesh>
            <mesh position={[0, 0.45, 0]}>
              <sphereGeometry
                args={[1.05, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.3]}
              />
              <meshPhysicalMaterial
                color={secondaryCol}
                transmission={0.88}
                transparent
                opacity={0.45}
                roughness={0.05}
                wireframe={interactiveTrigger}
              />
            </mesh>
            <mesh position={[0, -0.85, 0]}>
              <torusGeometry args={[0.055, 0.015, 16, 32]} />
              <meshStandardMaterial color={accentCol} emissive={accentCol} emissiveIntensity={0.8} />
            </mesh>
          </group>
        );

      case 'canister':
        return (
          <group>
            <mesh castShadow>
              <cylinderGeometry args={[0.62, 0.62, 1.5, 48]} />
              <meshStandardMaterial color="#141518" metalness={0.86} roughness={0.26} />
            </mesh>
            <mesh position={[0, 0.75, 0]} scale={[1, 0.5, 1]}>
              <sphereGeometry args={[0.62, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#1f2024" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.63, 0.025, 16, 48]} />
              <meshStandardMaterial color={accentCol} emissive={accentCol} emissiveIntensity={0.75} />
            </mesh>
            <mesh position={[0, 1.15, 0.2]}>
              <cylinderGeometry args={[0.2, 0.2, 0.1, 32]} />
              <meshStandardMaterial color={primaryCol} emissive={primaryCol} emissiveIntensity={0.4} />
            </mesh>
          </group>
        );

      case 'ring-clock':
      case 'yesterday-mirror':
        return (
          <group>
            <mesh>
              <torusGeometry args={[0.88, 0.08, 24, 72]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.18} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.82, 0.82, 0.05, 48]} />
              <meshPhysicalMaterial
                color={modelType === 'yesterday-mirror' ? '#d8b4fe' : '#e2e8f0'}
                transmission={modelType === 'yesterday-mirror' ? 0.25 : 0.9}
                metalness={modelType === 'yesterday-mirror' ? 0.85 : 0.1}
                roughness={0.04}
                transparent
              />
            </mesh>
            <mesh position={[0, -0.66, 0.05]}>
              <sphereGeometry args={[0.045, 24, 24]} />
              <meshStandardMaterial color={accentCol} emissive={accentCol} emissiveIntensity={0.9} />
            </mesh>
          </group>
        );

      case 'void-bag':
        return (
          <group>
            <mesh castShadow>
              <boxGeometry args={[1.5, 1.1, 0.92]} />
              <meshStandardMaterial color="#16171a" roughness={0.68} metalness={0.22} />
            </mesh>
            <mesh position={[0, 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.32, 0.74]} />
              <meshStandardMaterial color="#030303" />
            </mesh>
            <mesh position={[0, 0.57, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.2, 0.34, 4]} />
              <meshStandardMaterial
                color={accentCol}
                emissive={accentCol}
                emissiveIntensity={0.85}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 0.55, 0.44]}>
              <torusGeometry args={[0.3, 0.04, 16, 36, Math.PI]} />
              <meshStandardMaterial color="#27272a" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.55, -0.44]}>
              <torusGeometry args={[0.3, 0.04, 16, 36, Math.PI]} />
              <meshStandardMaterial color="#27272a" metalness={0.8} />
            </mesh>
          </group>
        );

      case 'notebook':
      case 'clear-sheet':
        return (
          <group rotation={[0.45, -0.35, 0.1]}>
            <mesh castShadow>
              <boxGeometry args={[1.45, 0.1, 1.85]} />
              <meshPhysicalMaterial
                color={modelType === 'clear-sheet' ? '#e2e8f0' : '#f4efe6'}
                transmission={modelType === 'clear-sheet' ? 0.85 : 0}
                transparent={modelType === 'clear-sheet'}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0.18, 0.06, 0.15]}>
              <boxGeometry args={[0.06, 0.02, 2.05]} />
              <meshStandardMaterial color={accentCol} emissive={accentCol} emissiveIntensity={0.5} />
            </mesh>
          </group>
        );

      case 'uncomfortable-chair':
        return (
          <group rotation={[0, -0.45, 0]}>
            <mesh position={[0, 0, 0]} rotation={[0, 0, -0.31]}>
              <boxGeometry args={[1.05, 0.08, 1.0]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[-0.48, 0.52, 0]} rotation={[0, 0, 0.14]}>
              <boxGeometry args={[0.08, 1.0, 0.96]} />
              <meshStandardMaterial color="#18181b" metalness={0.75} roughness={0.3} />
            </mesh>
            <mesh position={[-0.4, -0.5, 0.4]}>
              <cylinderGeometry args={[0.035, 0.035, 1.0, 16]} />
              <meshStandardMaterial color={accentCol} />
            </mesh>
            <mesh position={[0.4, -0.5, -0.4]}>
              <cylinderGeometry args={[0.035, 0.035, 1.0, 16]} />
              <meshStandardMaterial color={accentCol} />
            </mesh>
          </group>
        );

      case 'bottomless-cup':
        return (
          <group>
            <mesh>
              <cylinderGeometry args={[0.62, 0.5, 1.25, 48, 1, true]} />
              <meshStandardMaterial
                color="#18181b"
                roughness={0.45}
                metalness={0.35}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0.65, 0, 0]}>
              <torusGeometry args={[0.3, 0.06, 16, 32, Math.PI]} />
              <meshStandardMaterial color={accentCol} emissive={accentCol} emissiveIntensity={0.4} />
            </mesh>
          </group>
        );

      case 'cubic-ball':
      case 'sponge-cube':
      case 'pet-cube':
      case 'single-puzzle':
        return (
          <group rotation={[0.4, 0.6, 0.2]}>
            <mesh castShadow>
              <boxGeometry args={[1.25, 1.25, 1.25]} />
              <meshStandardMaterial
                color={modelType === 'pet-cube' ? '#1f2937' : '#141518'}
                metalness={0.5}
                roughness={0.35}
              />
            </mesh>
            <mesh>
              <boxGeometry args={[1.29, 1.29, 1.29]} />
              <meshStandardMaterial
                color={primaryCol}
                wireframe
                emissive={primaryCol}
                emissiveIntensity={0.55}
              />
            </mesh>
          </group>
        );

      default:
        return (
          <group>
            <mesh castShadow>
              <octahedronGeometry args={[0.92, 0]} />
              <meshStandardMaterial
                color="#18191d"
                metalness={0.85}
                roughness={0.22}
              />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0, 0]}>
              <torusGeometry args={[1.22, 0.025, 16, 64]} />
              <meshStandardMaterial
                color={primaryCol}
                emissive={primaryCol}
                emissiveIntensity={0.75}
              />
            </mesh>
            <mesh rotation={[0, Math.PI / 3, Math.PI / 4]}>
              <torusGeometry args={[1.05, 0.02, 16, 64]} />
              <meshStandardMaterial
                color={secondaryCol}
                emissive={secondaryCol}
                emissiveIntensity={0.5}
              />
            </mesh>
          </group>
        );
    }
  };

  return (
    <Float
      speed={config.animation.floatingSpeed * 1.4}
      rotationIntensity={0.22}
      floatIntensity={0.45}
    >
      <group ref={rootRef}>{renderShape()}</group>
    </Float>
  );
};

/**
 * Independent orbiting floating objects + product-specific Three.js Points particle field.
 */
const ProductAtmosphereField: React.FC<{
  config: ProductExperienceConfig;
}> = ({ config }) => {
  const satellitesRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const count = config.particles.count;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.6 + Math.random() * 2.4;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 3.0;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, [count, config.productId]);

  useFrame((state, delta) => {
    if (satellitesRef.current) {
      satellitesRef.current.rotation.y += delta * 0.25 * config.particles.speed;
      satellitesRef.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 0.5) * 0.12;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y -= delta * 0.14 * config.particles.speed;
      if (config.interactions.pointerRepulsion) {
        pointsRef.current.position.x = THREE.MathUtils.lerp(
          pointsRef.current.position.x,
          -state.pointer.x * 0.25,
          0.06
        );
        pointsRef.current.position.y = THREE.MathUtils.lerp(
          pointsRef.current.position.y,
          -state.pointer.y * 0.25,
          0.06
        );
      }
    }
  });

  const satelliteCoords: [number, number, number][] = [
    [-1.65, 0.75, -0.5],
    [1.7, -0.45, 0.35],
    [0.2, 1.35, -0.9],
  ];

  return (
    <>
      {/* Independent depth-layered floating satellites */}
      <group ref={satellitesRef}>
        {config.floatingObjects.map((name, i) => {
          const pos = satelliteCoords[i % satelliteCoords.length];
          return (
            <Float
              key={name}
              speed={1.2 + i * 0.4}
              rotationIntensity={0.8}
              floatIntensity={0.6}
            >
              <mesh position={pos}>
                {i % 3 === 0 ? (
                  <octahedronGeometry args={[0.13, 0]} />
                ) : i % 3 === 1 ? (
                  <torusGeometry args={[0.14, 0.035, 12, 24]} />
                ) : (
                  <boxGeometry args={[0.16, 0.16, 0.16]} />
                )}
                <meshStandardMaterial
                  color={i === 0 ? config.theme.accent : config.theme.secondary}
                  emissive={i === 0 ? config.theme.accent : config.theme.primary}
                  emissiveIntensity={0.5}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
            </Float>
          );
        })}
      </group>

      {/* Product-specific particle cloud */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color={config.particles.colour}
          size={0.04}
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
};

interface ProductExperienceCanvasProps {
  product: Product;
  autoRotate?: boolean;
  interactiveTrigger?: boolean;
  className?: string;
}

export const ProductExperienceCanvas: React.FC<ProductExperienceCanvasProps> = ({
  product,
  autoRotate = true,
  interactiveTrigger = false,
  className = 'h-[380px] sm:h-[480px]',
}) => {
  const config = product.experienceConfig;
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  const fallbackView = (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden border border-[#292929] p-6 ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 45%, ${config.theme.background[1]}, ${config.theme.background[0]})`,
      }}
    >
      <img
        src={product.image}
        alt={product.name}
        className="max-h-full max-w-full border border-[#292929] object-contain shadow-2xl"
      />
    </div>
  );

  if (reducedMotion) {
    return fallbackView;
  }

  return (
    <div
      className={`relative w-full overflow-hidden border border-[#292929] transition-colors duration-700 ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 42%, ${config.theme.background[1]}, ${config.theme.background[0]})`,
      }}
    >
      {/* Dynamic Environment HUD Badges */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
        <span className="border border-[#292929] bg-[#050505]/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA] backdrop-blur-sm">
          ENV: {config.lighting.environment}
        </span>
        <span
          className="border border-[#292929] bg-[#050505]/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur-sm"
          style={{ color: config.theme.accent }}
        >
          {config.particles.type} // {config.particles.count} PTS
        </span>
      </div>

      {/* Product Image Preview Pill for instant physical reference */}
      <div className="pointer-events-none absolute bottom-3 right-3 z-10 hidden items-center gap-2 border border-[#292929] bg-[#050505]/85 p-1.5 backdrop-blur-sm sm:flex">
        <img
          src={product.image}
          alt={product.name}
          className="h-10 w-10 border border-[#292929] object-cover"
        />
        <span className="pr-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#A1A1AA]">
          DRAG TO INSPECT
        </span>
      </div>

      <WebGLErrorBoundary fallback={fallbackView}>
        <Suspense fallback={fallbackView}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0.7, 4.15], fov: 38 }}
          >
            <ambientLight intensity={0.45 * config.lighting.intensity} />
            <spotLight
              position={[4, 6, 4]}
              angle={0.38}
              penumbra={0.8}
              intensity={2.2 * config.lighting.intensity}
              castShadow
              color="#ffffff"
            />
            <pointLight
              position={[-3.2, 2, -2]}
              intensity={1.9}
              color={config.theme.primary}
            />
            <pointLight
              position={[2.5, -1.8, 3]}
              intensity={1.3}
              color={config.theme.secondary}
            />

            <ProductProceduralModel
              modelType={config.modelType}
              config={config}
              autoRotate={autoRotate}
              interactiveTrigger={interactiveTrigger}
            />

            <ProductAtmosphereField config={config} />

            <ContactShadows
              position={[0, -1.25, 0]}
              opacity={0.5}
              scale={5}
              blur={2.5}
              far={2.5}
              color="#000000"
            />

            <OrbitControls
              enablePan={false}
              enableZoom={false}
              enableRotate={config.interactions.dragRotation}
              minPolarAngle={Math.PI / 4}
              maxPolarAngle={Math.PI / 1.75}
            />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  );
};
