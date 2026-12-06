import * as THREE from 'three';

export function buildVaultShelves(
  rowYs: number[],
  widthSpan: number
): THREE.Group {
  const group = new THREE.Group();
  const railLength = Math.max(16, widthSpan + 10);

  const shelfMat = new THREE.MeshStandardMaterial({
    color: 0x111412,
    metalness: 0.72,
    roughness: 0.32,
  });

  const edgeAccentMat = new THREE.MeshBasicMaterial({
    color: 0xc5ff00,
    transparent: true,
    opacity: 0.45,
  });

  const backGridMat = new THREE.MeshBasicMaterial({
    color: 0x1c2620,
    transparent: true,
    opacity: 0.35,
    wireframe: true,
  });

  rowYs.forEach((ry) => {
    // Sleek dark obsidian gallery ledge under each row
    const ledgeGeom = new THREE.BoxGeometry(railLength, 0.08, 1.15);
    const ledge = new THREE.Mesh(ledgeGeom, shelfMat);
    ledge.position.set(railLength * 0.5 - 3, ry - 0.88, -0.08);
    group.add(ledge);

    // Acid-lime hairline lip on the shelf edge
    const lipGeom = new THREE.BoxGeometry(railLength, 0.014, 0.02);
    const lip = new THREE.Mesh(lipGeom, edgeAccentMat);
    lip.position.set(railLength * 0.5 - 3, ry - 0.84, 0.5);
    group.add(lip);
  });

  // Subtle architectural backplane grid behind shelf corridor
  const wallGeom = new THREE.PlaneGeometry(railLength + 8, 7.5, 28, 6);
  const wall = new THREE.Mesh(wallGeom, backGridMat);
  wall.position.set(railLength * 0.5 - 3, 0, -1.35);
  group.add(wall);

  return group;
}
