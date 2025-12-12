import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

const MODEL_PATH = '/simulation/avatars/body.obj';

/**
 * Lightweight Three.js canvas that loads the DermQuest humanoid OBJ,
 * auto-rotates it, and provides a clean fallback while loading.
 */
interface AnatomyViewerProps {
  showScan?: boolean;
}

export function AnatomyViewer({ showScan = true }: AnatomyViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [modelReady, setModelReady] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      32,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    );
    camera.position.set(0, 1.5, 5.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xffffff, 1.05);
    key.position.set(4, 6, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9fb7ff, 0.65);
    rim.position.set(-3.5, 4, -5);
    scene.add(rim);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.8;
    controls.minDistance = 2.3;
    controls.maxDistance = 7.2;
    controls.target.set(0, 1.2, 0);

    // Model loader
    const loader = new OBJLoader();
    loader.load(
      MODEL_PATH,
      (obj) => {
        obj.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            // Softer ceramic look with a faint sheen
            (child as THREE.Mesh).material = new THREE.MeshStandardMaterial({
              color: 0xe8ecf5,
              metalness: 0.18,
              roughness: 0.55,
            });
          }
        });

        // Scale + center
        const initialBox = new THREE.Box3().setFromObject(obj);
        const initialSize = initialBox.getSize(new THREE.Vector3());
        const scale = 3.6 / initialSize.y;
        obj.scale.setScalar(scale);
        let box = new THREE.Box3().setFromObject(obj);
        const center = box.getCenter(new THREE.Vector3());
        obj.position.sub(center);
        box = new THREE.Box3().setFromObject(obj);
        obj.rotation.y = Math.PI;

        scene.add(obj);
        setModelReady(true);
      },
      undefined,
      () => {
        setModelReady(true);
      },
    );

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    const animate = () => {
      controls.update();
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-[520px] w-full overflow-hidden rounded-[28px] bg-gradient-to-b from-[rgba(8,10,18,0.3)] via-[rgba(8,10,18,0.05)] to-[rgba(5,7,13,0.8)] shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
      <div className="absolute -inset-16 bg-[radial-gradient(circle_at_20%_20%,rgba(255,191,71,0.18),transparent_35%),radial-gradient(circle_at_80%_30%,rgba(68,223,255,0.14),transparent_35%)] blur-3xl" />
      <div ref={mountRef} className="absolute inset-0" />
      {showScan && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="scanner-line" />
        </div>
      )}
      {!modelReady && (
        <div className="absolute inset-0 grid place-items-center text-xs uppercase tracking-[0.3em] text-slate-400/70 backdrop-blur-sm">
          Loading anatomy mesh…
        </div>
      )}
      <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold tracking-wide text-white/80 backdrop-blur-md">
        Auto-rotate enabled
      </div>
    </div>
  );
}

export default AnatomyViewer;
