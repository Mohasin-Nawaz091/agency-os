'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type SculptureArt =
  | 'network'
  | 'timeline'
  | 'layers'
  | 'shield'
  | 'cursor'
  | 'design'
  | 'lock'
  | 'envelope';

export type PosterTone = 'violet' | 'dark' | 'light';

function isMotionPaused(): boolean {
  if (typeof window === 'undefined') return true;
  return document.documentElement.dataset.motion === 'paused';
}

/**
 * Procedural RoundedBoxGeometry matching school.axrok.com's bevelled 3D primitives.
 */
class RoundedBoxGeometry extends THREE.BoxGeometry {
  constructor(width = 1, height = 1, depth = 1, segments = 3, radius = 0.12) {
    const segs = segments * 2 + 1;
    const r = Math.min(width / 2, height / 2, depth / 2, radius);
    super(1, 1, 1, segs, segs, segs);

    if (segs === 1) return;
    const nonIndexed = this.toNonIndexed();
    this.index = null;
    this.attributes.position = nonIndexed.attributes.position;
    this.attributes.normal = nonIndexed.attributes.normal;

    const pos = this.attributes.position.array as Float32Array;
    const norm = this.attributes.normal.array as Float32Array;
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    const half = new THREE.Vector3(width, height, depth).divideScalar(2).subScalar(r);
    const step = 0.5 / segs;

    for (let i = 0; i < pos.length; i += 3) {
      v.fromArray(pos, i);
      n.copy(v);
      n.x -= Math.sign(n.x) * step;
      n.y -= Math.sign(n.y) * step;
      n.z -= Math.sign(n.z) * step;
      n.normalize();

      pos[i] = half.x * Math.sign(v.x) + n.x * r;
      pos[i + 1] = half.y * Math.sign(v.y) + n.y * r;
      pos[i + 2] = half.z * Math.sign(v.z) + n.z * r;

      norm[i] = n.x;
      norm[i + 1] = n.y;
      norm[i + 2] = n.z;
    }
  }
}

/**
 * Lightweight studio lighting + PMREM reflection room matching school.axrok.com.
 */
function setupStudioEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const envScene = new THREE.Scene();
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const roomMesh = new THREE.Mesh(
    boxGeo,
    new THREE.MeshStandardMaterial({ color: 0x161426, side: THREE.BackSide })
  );
  roomMesh.scale.set(30, 28, 28);
  envScene.add(roomMesh);

  const makePanel = (intensity: number, x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    const panel = new THREE.Mesh(
      boxGeo,
      new THREE.MeshStandardMaterial({
        color: 0x000000,
        emissive: 0xffffff,
        emissiveIntensity: intensity,
      })
    );
    panel.position.set(x, y, z);
    panel.scale.set(sx, sy, sz);
    envScene.add(panel);
  };

  makePanel(45, -14, 12, 8, 0.2, 3, 3);
  makePanel(35, 13, 10, -4, 0.2, 4, 5);
  makePanel(70, 0, 16, 2, 2, 0.2, 2);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();
  boxGeo.dispose();

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.position.set(3, 5, 6);
  const rimLight = new THREE.DirectionalLight(0x7a66ff, 4.0);
  rimLight.position.set(-6, 1, -3);
  const fillLight = new THREE.PointLight(0xc9c6ff, 14, 30);
  fillLight.position.set(4, -2, 3);

  scene.add(keyLight, rimLight, fillLight);
}

function makeMat(color: number, extra: THREE.MeshPhysicalMaterialParameters = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.26,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.18,
    ...extra,
  });
}

