import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SEASONAL_MARK_ACCENTS, type Season } from '@/utils/season';

interface SeasonalMarkProps {
  season: Season;
  size?: number;
  accent?: string;
}

export default function SeasonalMark({ season, size = 96, accent }: SeasonalMarkProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const resolvedAccent = accent ?? SEASONAL_MARK_ACCENTS[season];

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let raf = 0;
    let disposed = false;
    let hover = false;
    let intensity = 0;
    let t = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.z = 5.5;

    // Without WebGL the renderer throws; leave the mark empty instead of taking the page down.
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(2, 3, 4);
    scene.add(dirLight);

    const disposables: Array<{ dispose: () => void }> = [];
    const group = new THREE.Group();
    scene.add(group);

    let sunMat: THREE.MeshStandardMaterial | undefined;

    const makeMaterial = (emissive = false) => {
      const mat = new THREE.MeshStandardMaterial({
        color: resolvedAccent,
        roughness: emissive ? 0.35 : 0.45,
        metalness: emissive ? 0 : 0.15,
        ...(emissive ? { emissive: new THREE.Color(resolvedAccent), emissiveIntensity: 0.45 } : {}),
      });
      disposables.push(mat);
      return mat;
    };

    const addDisposableGeometry = <G extends THREE.BufferGeometry>(geo: G): G => {
      disposables.push(geo);
      return geo;
    };

    const buildWinter = () => {
      const mat = makeMaterial();
      for (let i = 0; i < 6; i++) {
        const arm = new THREE.Group();
        const main = new THREE.Mesh(addDisposableGeometry(new THREE.CylinderGeometry(0.045, 0.045, 1.7, 8)), mat);
        main.position.y = 0.85;
        arm.add(main);
        ([[1.33, 0.5], [0.88, 0.42]] as const).forEach(([y, len]) => {
          [-1, 1].forEach((s) => {
            const b = new THREE.Mesh(addDisposableGeometry(new THREE.CylinderGeometry(0.032, 0.032, len, 8)), mat);
            b.position.set(s * len * 0.35, y, 0);
            b.rotation.z = -s * 0.785;
            arm.add(b);
          });
        });
        arm.rotation.z = (i * Math.PI) / 3;
        group.add(arm);
      }
      group.add(new THREE.Mesh(addDisposableGeometry(new THREE.IcosahedronGeometry(0.15, 0)), mat));
    };

    const buildSummer = () => {
      const m = new THREE.MeshStandardMaterial({
        color: resolvedAccent,
        emissive: new THREE.Color(resolvedAccent),
        emissiveIntensity: 0.45,
        roughness: 0.35,
      });
      disposables.push(m);
      sunMat = m;
      group.add(new THREE.Mesh(addDisposableGeometry(new THREE.SphereGeometry(0.62, 32, 32)), m));
      const rayMat = makeMaterial();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10;
        const ray = new THREE.Mesh(addDisposableGeometry(new THREE.ConeGeometry(0.07, 0.42, 8)), rayMat);
        ray.position.set(1.15 * Math.cos(a), 1.15 * Math.sin(a), 0);
        ray.rotation.z = a - Math.PI / 2;
        group.add(ray);
      }
    };

    const buildAutumn = () => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 1.1);
      shape.quadraticCurveTo(0.85, 0.15, 0, -1.0);
      shape.quadraticCurveTo(-0.85, 0.15, 0, 1.1);
      const geo = addDisposableGeometry(
        new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 })
      );
      geo.center();
      const mat = makeMaterial();
      const leaf = new THREE.Mesh(geo, mat);
      leaf.position.y = 0.25;
      group.add(leaf);
      const stem = new THREE.Mesh(addDisposableGeometry(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8)), mat);
      stem.position.y = -1.0;
      group.add(stem);
    };

    const buildSpring = () => {
      // sprout: stem + two leaves
      const shape = new THREE.Shape();
      shape.moveTo(0, 1.1);
      shape.quadraticCurveTo(0.85, 0.15, 0, -1.0);
      shape.quadraticCurveTo(-0.85, 0.15, 0, 1.1);
      const geo = addDisposableGeometry(
        new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 })
      );
      geo.center();
      const mat = makeMaterial();
      [-1, 1].forEach((s) => {
        const leaf = new THREE.Mesh(geo, mat);
        leaf.scale.setScalar(0.6);
        leaf.position.set(s * 0.5, 0.45, 0);
        leaf.rotation.z = -s * 0.8;
        group.add(leaf);
      });
      const stem = new THREE.Mesh(addDisposableGeometry(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8)), mat);
      stem.position.y = -0.55;
      group.add(stem);
    };

    switch (season) {
      case 'winter':
        buildWinter();
        break;
      case 'summer':
        buildSummer();
        break;
      case 'autumn':
        buildAutumn();
        break;
      default:
        buildSpring();
        break;
    }

    const onEnter = () => { hover = true; };
    const onLeave = () => { hover = false; };
    mount.addEventListener('mouseenter', onEnter);
    mount.addEventListener('mouseleave', onLeave);

    const tick = () => {
      if (disposed) return;
      t += 0.016;
      intensity += ((hover ? 1 : 0) - intensity) * 0.08;
      const k = intensity;

      if (season === 'winter') {
        group.rotation.z -= 0.003 + 0.04 * k;
        group.rotation.x = 0.06 * Math.sin(t * 0.4);
        group.rotation.y = 0.08 * Math.sin(t * 0.3);
      } else if (season === 'summer') {
        group.rotation.z += 0.002 + 0.01 * k;
        group.rotation.y = 0.35 * Math.sin(t * 0.35);
        group.scale.setScalar(1 + 0.06 * k * (1 + 0.4 * Math.sin(t * 3)));
        if (sunMat) sunMat.emissiveIntensity = 0.45 + 0.95 * k;
      } else if (season === 'autumn') {
        const amp = 0.12 + 0.3 * k;
        group.rotation.z = amp * Math.sin(t * (1.2 + k));
        group.rotation.y = 0.3 * Math.sin(t * 0.5);
      } else {
        group.rotation.z = (0.08 + 0.2 * k) * Math.sin(t * 1.4);
        group.rotation.y = 0.5 * Math.sin(t * 0.5);
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      mount.removeEventListener('mouseenter', onEnter);
      mount.removeEventListener('mouseleave', onLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [season, resolvedAccent, size]);

  return <div ref={mountRef} style={{ width: size, height: size, lineHeight: 0, cursor: 'pointer' }} aria-hidden="true" />;
}
