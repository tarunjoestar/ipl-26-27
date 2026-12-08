import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { assetUrl } from '../utils/assetUrl';

const Trophy3D = ({ modelUrl = assetUrl('/ipl-trophy.glb'), fallbackImg = assetUrl('/ipl_trophy.png') }) => {
  const containerRef = useRef(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let scene;
    let camera;
    let pmremGenerator;
    let envRT;
    let animFrameId;
    let isDisposed = false;

    const pointer = { x: 0, y: 0 };
    const drag = { active: false, lastX: 0, lastY: 0, offsetYaw: 0, offsetPitch: 0 };

    try {
      const width = container.clientWidth || 420;
      const height = container.clientHeight || 420;

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.cursor = 'grab';

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
      camera.position.set(0, 0, 4.6);

      // Studio environment reflections so metallic gold/chrome GLB materials shine
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.2);
      keyLight.position.set(3.5, 5, 4.5);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xd9ff70, 1.1);
      rimLight.position.set(-4, 2.5, -3);
      scene.add(rimLight);

      const pivot = new THREE.Group();
      scene.add(pivot);

      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          if (isDisposed) return;
          const model = gltf.scene;

          // Center & normalize scale using bounding sphere so top & bottom never clip when rotating
          const box = new THREE.Box3().setFromObject(model);
          const center = new THREE.Vector3();
          const sphere = new THREE.Sphere();
          box.getCenter(center);
          box.getBoundingSphere(sphere);

          const diameter = sphere.radius * 2 || 1;
          const scale = 2.05 / diameter;

          model.scale.setScalar(scale);
          model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

          pivot.add(model);
        },
        undefined,
        (err) => {
          console.error('Failed to load GLB trophy:', err);
          if (!isDisposed) setHasError(true);
        }
      );

      const handleMouseMove = (e) => {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        pointer.x = (e.clientX - cx) / cx;
        pointer.y = (e.clientY - cy) / cy;

        if (drag.active) {
          const dx = e.clientX - drag.lastX;
          const dy = e.clientY - drag.lastY;
          drag.offsetYaw += dx * 0.012;
          drag.offsetPitch = THREE.MathUtils.clamp(drag.offsetPitch + dy * 0.008, -0.5, 0.5);
          drag.lastX = e.clientX;
          drag.lastY = e.clientY;
        }
      };

      const handlePointerDown = (e) => {
        drag.active = true;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        renderer.domElement.style.cursor = 'grabbing';
      };

      const handlePointerUp = () => {
        drag.active = false;
        renderer.domElement.style.cursor = 'grab';
      };

      window.addEventListener('mousemove', handleMouseMove);
      renderer.domElement.addEventListener('pointerdown', handlePointerDown);
      window.addEventListener('pointerup', handlePointerUp);

      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0 && renderer && camera) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        }
      });
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      const animate = () => {
        if (isDisposed) return;
        animFrameId = requestAnimationFrame(animate);

        const t = clock.getElapsedTime();
        // Smooth turntable + cursor look (aligned with hero baseline)
        const targetYaw = Math.sin(t * 0.55) * 0.35 + pointer.x * 0.45 + drag.offsetYaw;
        const targetPitch = 0.04 + pointer.y * 0.18 + drag.offsetPitch;

        pivot.rotation.y += (targetYaw - pivot.rotation.y) * 0.08;
        pivot.rotation.x += (targetPitch - pivot.rotation.x) * 0.08;
        pivot.position.y = Math.sin(t * 1.8) * 0.035;

        renderer.render(scene, camera);
      };
      animate();

      return () => {
        isDisposed = true;
        cancelAnimationFrame(animFrameId);
        resizeObserver.disconnect();
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('pointerup', handlePointerUp);
        if (renderer?.domElement) {
          renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
        }
        envRT?.dispose();
        pmremGenerator?.dispose();
        renderer?.dispose();
      };
    } catch (err) {
      console.error('WebGL init failed:', err);
      setHasError(true);
    }
  }, [modelUrl]);

  if (hasError) {
    return (
      <img
        src={fallbackImg}
        alt="TATA IPL Trophy"
        style={{
          width: 'clamp(220px, 28vw, 370px)',
          height: 'auto',
          objectFit: 'contain',
          filter: 'drop-shadow(0 24px 28px rgba(0, 0, 0, 0.45))',
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D TATA IPL Trophy"
      style={{
        width: 'clamp(230px, 25vw, 340px)',
        height: 'clamp(255px, 28vw, 370px)',
        filter: 'drop-shadow(0 20px 24px rgba(0, 0, 0, 0.40))',
      }}
    />
  );
};

export default Trophy3D;
