import React, { useState, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

interface HumanSliderProps {
  measurements?: {
    shoulderWidth: string;
    waistCircumference: string;
    hipCircumference: string;
  };
}

const HumanSlider: React.FC<HumanSliderProps> = ({ measurements }) => {
  const [sliderValue, setSliderValue] = useState(50);
  const mountRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<THREE.Plane | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // --- SCENE SETUP ---
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    
    // Front-facing static camera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.8, 5.5); // Eye level, front view
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.localClippingEnabled = true;
    // Enable shadow map for muscle definition
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.SoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);

    // --- LIGHTING ---
    // Strong top-down light to accentuate muscles (Rembrandt style)
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(2, 5, 3);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xbfdbfe, 0.5); // Blueish fill
    fillLight.position.set(-2, 1, 3);
    scene.add(fillLight);
    
    const rimLight = new THREE.SpotLight(0x22d3ee, 2); // Cyan rim
    rimLight.position.set(0, 3, -5);
    rimLight.lookAt(0, 0, 0);
    scene.add(rimLight);

    // --- CONTROLS (LOCKED/STATIC) ---
    // We remove orbit controls to keep it static as requested.
    // If interaction is needed, we can add them back but with restrictions.
    // For now, static means fixed view.

    // --- GEOMETRY CONSTRUCTION (Muscular T-Pose) ---
    const materialSolid = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, // Light grey/white like the image
      roughness: 0.3,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });

    const materialWireframe = new THREE.MeshBasicMaterial({
      color: 0x22d3ee, // Cyan
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    });

    const humanGroup = new THREE.Group();

    // Helper to create symmetric parts
    const createSymmetricPart = (geometry: THREE.BufferGeometry, x: number, y: number, z: number, rotZ: number = 0, scale: number[] = [1,1,1]) => {
      const left = new THREE.Mesh(geometry, materialSolid);
      left.position.set(-x, y, z);
      left.rotation.z = rotZ;
      left.scale.set(...scale);
      left.castShadow = true;
      left.receiveShadow = true;

      const right = new THREE.Mesh(geometry, materialSolid);
      right.position.set(x, y, z);
      right.rotation.z = -rotZ; // Mirror rotation
      right.scale.set(...scale);
      right.castShadow = true;
      right.receiveShadow = true;

      return [left, right];
    };

    // 1. HEAD & NECK
    const headGeo = new THREE.SphereGeometry(0.22, 32, 32);
    headGeo.scale(0.85, 1.1, 1); // Oval head
    const head = new THREE.Mesh(headGeo, materialSolid);
    head.position.y = 1.65;
    head.castShadow = true;
    humanGroup.add(head);

    const neckGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.3, 16);
    const neck = new THREE.Mesh(neckGeo, materialSolid);
    neck.position.y = 1.45;
    humanGroup.add(neck);

    // 2. TORSO (Muscular)
    // Upper Chest (Trapezoidal shape)
    const chestGeo = new THREE.CylinderGeometry(0.45, 0.35, 0.6, 16); // Tapers down
    const chest = new THREE.Mesh(chestGeo, materialSolid);
    chest.position.y = 1.1;
    chest.scale.set(1, 1, 0.8); // Flatten slightly
    chest.castShadow = true;
    humanGroup.add(chest);

    // Pectorals (Flattened spheres)
    const pecGeo = new THREE.SphereGeometry(0.24, 24, 24);
    pecGeo.scale(1, 0.8, 0.5);
    const [leftPec, rightPec] = createSymmetricPart(pecGeo, 0.18, 1.15, 0.22, 0.2);
    humanGroup.add(leftPec, rightPec);

    // Abs/Midsection
    const absGeo = new THREE.CylinderGeometry(0.33, 0.30, 0.5, 16);
    const abs = new THREE.Mesh(absGeo, materialSolid);
    abs.position.y = 0.6;
    abs.scale.set(1, 1, 0.8);
    humanGroup.add(abs);

    // Hips/Pelvis
    const hipGeo = new THREE.CylinderGeometry(0.30, 0.32, 0.35, 16);
    const hips = new THREE.Mesh(hipGeo, materialSolid);
    hips.position.y = 0.2;
    hips.scale.set(1, 1, 0.85);
    humanGroup.add(hips);

    // 3. ARMS (T-Pose)
    // Shoulders (Deltoids)
    const deltGeo = new THREE.SphereGeometry(0.23, 24, 24);
    const [leftDelt, rightDelt] = createSymmetricPart(deltGeo, 0.55, 1.25, 0);
    humanGroup.add(leftDelt, rightDelt);

    // Upper Arm (Biceps/Triceps)
    const armGeo = new THREE.CylinderGeometry(0.14, 0.12, 0.6, 16);
    const [leftArm, rightArm] = createSymmetricPart(armGeo, 0.9, 1.25, 0, Math.PI / 2);
    humanGroup.add(leftArm, rightArm);

    // Elbows
    const elbowGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const [leftElbow, rightElbow] = createSymmetricPart(elbowGeo, 1.25, 1.25, 0);
    humanGroup.add(leftElbow, rightElbow);

    // Forearms
    const forearmGeo = new THREE.CylinderGeometry(0.12, 0.09, 0.6, 16);
    const [leftFore, rightFore] = createSymmetricPart(forearmGeo, 1.6, 1.25, 0, Math.PI / 2);
    humanGroup.add(leftFore, rightFore);

    // 4. LEGS
    // Thighs (Quads) - Tapered
    const thighGeo = new THREE.CylinderGeometry(0.21, 0.15, 0.9, 16);
    const [leftThigh, rightThigh] = createSymmetricPart(thighGeo, 0.22, -0.35, 0, 0.05);
    humanGroup.add(leftThigh, rightThigh);

    // Knees
    const kneeGeo = new THREE.SphereGeometry(0.16, 24, 24);
    const [leftKnee, rightKnee] = createSymmetricPart(kneeGeo, 0.24, -0.85, 0);
    humanGroup.add(leftKnee, rightKnee);

    // Calves
    const calfGeo = new THREE.CylinderGeometry(0.15, 0.10, 0.8, 16);
    // Slightly push calves back for anatomy
    const leftCalf = new THREE.Mesh(calfGeo, materialSolid);
    leftCalf.position.set(-0.24, -1.3, -0.05);
    leftCalf.rotation.z = 0.02;
    
    const rightCalf = new THREE.Mesh(calfGeo, materialSolid);
    rightCalf.position.set(0.24, -1.3, -0.05);
    rightCalf.rotation.z = -0.02;

    humanGroup.add(leftCalf, rightCalf);

    // Feet
    const footGeo = new THREE.BoxGeometry(0.15, 0.1, 0.35);
    const leftFoot = new THREE.Mesh(footGeo, materialSolid);
    leftFoot.position.set(-0.28, -1.75, 0.1);
    
    const rightFoot = new THREE.Mesh(footGeo, materialSolid);
    rightFoot.position.set(0.28, -1.75, 0.1);
    
    humanGroup.add(leftFoot, rightFoot);

    // Center the figure
    humanGroup.position.y = -0.1;

    // --- CLIPPING LOGIC ---
    const clippingPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
    planeRef.current = clippingPlane;

    const wireframeGroup = humanGroup.clone();

    humanGroup.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = materialSolid.clone();
        child.material.clippingPlanes = [clippingPlane];
      }
    });

    wireframeGroup.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = materialWireframe;
      }
    });

    scene.add(wireframeGroup);
    scene.add(humanGroup);

    // --- ANIMATION ---
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update Clipping
  useEffect(() => {
    if (planeRef.current) {
      // Map 0-100 to world coordinates x = -2.5 to 2.5 (wider for arms)
      // Slider 100 => constant = 3 (Solid visible)
      // Slider 0 => constant = -3 (Wireframe visible)
      planeRef.current.constant = (sliderValue / 100) * 6 - 3; 
    }
  }, [sliderValue]);

  return (
    <div className="relative w-full max-w-[500px] mx-auto h-[500px] select-none flex flex-col items-center group">
      
      {/* 3D Viewport */}
      <div 
        ref={mountRef} 
        className="w-full h-full z-10"
      ></div>

      {/* Measurement Overlays - Aligned to the new geometry positions */}
      <div className="absolute inset-0 pointer-events-none z-0">
         {/* Shoulder Line */}
         <div className="absolute top-[28%] w-full flex justify-center animate-pulse">
            <div className="w-[60%] border-t border-dashed border-cyan-400/50 relative flex justify-between items-center">
                <div className="w-2 h-2 rounded-full bg-cyan-400 -mt-1 shadow-[0_0_10px_rgba(34,211,238,1)]"></div>
                <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-[10px] font-bold text-cyan-300 bg-slate-900/90 px-2 py-1 rounded border border-cyan-500/30 whitespace-nowrap">
                  SHOULDER {measurements?.shoulderWidth ? `| ${measurements.shoulderWidth}` : ''}
                </span>
                <div className="w-2 h-2 rounded-full bg-cyan-400 -mt-1 shadow-[0_0_10px_rgba(34,211,238,1)]"></div>
            </div>
         </div>

         {/* Waist Line */}
         <div className="absolute top-[48%] w-full flex justify-center animate-pulse delay-75">
             <div className="w-[18%] border-t border-dashed border-cyan-400/50 relative flex justify-between items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 -mt-[3px]"></div>
                <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-[10px] font-bold text-cyan-300 bg-slate-900/90 px-2 py-1 rounded border border-cyan-500/30 whitespace-nowrap">
                  WAIST {measurements?.waistCircumference ? `| ${measurements.waistCircumference}` : ''}
                </span>
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 -mt-[3px]"></div>
            </div>
         </div>

         {/* Hip Line */}
         <div className="absolute top-[56%] w-full flex justify-center animate-pulse delay-150">
             <div className="w-[20%] border-t border-dashed border-cyan-400/50 relative flex justify-between items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 -mt-[3px]"></div>
                <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-[10px] font-bold text-cyan-300 bg-slate-900/90 px-2 py-1 rounded border border-cyan-500/30 whitespace-nowrap">
                  HIP {measurements?.hipCircumference ? `| ${measurements.hipCircumference}` : ''}
                </span>
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 -mt-[3px]"></div>
            </div>
         </div>
      </div>

      {/* Slider Controls */}
      <div className="absolute top-0 bottom-0 w-full z-20 pointer-events-none">
        <div 
            className="absolute top-0 bottom-0 w-[2px] bg-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-all pointer-events-none" 
            style={{ left: `${sliderValue}%` }}
        >
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-slate-900/80 border border-cyan-400 rounded-full flex items-center justify-center backdrop-blur-sm cursor-ew-resize pointer-events-auto hover:bg-cyan-500/20 transition-colors">
                <div className="flex gap-0.5">
                    <div className="w-0.5 h-3 bg-cyan-400"></div>
                    <div className="w-0.5 h-3 bg-cyan-400"></div>
                </div>
            </div>
        </div>
      </div>

      {/* Actual Input Range */}
      <input 
          type="range" 
          min="0" 
          max="100" 
          value={sliderValue} 
          onChange={(e) => setSliderValue(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-col-resize z-30"
          title="Slide to reveal wireframe"
      />

      <div className="absolute bottom-2 flex justify-between w-full px-6 text-[10px] tracking-[0.2em] text-cyan-500/40 font-mono z-10 pointer-events-none uppercase">
        <span>Structure</span>
        <span>Surface</span>
      </div>
    </div>
  );
};

export default HumanSlider;