export function buildSculpture(art: SculptureArt): THREE.Group {
  const mats = {
    violet: makeMat(0x4026ec),
    lavender: makeMat(0xc9c6ff),
    white: makeMat(0xffffff, { roughness: 0.34, metalness: 0 }),
    ink: makeMat(0x1c1d29, { metalness: 0.5 }),
    glass: makeMat(0x8f82ff, {
      transmission: 0.82,
      transparent: true,
      opacity: 0.92,
      thickness: 0.8,
      roughness: 0.12,
      metalness: 0,
    }),
  };

  const group = new THREE.Group();
  const addMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    rz = 0
  ) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.z = rz;
    group.add(mesh);
    return mesh;
  };

  const rbox = (w: number, h: number, d: number, r = 0.12) =>
    new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2));

  const barBetween = (
    mat: THREE.Material,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    z: number,
    thick = 0.16
  ) => {
    const len = Math.hypot(x2 - x1, y2 - y1) + thick;
    addMesh(
      rbox(len, thick, thick, thick / 2),
      mat,
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      z,
      Math.atan2(y2 - y1, x2 - x1)
    );
  };

  const extrudePoly = (pts: Array<[number, number]>, depth: number) => {
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSize: 0.07,
      bevelThickness: 0.07,
      bevelSegments: 3,
    });
    geo.translate(0, 0, -depth / 2);
    return geo;
  };

  switch (art) {
    case 'network': {
      const nodes: Array<[number, number, number]> = [
        [0, 0, 0],
        [-1.45, 0.95, -0.2],
        [1.3, 1.15, 0.3],
        [-1.15, -1.15, 0.4],
        [1.5, -0.7, -0.3],
        [0.15, 1.65, -0.5],
      ];
      nodes.forEach(([x, y, z], idx) => {
        const v = new THREE.Vector3(x, y, z);
        addMesh(
          new THREE.SphereGeometry(idx === 0 ? 0.64 : 0.31, 40, 40),
          idx === 0 ? mats.violet : idx % 2 ? mats.white : mats.lavender,
          x,
          y,
          z
        );
        if (idx > 0) {
          const rod = addMesh(
            new THREE.CylinderGeometry(0.05, 0.05, v.length(), 12),
            mats.lavender,
            x / 2,
            y / 2,
            z / 2
          );
          rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
        }
      });
      break;
    }

    case 'timeline': {
      const rows: Array<Array<[number, number, THREE.Material]>> = [
        [
          [-1.6, 1.7, mats.violet],
          [0.25, 1.1, mats.lavender],
        ],
        [[-0.9, 2.1, mats.white]],
        [
          [-1.6, 0.9, mats.lavender],
          [-0.55, 2.15, mats.violet],
        ],
      ];
      rows.forEach((row, rIdx) =>
        row.forEach(([start, len, mat]) =>
          addMesh(rbox(len, 0.48, 0.42, 0.1), mat, start + len / 2, 0.68 - 0.68 * rIdx)
        )
      );
      addMesh(rbox(0.08, 2.5, 0.08, 0.03), mats.white, 0.15, 0, 0.42);
      addMesh(new THREE.ConeGeometry(0.2, 0.32, 4), mats.white, 0.15, 1.35, 0.42, Math.PI);
      break;
    }

    case 'layers': {
      [mats.ink, mats.violet, mats.glass].forEach((mat, idx) => {
        const plate = addMesh(rbox(2.2, 2.2, 0.24, 0.12), mat, 0, -0.75 + 0.75 * idx);
        plate.rotation.set(-Math.PI / 2.35, 0, Math.PI / 4);
      });
      addMesh(new THREE.SphereGeometry(0.28, 32, 32), mats.white, 0, 1.45);
      break;
    }

    case 'shield': {
      addMesh(
        extrudePoly(
          [
            [0, 1.5],
            [1.25, 1.05],
            [1.15, -0.25],
            [0.65, -1.05],
            [0, -1.55],
            [-0.65, -1.05],
            [-1.15, -0.25],
            [-1.25, 1.05],
          ],
          0.42
        ),
        mats.violet
      );
      barBetween(mats.white, -0.55, 0, -0.12, -0.45, 0.36, 0.24);
      barBetween(mats.white, -0.12, -0.45, 0.65, 0.45, 0.36, 0.24);
      break;
    }

    case 'cursor': {
      const pts: Array<[number, number]> = [
        [-0.8, 1.45],
        [1.05, -0.35],
        [0.2, -0.45],
        [0.7, -1.35],
        [0.15, -1.65],
        [-0.33, -0.75],
        [-0.9, -1.3],
      ];
      addMesh(extrudePoly(pts, 0.44), mats.white, 0.1, 0.1, 0.2);
      addMesh(extrudePoly(pts, 0.3), mats.violet, -0.16, -0.12, -0.34);
      addMesh(new THREE.TorusGeometry(0.42, 0.09, 20, 52), mats.lavender, 1.22, 1.08);
      break;
    }

    case 'design': {
      addMesh(new THREE.SphereGeometry(0.84, 48, 48), mats.violet, -0.75, 0.35);
      const ring = addMesh(new THREE.TorusGeometry(0.72, 0.26, 28, 72), mats.lavender, 0.85, 0.5, -0.2);
      ring.rotation.x = 0.7;
      addMesh(new THREE.ConeGeometry(0.72, 1.3, 48), mats.white, 0.25, -0.75, 0.65, -0.25);
      const cube = addMesh(rbox(0.9, 0.9, 0.9, 0.16), mats.glass, -1.05, -0.9, 0.55, 0.5);
      cube.rotation.y = 0.6;
      break;
    }

    case 'lock': {
      addMesh(rbox(2.3, 1.8, 0.8, 0.28), mats.violet, 0, -0.55);
      addMesh(new THREE.TorusGeometry(0.72, 0.19, 24, 64, Math.PI), mats.white, 0, 0.85);
      addMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.55, 24), mats.white, -0.72, 0.6);
      addMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.55, 24), mats.white, 0.72, 0.6);
      const keyhole = addMesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.12, 24),
        mats.ink,
        0,
        -0.4,
        0.42
      );
      keyhole.rotation.x = Math.PI / 2;
      addMesh(rbox(0.16, 0.45, 0.12, 0.06), mats.ink, 0, -0.72, 0.42);
      break;
    }

    case 'envelope': {
      addMesh(rbox(2.9, 1.9, 0.28, 0.14), mats.white);
      barBetween(mats.violet, -1.3, 0.8, 0, -0.1, 0.2);
      barBetween(mats.violet, 0, -0.1, 1.3, 0.8, 0.2);
      const badge = addMesh(
        new THREE.CylinderGeometry(0.6, 0.6, 0.3, 40),
        mats.violet,
        1.32,
        -0.78,
        0.35
      );
      badge.rotation.x = Math.PI / 2;
      addMesh(rbox(0.15, 0.46, 0.14, 0.07), mats.white, 1.32, -0.68, 0.55);
      addMesh(new THREE.SphereGeometry(0.1, 20, 20), mats.white, 1.32, -1.07, 0.55);
      break;
    }
  }

  return group;
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => m?.dispose());
  });
}

