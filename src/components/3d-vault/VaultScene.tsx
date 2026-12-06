import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { Product } from '../../data/products';
import { HoveredSlotInfo, ShelfLayoutResult } from './vault.types';
import { createVaultLighting } from './VaultLighting';
import { buildVaultShelves } from './VaultShelf';
import { createVaultProductNode, VaultItemNode } from './VaultProduct';

interface VaultSceneProps {
  layout: ShelfLayoutResult;
  inspectedId: string | null;
  scrollSmoothRef: React.MutableRefObject<number>;
  scrollTargetRef: React.MutableRefObject<number>;
  inspectRotRef: React.MutableRefObject<{ yaw: number; pitch: number }>;
  movedDistRef: React.MutableRefObject<number>;
  onHoverItem: (info: HoveredSlotInfo | null) => void;
  onSelectProduct: (product: Product) => void;
  onWebGLFailure: () => void;
}

export const VaultScene: React.FC<VaultSceneProps> = ({
  layout,
  inspectedId,
  scrollSmoothRef,
  scrollTargetRef,
  inspectRotRef,
  movedDistRef,
  onHoverItem,
  onSelectProduct,
  onWebGLFailure,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const inspectedIdRef = useRef(inspectedId);
  inspectedIdRef.current = inspectedId;

  const [inViewport, setInViewport] = useState(false);

  // Lifecycle discipline: mount WebGL canvas only when near/in viewport
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInViewport(entry.isIntersecting);
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Camera zoom tween on inspection toggle
  const camOffsetRef = useRef({ x: 0, y: 0, z: 5.8 });
  useEffect(() => {
    if (!inspectedId) {
      gsap.to(camOffsetRef.current, {
        x: scrollSmoothRef.current,
        y: 0,
        z: 5.8,
        duration: 0.75,
        ease: 'expo.inOut',
      });
      return;
    }
    const targetSlot = layout.slots.find((s) => s.product.id === inspectedId);
    if (!targetSlot) return;

    scrollTargetRef.current = targetSlot.x;
    gsap.to(camOffsetRef.current, {
      x: targetSlot.x,
      y: targetSlot.y,
      z: targetSlot.z + 2.55,
      duration: 0.8,
      ease: 'expo.inOut',
    });
  }, [inspectedId, layout.slots, scrollSmoothRef, scrollTargetRef]);

  useEffect(() => {
    if (!inViewport) return;
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLFailure();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 60);
    camera.position.set(scrollSmoothRef.current, 0, 5.8);

    const lighting = createVaultLighting();
    scene.add(lighting.group);

    const shelfWidth = Math.max(12, layout.maxScrollX + 8);
    const shelvesGroup = buildVaultShelves(layout.rowYs, shelfWidth);
    scene.add(shelvesGroup);

    const itemsGroup = new THREE.Group();
    const nodes: VaultItemNode[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    layout.slots.forEach((slot) => {
      const node = createVaultProductNode(
        slot.product,
        slot.x,
        slot.y,
        slot.z,
        slot.scale
      );
      itemsGroup.add(node.group);
      nodes.push(node);
      hitMeshes.push(node.hitMesh);
      if (slot.product.premium) {
        lighting.updateSpotlightTarget(slot.x, slot.y, slot.z);
      }
    });
    scene.add(itemsGroup);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let hoveredProductId: string | null = null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;

      if (inspectedIdRef.current) {
        hoveredProductId = null;
        onHoverItem(null);
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.vaultProductId as string;
        hoveredProductId = hitId;
        const found = nodes.find((n) => n.product.id === hitId);
        if (found) {
          onHoverItem({
            product: found.product,
            screenX: e.clientX - rect.left,
            screenY: e.clientY - rect.top,
          });
          renderer.domElement.style.cursor = 'pointer';
          return;
        }
      }
      hoveredProductId = null;
      onHoverItem(null);
      renderer.domElement.style.cursor = 'grab';
    };

    const onClick = (e: MouseEvent) => {
      if (movedDistRef.current > 8) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.vaultProductId as string;
        const found = nodes.find((n) => n.product.id === hitId);
        if (found) {
          onSelectProduct(found.product);
        }
      }
    };

    const onPointerLeave = () => {
      hoveredProductId = null;
      onHoverItem(null);
    };

    const onResize = () => {
      if (!host) return;
      const nw = Math.max(1, host.clientWidth);
      const nh = Math.max(1, host.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(animate);
        return;
      }

      const elapsed = clock.getElapsedTime();

      // Smooth shelf walk damping when not inspecting
      if (!inspectedIdRef.current) {
        scrollSmoothRef.current +=
          (scrollTargetRef.current - scrollSmoothRef.current) * 0.12;
        camOffsetRef.current.x +=
          (scrollSmoothRef.current - camOffsetRef.current.x) * 0.16;
        camOffsetRef.current.y += (0 - camOffsetRef.current.y) * 0.12;
        camOffsetRef.current.z += (5.8 - camOffsetRef.current.z) * 0.12;
      }

      camera.position.set(
        camOffsetRef.current.x,
        camOffsetRef.current.y + 0.15,
        camOffsetRef.current.z
      );
      camera.lookAt(
        camOffsetRef.current.x,
        camOffsetRef.current.y,
        0
      );

      // Animate nodes: hover lift, gentle idle float, or inspection tilt clamping
      nodes.forEach((node, idx) => {
        const isInspected = inspectedIdRef.current === node.product.id;
        const isHovered = hoveredProductId === node.product.id;

        const targetY =
          node.baseY +
          (isHovered && !inspectedIdRef.current ? 0.12 : 0) +
          Math.sin(elapsed * 1.4 + idx * 0.6) * 0.025;
        node.group.position.y += (targetY - node.group.position.y) * 0.15;

        const targetZ = isInspected
          ? node.baseZ + 0.42
          : isHovered
          ? node.baseZ + 0.18
          : node.baseZ;
        node.group.position.z += (targetZ - node.group.position.z) * 0.15;

        const targetScale =
          node.baseScale * (isInspected ? 1.12 : isHovered ? 1.06 : 1.0);
        const nextS = THREE.MathUtils.lerp(
          node.group.scale.x,
          targetScale,
          0.14
        );
        node.group.scale.setScalar(nextS);

        if (isInspected) {
          // Real photo 2.5D relief clamps strictly to ±35° yaw / ±20° pitch
          const maxYaw = THREE.MathUtils.degToRad(35);
          const maxPitch = THREE.MathUtils.degToRad(20);
          const yaw = node.isRealRelief
            ? THREE.MathUtils.clamp(inspectRotRef.current.yaw, -maxYaw, maxYaw)
            : inspectRotRef.current.yaw;
          const pitch = node.isRealRelief
            ? THREE.MathUtils.clamp(
                inspectRotRef.current.pitch,
                -maxPitch,
                maxPitch
              )
            : inspectRotRef.current.pitch;

          node.group.rotation.y += (yaw - node.group.rotation.y) * 0.18;
          node.group.rotation.x += (pitch - node.group.rotation.x) * 0.18;
        } else {
          const idleYaw = node.isRealRelief
            ? Math.sin(elapsed * 0.7 + idx * 0.5) * 0.14
            : elapsed * 0.45 + idx * 0.4;
          node.group.rotation.y += (idleYaw - node.group.rotation.y) * 0.08;
          node.group.rotation.x += (0 - node.group.rotation.x) * 0.08;
        }
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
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
  }, [
    inViewport,
    layout,
    onHoverItem,
    onSelectProduct,
    onWebGLFailure,
    inspectRotRef,
    movedDistRef,
    scrollSmoothRef,
    scrollTargetRef,
  ]);

  return (
    <div ref={hostRef} className="relative h-full w-full select-none" />
  );
};
