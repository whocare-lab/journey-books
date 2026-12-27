import * as THREE from "three";
import {
  box,
  cone,
  cyl,
  group,
  hipRoof,
  markLandmark,
  sph,
  torus,
} from "./kit";
import { cloudPuff, waterPlane } from "./nature";

export function floatingIsland(
  parent: THREE.Object3D,
  position: [number, number, number],
  radius: number,
  top = 0x6f9a62,
  rock = 0x6a5a4a,
): THREE.Group {
  const g = group("island");
  g.position.set(...position);
  const topMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.92, 0.28, 20),
    new THREE.MeshStandardMaterial({ color: top, roughness: 0.88 }),
  );
  topMesh.position.y = 0.1;
  topMesh.receiveShadow = true;
  topMesh.castShadow = true;
  topMesh.userData.tag = { role: "solid", color: top };
  g.add(topMesh);
  const under = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 0.9, radius * 1.1, 12),
    new THREE.MeshStandardMaterial({ color: rock, roughness: 0.9 }),
  );
  under.rotation.x = Math.PI;
  under.position.y = -radius * 0.45;
  under.castShadow = true;
  under.userData.tag = { role: "stone", color: rock };
  g.add(under);
  parent.add(g);
  return g;
}

export function buildLighthouse(): THREE.Group {
  const g = group("lighthouse");
  floatingIsland(g, [0, 0.4, 0], 1.8, 0x6f9a62, 0x5a4a3c);
  const tower = group("tower");
  tower.position.set(0, 0.65, 0);
  cyl(tower, 0.32, 0.42, 2.2, 0xf4efe6, "paper", [0, 1.1, 0], 16);
  cyl(tower, 0.34, 0.34, 0.18, 0xc23b2e, "accent", [0, 0.7, 0], 16);
  cyl(tower, 0.34, 0.34, 0.18, 0xc23b2e, "accent", [0, 1.4, 0], 16);
  cyl(tower, 0.38, 0.38, 0.32, 0xf0d48a, "glow", [0, 2.3, 0], 12, {
    emissive: 0xf0d48a,
    emissiveIntensity: 1.0,
    transparent: true,
    opacity: 0.9,
  });
  cone(tower, 0.42, 0.4, 0xc23b2e, "roof", [0, 2.66, 0], 12);
  // beam
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(0.7, 2.4, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffe6a8,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beam.rotation.z = Math.PI / 2;
  beam.position.set(1.2, 2.3, 0);
  beam.userData.tag = { role: "glow", color: 0xffe6a8, opacity: 0.18 };
  beam.userData.spinBeam = true;
  tower.add(beam);
  g.add(tower);
  cloudPuff(g, [-1.4, -0.2, 0.8], 0.7, 0xe8eef2);
  cloudPuff(g, [1.5, -0.4, -0.6], 0.6, 0xe8eef2);
  markLandmark(g, "lighthouse");
  return g;
}

export function buildStation(): THREE.Group {
  const g = group("station");
  floatingIsland(g, [0, 0.5, 0], 2.0, 0x8aa0b8, 0x4a5568);
  // star sand
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = 0.4 + (i % 5) * 0.22;
    sph(g, 0.04, 0xf0d48a, "glow", [Math.cos(a) * r, 0.7, Math.sin(a) * r], {
      emissive: 0xf0d48a,
      emissiveIntensity: 0.8,
    }, 8);
  }
  box(g, [2.2, 0.1, 0.7], 0xd9c7a4, "sand", [0, 0.72, 0]);
  box(g, [2.4, 0.08, 0.08], 0x9ad7d0, "glow", [0, 0.78, 0.28], { emissive: 0x9ad7d0, emissiveIntensity: 0.5 });
  box(g, [2.4, 0.08, 0.08], 0x9ad7d0, "glow", [0, 0.78, -0.28], { emissive: 0x9ad7d0, emissiveIntensity: 0.5 });

  const hall = group("hall");
  hall.position.set(0, 0.76, -0.9);
  box(hall, [1.6, 0.9, 0.9], 0xe8eef2, "paper", [0, 0.45, 0]);
  hipRoof(hall, 1.9, 1.15, 0.4, 0x3d5a72, 0.9, 0.08);
  // clock
  cyl(hall, 0.22, 0.22, 0.06, 0xf4efe6, "paper", [0, 0.7, 0.48], 16).rotation.x = Math.PI / 2;
  box(hall, [0.03, 0.14, 0.02], 0x2a3140, "solid", [0, 0.74, 0.52]);
  box(hall, [0.1, 0.03, 0.02], 0x2a3140, "solid", [0.04, 0.7, 0.52]);
  g.add(hall);

  // star poles
  for (const x of [-1.1, 1.1]) {
    cyl(g, 0.04, 0.04, 1.1, 0xd9c7a4, "metal", [x, 1.25, 0.7], 8);
    sph(g, 0.1, 0xf0d48a, "glow", [x, 1.85, 0.7], { emissive: 0xf0d48a, emissiveIntensity: 1 });
  }
  markLandmark(g, "station");
  return g;
}