/**
 * Shared WebGL lifecycle hook with ResizeObserver, IntersectionObserver auto-sleep,
 * and normalized pointer parallax tracking.
 */
function useThreeCanvas(
  containerRef: React.RefObject<HTMLDivElement | null>,
  init: (renderer: THREE.WebGLRenderer) => {
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    update?: (elapsed: number, pointer: { x: number; y: number }) => void;
    dispose?: () => void;
  }
) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    el.appendChild(renderer.domElement);

    const ctx = init(renderer);
    const pointer = { x: 0, y: 0 };
    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const renderOnce = () => {
      ctx.update?.(elapsed, pointer);
      renderer.render(ctx.scene, ctx.camera);
    };

    const syncSize = () => {
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || 640;
      if (w > 0 && h > 0) {
        renderer.setSize(w, h);
        ctx.camera.aspect = w / h;
        ctx.camera.updateProjectionMatrix();
        renderOnce();
      }
    };

    syncSize();
    const resizeObs = new ResizeObserver(syncSize);
    resizeObs.observe(el);

    const interObs = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { rootMargin: '120px' }
    );
    interObs.observe(el);

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (isVisible && !isMotionPaused()) {
        elapsed += dt;
        renderOnce();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      interObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      ctx.dispose?.();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// ============================================================================
// 1. HERO 3D WAVE FIELD + TRANSLUCENT HOLOGRAPHIC 3D POLYHEDRA (AIRY BACKGROUND)
// ============================================================================
export type HeroSceneVariant = 'home' | 'workflow' | 'vision' | 'pricing' | 'contact';

export function HeroWaveCanvas({ variant = 'home' }: { variant?: HeroSceneVariant }) {
  const ref = useRef<HTMLDivElement>(null);

  useThreeCanvas(ref, () => {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    // Soft ambient + violet/lavender lights so 3D elements glow brightly with zero dark black shadows
    scene.add(new THREE.AmbientLight(0xc9c6ff, 1.8));
    const pointA = new THREE.PointLight(0x8c78ff, 18, 40);
    pointA.position.set(-6, 4, 6);
    const pointB = new THREE.PointLight(0xc9c6ff, 16, 40);
    pointB.position.set(6, -3, 6);
    scene.add(pointA, pointB);

    // 1. Undulating 9,100-particle GLSL wave floor (airy, luminous, semi-transparent)
    const paletteByVariant: Record<HeroSceneVariant, number> = {
      home: 0x9b8aff,
      workflow: 0x8f7dff,
      vision: 0xb1a4ff,
      pricing: 0x9583ff,
      contact: 0xa497ff,
    };

    const uniforms = {
      time: { value: 0 },
      color: { value: new THREE.Color(paletteByVariant[variant]) },
    };

    const positions = new Float32Array(130 * 70 * 3);
    for (let ix = 0; ix < 130; ix++) {
      for (let iz = 0; iz < 70; iz++) {
        const idx = (ix * 70 + iz) * 3;
        positions[idx] = (ix - 65) * 0.34;
        positions[idx + 1] = -5.1;
        positions[idx + 2] = (iz - 70) * 0.34 + 6.0;
      }
    }

    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const waveMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform float time;
        varying float fade;
        void main() {
          vec3 p = position;
          float wave = sin(p.x * 0.45 + time * 0.88) * cos(p.z * 0.5 + time * 0.6);
          p.y += wave * 0.65;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (23.0 + wave * 14.0) / -mv.z;
          fade = smoothstep(34.0, 10.0, -mv.z) * smoothstep(19.0, 5.5, abs(p.x)) * (0.42 + wave * 0.34);
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        varying float fade;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(color, fade * (1.0 - d * 2.0));
        }
      `,
    });

    const wavePoints = new THREE.Points(waveGeo, waveMat);
    scene.add(wavePoints);

    // 2. Airy, Translucent 3D Wireframe + Soft Holographic Glass Polyhedra on Outer Periphery
    //    Positioned wide & deep (-z) so they NEVER cross in front of or darken the center headline!
    const polyGroup = new THREE.Group();

    const glassViolet = new THREE.MeshPhysicalMaterial({
      color: 0x7a66ff,
      emissive: 0x4026ec,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.22,
      roughness: 0.15,
      metalness: 0.1,
      depthWrite: false,
    });

    const glassLavender = new THREE.MeshPhysicalMaterial({
      color: 0xd8d5ff,
      emissive: 0x7a66ff,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.18,
      roughness: 0.15,
      metalness: 0.1,
      depthWrite: false,
    });

    const specs: Array<{
      geo: THREE.BufferGeometry;
      nx: number; // outer periphery X multiplier (±0.78..0.92 keeps center corridor completely clear)
      y: number;
      z: number;
      edgeColor: number;
      lavender?: boolean;
      hasOrbit?: boolean;
    }> = [
      {
        geo: new THREE.OctahedronGeometry(2.05),
        nx: -0.84,
        y: 1.25,
        z: -3.2,
        edgeColor: 0x8f7dff,
        hasOrbit: true,
      },
      {
        geo: new THREE.IcosahedronGeometry(1.75),
        nx: 0.84,
        y: -0.55,
        z: -2.8,
        edgeColor: 0xc9c6ff,
        lavender: true,
        hasOrbit: true,
      },
      {
        geo: new THREE.OctahedronGeometry(1.05),
        nx: 0.68,
        y: 3.35,
        z: -4.5,
        edgeColor: 0xc9c6ff,
        lavender: true,
      },
      {
        geo: new RoundedBoxGeometry(1.35, 1.35, 1.35, 2, 0.2),
        nx: -0.68,
        y: -2.75,
        z: -3.8,
        edgeColor: 0x9b8aff,
      },
    ];

    const nodes = specs.map((s) => {
      const holder = new THREE.Group();

      // Translucent glowing inner glass core (zero dark shadow!)
      const core = new THREE.Mesh(s.geo, s.lavender ? glassLavender : glassViolet);
      core.scale.setScalar(0.92);
      holder.add(core);

      // Luminous semi-transparent wireframe edges
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(s.geo),
        new THREE.LineBasicMaterial({
          color: s.edgeColor,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
        })
      );
      holder.add(wire);

      if (s.hasOrbit) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(2.45, 0.016, 8, 110),
          new THREE.MeshBasicMaterial({
            color: 0xc9c6ff,
            transparent: true,
            opacity: 0.26,
            blending: THREE.AdditiveBlending,
          })
        );
        ring.rotation.x = 1.15;
        holder.add(ring);
      }

      polyGroup.add(holder);
      return { holder, spec: s };
    });

    scene.add(polyGroup);

    return {
      scene,
      camera,
      update: (t, ptr) => {
        uniforms.time.value = t;

        const vHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * 17.0;
        const hHalf = Math.max(6.2, Math.min(12.2, vHalf * camera.aspect));

        nodes.forEach(({ holder, spec }, idx) => {
          holder.position.set(
            hHalf * spec.nx,
            spec.y + 0.35 * Math.sin(0.6 * t + idx * 2.0),
            spec.z
          );
          holder.rotation.x = 0.13 * t * (idx % 2 ? 1 : -1) + idx;
          holder.rotation.y = 0.19 * t + idx;
        });

        camera.position.x += (1.05 * ptr.x - camera.position.x) * 0.04;
        camera.position.y += (-0.58 * ptr.y - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);
      },
      dispose: () => {
        waveGeo.dispose();
        waveMat.dispose();
        glassViolet.dispose();
        glassLavender.dispose();
        disposeObject(polyGroup);
      },
    };
  });

  return <div ref={ref} className="ax-hero-canvas" aria-hidden="true" />;
}

// ============================================================================
// 2. BENTO 3D SHOWREEL CANVAS (.ax-showreel — Cycling 3D Sculptures + Orbits)
// ============================================================================
function easeBackOut(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function BentoShowreelCanvas() {
  const ref = useRef<HTMLDivElement>(null);

  useThreeCanvas(ref, (renderer) => {
    const scene = new THREE.Scene();
    setupStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0, 11.2);

    const arts: SculptureArt[] = ['network', 'timeline', 'layers', 'design', 'shield', 'cursor'];
    const models = arts.map((art) => {
      const m = buildSculpture(art);
      m.visible = false;
      scene.add(m);
      return m;
    });

    const ringGeo = new THREE.TorusGeometry(2.75, 0.014, 10, 140);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc9c6ff,
      transparent: true,
      opacity: 0.45,
    });
    const ringA = new THREE.Mesh(ringGeo, ringMat);
    const ringB = ringA.clone();
    scene.add(ringA, ringB);

    return {
      scene,
      camera,
      update: (t, ptr) => {
        const cycle = 3.2;
        const idx = Math.floor(t / cycle) % models.length;
        const phase = (t % cycle) / cycle;

        models.forEach((m, i) => {
          m.visible = i === idx;
        });

        const active = models[idx];
        const enter = easeBackOut(Math.min(phase / 0.22, 1));
        const exit = Math.pow(Math.max((phase - 0.86) / 0.14, 0), 3);
        active.scale.setScalar(Math.max(0.001, enter * (1 - exit)));
        active.rotation.set(
          0.16 + 0.22 * ptr.y,
          -0.7 + 1.2 * phase + 0.36 * ptr.x,
          -0.05
        );
        active.position.y = 0.14 * Math.sin(1.6 * t);

        ringA.rotation.set(1.25, 0.3 * t, 0);
        ringB.rotation.set(-1.0, -0.22 * t, 0.6);
      },
      dispose: () => {
        disposeObject(scene);
      },
    };
  });

  return <div ref={ref} className="ax-showreel" aria-hidden="true" />;
}

// ============================================================================
// 3. OFFSCREEN 3D STUDIO POSTER RENDERER (<Poster3D />)
// ============================================================================
const TONE_PALETTES: Record<PosterTone, [string, string, number]> = {
  violet: ['#6a50ff', '#14095c', 0xc9c6ff],
  dark: ['#2a1c8f', '#05040f', 0x6a50ff],
  light: ['#ffffff', '#b9b4ff', 0x4026ec],
};

let sharedPosterRenderer: THREE.WebGLRenderer | null = null;
let sharedPosterScene: THREE.Scene | null = null;
let posterQueue: Promise<unknown> = Promise.resolve();
const posterCache = new Map<string, Promise<string>>();

export function renderPoster3DUrl(
  art: SculptureArt,
  tone: PosterTone,
  aspect = 0.8,
  turn = -0.42
): Promise<string> {
  const key = `${art}-${tone}-${aspect.toFixed(2)}-${turn.toFixed(2)}`;
  const cached = posterCache.get(key);
  if (cached) return cached;

  const job = posterQueue.then(
    () =>
      new Promise<string>((resolve) => {
        setTimeout(() => {
          try {
            if (!sharedPosterRenderer || !sharedPosterScene) {
              sharedPosterRenderer = new THREE.WebGLRenderer({
                antialias: true,
                preserveDrawingBuffer: true,
              });
              sharedPosterScene = new THREE.Scene();
              setupStudioEnvironment(sharedPosterRenderer, sharedPosterScene);
            }

            const width = Math.round(aspect >= 1 ? 820 : 820 * aspect);
            const height = Math.round(aspect >= 1 ? 820 / aspect : 820);
            sharedPosterRenderer.setSize(width, height, false);

            const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 100);
            camera.position.set(0, 0.35, Math.max(10.5, 8.6 / (width / height)));
            camera.lookAt(0, 0, 0);

            const stage = new THREE.Group();
            const sculpture = buildSculpture(art);
            sculpture.rotation.set(0.12, turn, -0.06);

            const grid = new THREE.GridHelper(40, 40, TONE_PALETTES[tone][2], TONE_PALETTES[tone][2]);
            grid.position.y = -2.4;
            const gridMat = grid.material as THREE.Material;
            gridMat.transparent = true;
            gridMat.opacity = 0.22;
            stage.add(grid, sculpture);

            // Floating mini satellites
            const satMat = makeMat(TONE_PALETTES[tone][2], { roughness: 0.2 });
            const seedBase = art.length * 7;
            for (let i = 0; i < 6; i++) {
              const ang = seedBase + i * 2.4;
              const sat = new THREE.Mesh(
                i % 2 ? new THREE.OctahedronGeometry(0.14) : new THREE.SphereGeometry(0.09, 14, 14),
                satMat
              );
              sat.position.set(
                Math.cos(ang) * (2.35 + (i % 3) * 0.45),
                1.9 * Math.sin(1.7 * ang),
                -1.4 + 1.4 * Math.sin(ang)
              );
              stage.add(sat);
            }

            // Radial gradient background texture
            const bgCanvas = document.createElement('canvas');
            bgCanvas.width = width;
            bgCanvas.height = height;
            const ctx2d = bgCanvas.getContext('2d')!;
            const [c0, c1] = TONE_PALETTES[tone];
            const grad = ctx2d.createRadialGradient(
              0.5 * width,
              0.3 * height,
              0,
              0.5 * width,
              0.45 * height,
              0.8 * Math.max(width, height)
            );
            grad.addColorStop(0, c0);
            grad.addColorStop(1, c1);
            ctx2d.fillStyle = grad;
            ctx2d.fillRect(0, 0, width, height);
            const bgTex = new THREE.CanvasTexture(bgCanvas);
            bgTex.colorSpace = THREE.SRGBColorSpace;

            sharedPosterScene.background = bgTex;
            sharedPosterScene.fog = new THREE.Fog(TONE_PALETTES[tone][1], 14, 30);
            sharedPosterScene.add(stage);
            sharedPosterRenderer.render(sharedPosterScene, camera);
            sharedPosterScene.remove(stage);
            bgTex.dispose();
            disposeObject(stage);

            sharedPosterRenderer.domElement.toBlob(
              (blob) => resolve(blob ? URL.createObjectURL(blob) : ''),
              'image/webp',
              0.88
            );
          } catch {
            resolve('');
          }
        }, 0);
      })
  );

  posterQueue = job;
  posterCache.set(key, job);
  return job;
}

export function Poster3D({
  art,
  tone = 'violet',
  aspect = 0.8,
  turn = -0.42,
  className = '',
}: {
  art: SculptureArt;
  tone?: PosterTone;
  aspect?: number;
  turn?: number;
  className?: string;
}) {
  const [src, setSrc] = useState<string>('');

  useEffect(() => {
    let mounted = true;
    renderPoster3DUrl(art, tone, aspect, turn).then((url) => {
      if (mounted && url) setSrc(url);
    });
    return () => {
      mounted = false;
    };
  }, [art, tone, aspect, turn]);

  const fallbackClass =
    tone === 'light'
      ? 'ax-poster-light'
      : tone === 'dark'
        ? 'ax-poster-dark'
        : 'ax-poster-violet';

  return (
    <span className={`block w-full h-full overflow-hidden ${fallbackClass} ${className}`}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          draggable={false}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
        />
      )}
    </span>
  );
}

// ============================================================================
// 4. CLOSING 3D FLYING POSTER TUNNEL (.ax-closing-canvas)
// ============================================================================
const TUNNEL_CARDS: Array<[SculptureArt, PosterTone]> = [
  ['network', 'violet'],
  ['timeline', 'dark'],
  ['layers', 'violet'],
  ['shield', 'dark'],
  ['cursor', 'violet'],
  ['design', 'dark'],
  ['lock', 'violet'],
  ['envelope', 'dark'],
];

function makeInstantCardTexture(idx: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 420;
  const ctx = c.getContext('2d')!;
  const isViolet = idx % 2 === 0;
  const grad = ctx.createRadialGradient(160, 120, 10, 160, 210, 310);
  grad.addColorStop(0, isViolet ? '#6c52ff' : '#3320a8');
  grad.addColorStop(1, isViolet ? '#12084d' : '#070516');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 420);

  // Subtle coordinate grid + glowing border
  ctx.strokeStyle = 'rgba(201,198,255,0.22)';
  ctx.lineWidth = 2;
  for (let x = 40; x < 320; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 420);
    ctx.stroke();
  }
  for (let y = 40; y < 420; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(320, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(201,198,255,0.65)';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 308, 408);

  // Glowing center emblem
  ctx.beginPath();
  ctx.arc(160, 185, 58, 0, Math.PI * 2);
  ctx.fillStyle = isViolet ? 'rgba(201,198,255,0.28)' : 'rgba(122,102,255,0.32)';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ClosingTunnelCanvas() {
  const ref = useRef<HTMLDivElement>(null);

  useThreeCanvas(ref, (renderer) => {
    const scene = new THREE.Scene();
    setupStudioEnvironment(renderer, scene);
    scene.fog = new THREE.Fog(0x000000, 13, 35);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 10;

    const loader = new THREE.TextureLoader();
    let active = true;
    const textures: THREE.Texture[] = [];

    const fallbackViolet = makeInstantCardTexture(0);
    const fallbackDark = makeInstantCardTexture(1);
    textures.push(fallbackViolet, fallbackDark);

    const planes = Array.from({ length: 22 }, (_, i) => {
      const wide = i % 3 === 0;
      const geo = new THREE.PlaneGeometry(wide ? 2.6 : 1.75, wide ? 1.9 : 2.25);
      const mat = new THREE.MeshBasicMaterial({
        map: i % 2 === 0 ? fallbackViolet : fallbackDark,
        color: 0xffffff,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const angle = 2.399 * i;
      // Keep center tunnel wide open so cards frame the periphery behind the headline
      const radius = 5.6 + (i % 4) * 1.45;
      mesh.position.set(
        Math.cos(angle) * radius * 1.38,
        Math.sin(angle) * radius * 0.78,
        -((1.38 * i) % 26)
      );
      mesh.rotation.set(0.12 * Math.sin(angle), -0.24 * Math.cos(angle), 0.06 * Math.sin(i));
      scene.add(mesh);
      return mesh;
    });

    // Translucent Glowing Wireframe + Glass 3D Shapes drifting softly in the outer tunnel
    const matViolet = new THREE.MeshBasicMaterial({
      color: 0x8f7dff,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    });
    const matLavender = new THREE.MeshBasicMaterial({
      color: 0xc9c6ff,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    const solids = Array.from({ length: 8 }, (_, i) => {
      const geo =
        i % 3 === 0
          ? new THREE.TorusGeometry(0.65, 0.16, 12, 32)
          : i % 3 === 1
            ? new THREE.OctahedronGeometry(0.75)
            : new THREE.IcosahedronGeometry(0.7);
      const mesh = new THREE.Mesh(geo, i % 2 === 0 ? matViolet : matLavender);
      const angle = 1.85 * i + 0.7;
      const radius = 5.4 + (i % 3) * 1.4;
      mesh.position.set(
        Math.cos(angle) * radius * 1.32,
        Math.sin(angle) * radius * 0.78,
        -((3.2 * i) % 25)
      );
      scene.add(mesh);
      return mesh;
    });

    // Upgrade card planes asynchronously with our high-res 3D studio sculpture posters
    TUNNEL_CARDS.forEach(([art, tone], idx) => {
      renderPoster3DUrl(art, tone, 0.78).then((url) => {
        if (!active || !url) return;
        const tex = loader.load(url);
        tex.colorSpace = THREE.SRGBColorSpace;
        textures.push(tex);
        planes.forEach((plane, pIdx) => {
          if (pIdx % TUNNEL_CARDS.length === idx) {
            plane.material.map = tex;
            plane.material.needsUpdate = true;
          }
        });
      });
    });

    let prevT = 0;
    return {
      scene,
      camera,
      update: (t, ptr) => {
        const dt = Math.min(t - prevT, 0.05);
        prevT = t;
        planes.forEach((p) => {
          p.position.z += 1.2 * dt;
          if (p.position.z > 7) p.position.z -= 29;
          const fade = Math.max(0, Math.min(0.48, (7 - p.position.z) / 7.5));
          p.material.opacity = fade;
        });
        solids.forEach((s, idx) => {
          s.position.z += 1.55 * dt;
          if (s.position.z > 7) s.position.z -= 27;
          s.rotation.x += dt * (0.45 + idx * 0.06);
          s.rotation.y += dt * 0.55;
        });
        camera.position.x += (1.45 * ptr.x - camera.position.x) * 0.045;
        camera.position.y += (-0.9 * ptr.y - camera.position.y) * 0.045;
        camera.lookAt(0, 0, -6);
      },
      dispose: () => {
        active = false;
        planes.forEach((p) => {
          p.geometry.dispose();
          p.material.dispose();
        });
        solids.forEach((s) => s.geometry.dispose());
        matViolet.dispose();
        matLavender.dispose();
        textures.forEach((t) => t.dispose());
      },
    };
  });

  return <div ref={ref} className="ax-closing-canvas" aria-hidden="true" />;
}

// ============================================================================
// 5. MORPHING 3D GLSL PARTICLE CLOUD + INTERACTIVE ARC DIAL
// ============================================================================
export type ParticleEmblem = 'network' | 'tracks' | 'layers' | 'shapes' | 'shield';

function sampleEmblemParticles(shape: ParticleEmblem, count = 3600): Float32Array {
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 240;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.clearRect(0, 0, 240, 240);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 13;
  ctx.beginPath();

  const circle = (x: number, y: number, r: number) => {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
  };

  switch (shape) {
    case 'network': {
      const pts: Array<[number, number]> = [
        [44, 62],
        [124, 36],
        [198, 82],
        [68, 182],
        [182, 188],
      ];
      ctx.lineWidth = 7;
      pts.forEach(([x, y]) => {
        ctx.moveTo(120, 118);
        ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.beginPath();
      pts.forEach(([x, y]) => circle(x, y, 17));
      circle(120, 118, 28);
      ctx.fill();
      break;
    }
    case 'tracks': {
      ctx.fillRect(18, 60, 114, 30);
      ctx.fillRect(142, 60, 80, 30);
      ctx.fillRect(46, 108, 136, 30);
      ctx.fillRect(18, 156, 58, 30);
      ctx.fillRect(86, 156, 136, 30);
      ctx.fillRect(117, 34, 7, 174);
      break;
    }
    case 'layers': {
      [70, 118, 166].forEach((y) => {
        ctx.moveTo(120, y - 38);
        ctx.lineTo(216, y);
        ctx.lineTo(120, y + 38);
        ctx.lineTo(24, y);
        ctx.closePath();
      });
      ctx.lineWidth = 9;
      ctx.stroke();
      break;
    }
    case 'shapes': {
      circle(76, 86, 44);
      ctx.fill();
      ctx.fillRect(130, 126, 78, 78);
      ctx.beginPath();
      ctx.moveTo(166, 30);
      ctx.lineTo(218, 108);
      ctx.lineTo(114, 108);
      ctx.fill();
      break;
    }
    case 'shield': {
      ctx.moveTo(120, 26);
      ctx.lineTo(196, 58);
      ctx.lineTo(186, 142);
      ctx.lineTo(120, 212);
      ctx.lineTo(54, 142);
      ctx.lineTo(44, 58);
      ctx.closePath();
      ctx.lineWidth = 14;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(86, 120);
      ctx.lineTo(112, 146);
      ctx.lineTo(160, 96);
      ctx.stroke();
      break;
    }
  }

  const img = ctx.getImageData(0, 0, 240, 240).data;
  const filled: number[] = [];
  for (let i = 3; i < img.length; i += 4) {
    if (img[i] > 128) filled.push((i - 3) / 4);
  }

  const out = new Float32Array(count * 3);
  if (filled.length === 0) return out;
  for (let i = 0; i < count; i++) {
    const px = filled[Math.floor(Math.random() * filled.length)];
    out[i * 3] = ((px % 240) + Math.random() - 120) / 40;
    out[i * 3 + 1] = (120 - Math.floor(px / 240) + Math.random()) / 40;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.55;
  }
  return out;
}

export function MorphingParticlesCanvas({ shape }: { shape: ParticleEmblem }) {
  const ref = useRef<HTMLDivElement>(null);
  const morphToRef = useRef<((next: ParticleEmblem) => void) | null>(null);

  useThreeCanvas(ref, (renderer) => {
    const count = 3600;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 9.5;

    const initial = sampleEmblemParticles(shape, count);
    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(initial.slice(), 3);
    const targetAttr = new THREE.BufferAttribute(initial.slice(), 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) seeds[i] = Math.random();
    const seedAttr = new THREE.BufferAttribute(seeds, 1);

    geo.setAttribute('position', posAttr);
    geo.setAttribute('target', targetAttr);
    geo.setAttribute('seed', seedAttr);

    const uniforms = {
      mix_: { value: 1 },
      time: { value: 0 },
      ratio: { value: renderer.getPixelRatio() },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 target;
        attribute float seed;
        uniform float mix_, time, ratio;
        varying float vSeed;
        void main() {
          float t = clamp(mix_ * 1.5 - seed * 0.5, 0.0, 1.0);
          t = t * t * (3.0 - 2.0 * t);
          vec3 p = mix(position, target, t);
          float burst = sin(t * 3.14159) * (seed - 0.5) * 3.8;
          p += vec3(sin(seed * 40.0) * burst, cos(seed * 57.0) * burst, burst);
          p += 0.045 * vec3(sin(time * 1.3 + seed * 80.0), cos(time * 1.1 + seed * 63.0), sin(time + seed * 31.0));
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (13.0 + seed * 16.0) * ratio / -mv.z;
          vSeed = seed;
        }
      `,
      fragmentShader: `
        varying float vSeed;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          vec3 c = mix(vec3(0.45, 0.36, 1.0), vec3(1.0), step(0.72, vSeed));
          gl_FragColor = vec4(c, (1.0 - d * 1.6) * 0.9);
        }
      `,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let animStart = 0;
    let animating = false;

    morphToRef.current = (nextShape: ParticleEmblem) => {
      const curMix = uniforms.mix_.value;
      for (let i = 0; i < count; i++) {
        const t = Math.min(1, Math.max(0, 1.5 * curMix - 0.5 * seeds[i]));
        const smooth = t * t * (3 - 2 * t);
        for (let axis = 0; axis < 3; axis++) {
          posAttr.array[i * 3 + axis] +=
            (targetAttr.array[i * 3 + axis] - posAttr.array[i * 3 + axis]) * smooth;
        }
      }
      targetAttr.array.set(sampleEmblemParticles(nextShape, count));
      posAttr.needsUpdate = true;
      targetAttr.needsUpdate = true;

      if (isMotionPaused()) {
        uniforms.mix_.value = 1;
        animating = false;
      } else {
        uniforms.mix_.value = 0;
        animStart = performance.now();
        animating = true;
      }
    };

    return {
      scene,
      camera,
      update: (t, ptr) => {
        uniforms.time.value = t;
        if (animating) {
          const progress = Math.min(1, (performance.now() - animStart) / 1350);
          uniforms.mix_.value =
            progress < 0.5
              ? 2 * progress * progress
              : 1 - Math.pow(-2 * progress + 2, 2) / 2;
          if (progress >= 1) animating = false;
        }
        points.rotation.y = 0.3 * ptr.x + 0.12 * Math.sin(0.4 * t);
        points.rotation.x = 0.16 * ptr.y;
      },
      dispose: () => {
        geo.dispose();
        mat.dispose();
      },
    };
  });

  useEffect(() => {
    morphToRef.current?.(shape);
  }, [shape]);

  return <div ref={ref} className="w-full max-w-[340px] aspect-square mx-auto" aria-hidden="true" />;
}
