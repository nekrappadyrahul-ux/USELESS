import * as THREE from 'three';

export interface VaultLightingRig {
  group: THREE.Group;
  spotlightP1: THREE.SpotLight;
  updateSpotlightTarget: (x: number, y: number, z: number) => void;
}

export function createVaultLighting(): VaultLightingRig {
  const group = new THREE.Group();

  const ambient = new THREE.AmbientLight(0xd9e8df, 0.9);
  group.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(3.5, 5.5, 6.5);
  group.add(keyLight);

  const limeRim = new THREE.DirectionalLight(0xc5ff00, 0.85);
  limeRim.position.set(-5.0, 2.0, -4.5);
  group.add(limeRim);

  const emeraldFill = new THREE.PointLight(0xa3e635, 0.95, 22);
  emeraldFill.position.set(0, -1.5, 3.5);
  group.add(emeraldFill);

  const spotlightP1 = new THREE.SpotLight(0xc5ff00, 4.2, 14, Math.PI * 0.24, 0.55, 1.2);
  spotlightP1.position.set(0, 3.8, 3.2);
  group.add(spotlightP1);
  group.add(spotlightP1.target);

  const updateSpotlightTarget = (x: number, y: number, z: number) => {
    spotlightP1.position.set(x, y + 3.2, z + 2.8);
    spotlightP1.target.position.set(x, y, z);
    spotlightP1.target.updateMatrixWorld();
  };

  return { group, spotlightP1, updateSpotlightTarget };
}
