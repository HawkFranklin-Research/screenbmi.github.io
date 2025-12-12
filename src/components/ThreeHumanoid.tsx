

import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
// @ts-ignore
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
// @ts-ignore
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

interface ThreeHumanoidProps {
    className?: string;
    onLoad?: () => void;
}

const ThreeHumanoid: React.FC<ThreeHumanoidProps> = ({ className, onLoad }) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const animationFrameId = useRef<number | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const groupRef = useRef<THREE.Group>(new THREE.Group());

    useEffect(() => {
        if (!mountRef.current) return;

        // --- Setup ---
        const width = mountRef.current.clientWidth;
        const height = mountRef.current.clientHeight;

        const scene = new THREE.Scene();
        sceneRef.current = scene;

        // Background - Dark Gradient or plain dark
        scene.background = new THREE.Color(0x020617); // Slate 950
        // Add some fog for depth
        scene.fog = new THREE.FogExp2(0x020617, 0.015);

        // --- Camera & Renderer ---
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
        camera.position.set(0, 0, 4); // Adjusted for typical Avatar sizes
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        mountRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // --- Controls ---
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.enableZoom = true;
        controls.enablePan = false;
        controls.minDistance = 2;
        controls.maxDistance = 8;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.0;
        controlsRef.current = controls;

        // --- Lights ---
        // Premium Studio Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
        scene.add(ambientLight);

        const spotLight = new THREE.SpotLight(0x22d3ee, 5); // Cyan
        spotLight.position.set(5, 5, 5);
        scene.add(spotLight);

        const rimLight = new THREE.SpotLight(0xa855f7, 5); // Purple
        rimLight.position.set(-5, 0, -5);
        scene.add(rimLight);

        scene.add(groupRef.current);

        // --- Load Model ---
        const objLoader = new OBJLoader();
        objLoader.load(
            '/body.obj', // Use absolute path from public root
            (object) => {
                // Determine Bounds to center model
                const box = new THREE.Box3().setFromObject(object);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());
                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = 2.0 / maxDim; // Scale to fit nicely

                object.scale.multiplyScalar(scale);
                object.position.sub(center.multiplyScalar(scale)); // Center it

                // Apply Premium Material (Glossy Dark + Wireframe overlay)
                const material = new THREE.MeshPhysicalMaterial({
                    color: 0x0f172a, // Slate 900
                    metalness: 0.9,
                    roughness: 0.2,
                    clearcoat: 1.0,
                    clearcoatRoughness: 0.1,
                    emissive: 0x000000,
                });

                const wireframeMaterial = new THREE.LineBasicMaterial({
                    color: 0x38bdf8, // Sky 400
                    transparent: true,
                    opacity: 0.1,
                });

                object.traverse((child) => {
                    if ((child as THREE.Mesh).isMesh) {
                        const mesh = child as THREE.Mesh;
                        mesh.material = material;

                        // Add wireframe clone for "Tech" look
                        const wireframe = new THREE.WireframeGeometry(mesh.geometry);
                        const line = new THREE.LineSegments(wireframe, wireframeMaterial);
                        mesh.add(line);
                    }
                });

                groupRef.current.add(object);

                if (onLoad) onLoad();
            },
            undefined,
            (error) => console.error('Error loading 3D model:', error)
        );

        // --- Animation Loop ---
        const animate = () => {
            animationFrameId.current = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        // --- Resize Handler ---
        const handleResize = () => {
            if (!mountRef.current) return;
            const newWidth = mountRef.current.clientWidth;
            const newHeight = mountRef.current.clientHeight;

            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(newWidth, newHeight);
        };
        window.addEventListener('resize', handleResize);

        // --- Cleanup ---
        return () => {
            window.removeEventListener('resize', handleResize);
            if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
            if (mountRef.current && renderer.domElement) {
                mountRef.current.removeChild(renderer.domElement);
            }
            // Dispose geometries/materials ideally
        };
    }, []);

    return <div ref={mountRef} className={`w-full h-full ${className}`} />;
};

export default ThreeHumanoid;