export function buildWaterfall(): THREE.Group {
  const g = group("waterfall");
  floatingIsland(g, [0, 0.5, 0], 2.1, 0x6f8a72, 0x4a4038);
  // cliff of books
  for (let i = 0; i < 7; i++) {
    const w = 1.6 - i * 0.08;
    box(g, [w, 0.16, 0.9], i % 2 === 0 ? 0xc9b48a : 0xb08968, "paper", [0, 0.8 + i * 0.18, -0.7]);
  }
  box(g, [1.8, 0.2, 1.1], 0x8a6a4a, "wood", [0, 2.1, -0.7]);

  // falling pages
  for (let i = 0; i < 16; i++) {
    const page = box(
      g,
      [0.28, 0.02, 0.38],
      i % 3 === 0 ? 0xf4efe6 : i % 3 === 1 ? 0xf0e0c0 : 0xe8d5b0,
      "paper",
      [-0.5 + (i % 5) * 0.25, 1.8 - (i % 8) * 0.18, -0.1 + (i % 4) * 0.12],
    );
    page.rotation.x = 0.4 + (i % 5) * 0.15;
    page.rotation.z = (i % 7) * 0.2 - 0.4;
    page.userData.fallPage = true;
    page.userData.fallBase = page.position.y;
  }
  waterPlane(g, 1.8, 1.2, 0x6aa8c4, [0, 0.7, 0.7]);
  for (let i = 0; i < 8; i++) {
    sph(g, 0.05, 0x9ad7d0, "glow", [-0.5 + i * 0.14, 0.78, 0.7], {
      emissive: 0x9ad7d0,
      emissiveIntensity: 0.7,
    }, 8);
  }
  markLandmark(g, "waterfall");
  return g;
}

export function buildWindmill(): THREE.Group {
  const g = group("windmill");
  floatingIsland(g, [0, 0.45, 0], 2.2, 0x5f8a58, 0x4a4038);

  // glass flowers
  const petals = [0x9ad7d0, 0xd9a0c8, 0xf0d48a, 0xa8c4f0, 0xe8a0a0];
  for (let i = 0; i < 22; i++) {
    const x = -1.5 + (i % 6) * 0.55;
    const z = -1.3 + Math.floor(i / 6) * 0.55;
    if (Math.hypot(x, z) > 1.8) continue;
    cyl(g, 0.02, 0.02, 0.28, 0x3d6a3a, "foliage", [x, 0.75, z], 6);
    const bloom = sph(g, 0.1, petals[i % petals.length], "glow", [x, 0.95, z], {
      emissive: petals[i % petals.length],
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.85,
      roughness: 0.2,
    }, 10);
    bloom.userData.sway = true;
  }

  const mill = group("mill");
  mill.position.set(0.2, 0.6, -0.2);
  cyl(mill, 0.28, 0.4, 1.5, 0xf4efe6, "paper", [0, 0.75, 0], 12);
  cone(mill, 0.42, 0.4, 0x3d5a72, "roof", [0, 1.7, 0], 10);
  const blades = group("blades");
  blades.position.set(0, 1.35, 0.42);
  blades.userData.spinBlades = true;
  for (let i = 0; i < 4; i++) {
    const blade = box(blades, [0.12, 0.9, 0.04], 0xe8eef2, "paper", [0, 0.45, 0]);
    blade.rotation.z = (i * Math.PI) / 2;
    blade.position.set(Math.sin((i * Math.PI) / 2) * 0.45, Math.cos((i * Math.PI) / 2) * 0.45, 0);
  }
  mill.add(blades);
  g.add(mill);
  markLandmark(g, "windmill");
  return g;
}

