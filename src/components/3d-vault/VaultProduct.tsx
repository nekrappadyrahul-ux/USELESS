import * as THREE from 'three';
import { Product } from '../../data/products';

export interface VaultItemNode {
  product: Product;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  baseScale: number;
  isRealRelief: boolean;
  pedestalRing?: THREE.Mesh;
}

const textureLoader = new THREE.TextureLoader();
const textureCache = new Map<string, THREE.Texture>();

function loadCachedTexture(url: string, isSRGB: boolean): THREE.Texture {
  const key = `${url}::${isSRGB ? 'srgb' : 'lin'}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const tex = textureLoader.load(url);
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

function createProceduralGeometry(product: Product): THREE.BufferGeometry {
  switch (product.modelType) {
    case 'bottle':
    case 'water-bottle':
    case 'canister':
      return new THREE.CylinderGeometry(0.32, 0.36, 1.08, 24);
    case 'ring-clock':
    case 'square-steering':
      return new THREE.TorusGeometry(0.42, 0.11, 18, 36);
    case 'one-wing-fan':
    case 'umbrella':
      return new THREE.ConeGeometry(0.46, 1.05, 6);
    case 'square-wheel':
    case 'shadow-box':
    case 'sponge-cube':
    case 'pet-cube':
      return new THREE.BoxGeometry(0.76, 0.76, 0.76);
    default:
      return new THREE.OctahedronGeometry(0.52, 1);
  }
}

export function createVaultProductNode(
  product: Product,
  x: number,
  y: number,
  z: number,
  scale: number
): VaultItemNode {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.scale.setScalar(scale);

  const accentHex = product.premium
    ? '#C5FF00'
    : product.experienceConfig.theme.accent || '#A3E635';
  const accentColor = new THREE.Color(accentHex);

  const isRealRelief = Boolean(product.images?.cutout?.w1024 && product.images?.depth);

  let hitMesh: THREE.Mesh;

  if (isRealRelief && product.images) {
    const aspect = Math.min(1.5, Math.max(0.65, product.images.aspect || 1));
    const planeH = 1.24;
    const planeW = planeH * Math.min(1.32, aspect);

    const reliefGeom = new THREE.PlaneGeometry(planeW, planeH, 40, 40);
    const mapTex = loadCachedTexture(product.images.cutout.w1024, true);
    const depthTex = loadCachedTexture(product.images.depth, false);

    const reliefMat = new THREE.MeshStandardMaterial({
      map: mapTex,
      displacementMap: depthTex,
      displacementScale: product.premium ? 0.24 : 0.19,
      displacementBias: -0.05,
      alphaTest: 0.08,
      transparent: true,
      roughness: 0.34,
      metalness: 0.18,
      emissive: accentColor,
      emissiveIntensity: product.premium ? 0.09 : 0.04,
      side: THREE.DoubleSide,
    });

    const reliefMesh = new THREE.Mesh(reliefGeom, reliefMat);
    reliefMesh.position.y = 0.02;
    group.add(reliefMesh);

    // Clean invisible raycast plane slightly padded for forgiving click/hover
    const hitGeom = new THREE.PlaneGeometry(Math.max(1.2, planeW), 1.45);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    hitMesh = new THREE.Mesh(hitGeom, hitMat);
    hitMesh.position.z = 0.16;
    group.add(hitMesh);
  } else {
    const geom = createProceduralGeometry(product);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x161c19,
      metalness: 0.65,
      roughness: 0.28,
      emissive: accentColor,
      emissiveIntensity: 0.22,
    });
    const mesh = new THREE.Mesh(geom, mat);
    group.add(mesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const wire = new THREE.Mesh(geom.clone(), wireMat);
    wire.scale.setScalar(1.04);
    group.add(wire);

    const hitGeom = new THREE.BoxGeometry(1.15, 1.35, 0.8);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    hitMesh = new THREE.Mesh(hitGeom, hitMat);
    group.add(hitMesh);
  }

  // Subtle metallic podium ring under each exhibit
  const ringGeom = new THREE.RingGeometry(0.42, 0.47, 36);
  const ringMat = new THREE.MeshBasicMaterial({
    color: accentColor,
    transparent: true,
    opacity: product.premium ? 0.85 : 0.38,
    side: THREE.DoubleSide,
  });
  const pedestalRing = new THREE.Mesh(ringGeom, ringMat);
  pedestalRing.rotation.x = -Math.PI * 0.5;
  pedestalRing.position.y = -0.78;
  group.add(pedestalRing);

  hitMesh.userData.vaultProductId = product.id;

  return {
    product,
    group,
    hitMesh,
    baseX: x,
    baseY: y,
    baseZ: z,
    baseScale: scale,
    isRealRelief,
    pedestalRing,
  };
}