export function buildObservatory(): THREE.Group {
  const g = group("observatory");
  floatingIsland(g, [0, 0.55, 0], 2.0, 0x6a7a88, 0x3a4048);
  cloudPuff(g, [-1.6, -0.1, 1.0], 0.8, 0xdde6ee);
  cloudPuff(g, [1.7, -0.2, -0.8], 0.7, 0xdde6ee);
  cloudPuff(g, [0.2, -0.5, 1.4], 0.9, 0xdde6ee);

  const obs = group("obs");
  obs.position.set(0, 0.7, 0);
  cyl(obs, 0.85, 0.95, 0.7, 0xe8eef2, "paper", [0, 0.35, 0], 18);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x9ad7d0, roughness: 0.35, metalness: 0.2 }),
  );
  dome.position.y = 0.7;
  dome.castShadow = true;
  dome.userData.tag = { role: "metal", color: 0x9ad7d0 };
  obs.add(dome);
  box(obs, [0.18, 0.5, 0.7], 0x2a3140, "solid", [0, 1.05, 0.35]);
  // telescope
  const scope = cyl(obs, 0.08, 0.1, 0.9, 0xd9dde2, "metal", [0, 1.15, 0.2], 10, { metalness: 0.45, roughness: 0.3 });
  scope.rotation.x = -0.7;
  g.add(obs);

  // planet with ring
  const planet = group("planet");
  planet.position.set(1.6, 3.2, -1.2);
  sph(planet, 0.55, 0xd9a06a, "glow", [0, 0, 0], {
    emissive: 0xc4844a,
    emissiveIntensity: 0.25,
    roughness: 0.5,
  });
  const ring = torus(planet, 0.9, 0.06, 0xf0d48a, "glow", [0, 0, 0], {
    emissive: 0xf0d48a,
    emissiveIntensity: 0.4,
    transparent: true,
    opacity: 0.85,
  });
  ring.rotation.x = 1.2;
  ring.rotation.z = 0.3;
  g.add(planet);

  markLandmark(g, "observatory");
  return g;
}

export function scatterCloud(parent: THREE.Object3D): void {
  floatingIsland(parent, [-11, 0.2, 5.5], 1.1, 0x6f9a62, 0x5a4a3c);
  floatingIsland(parent, [10.5, 0.1, 4.8], 1.0, 0x6a8aaa, 0x4a5568);
  floatingIsland(parent, [-10.2, 0.3, -5.4], 1.2, 0x6f8a72, 0x4a4038);
  floatingIsland(parent, [9.8, 0.15, -5.6], 0.9, 0x5f8a58, 0x4a4038);
  cloudPuff(parent, [-6, 2.8, 6], 1.1, 0xe8eef2);
  cloudPuff(parent, [5, 3.2, 5.5], 1.0, 0xe8eef2);
  cloudPuff(parent, [0, 3.6, -2], 1.3, 0xe8eef2);
  cloudPuff(parent, [-8, 2.4, -2], 0.9, 0xe8eef2);
  cloudPuff(parent, [8, 2.6, 1], 1.0, 0xe8eef2);
  // star ribbon motes
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    sph(parent, 0.04, 0xf0d48a, "glow", [Math.cos(a) * 9, 1.6 + Math.sin(i) * 0.4, Math.sin(a) * 7], {
      emissive: 0xf0d48a,
      emissiveIntensity: 0.8,
    }, 6);
  }
}
