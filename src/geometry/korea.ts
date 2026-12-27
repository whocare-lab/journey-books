import * as THREE from "three";
import {
  box,
  curvedRoof,
  cyl,
  group,
  hipRoof,
  markLandmark,
  paperLantern,
  pillar,
  shade,
  sph,
} from "./kit";
import { mapleTree, pineTree, tinyHouse, waterPlane } from "./nature";

const HANOK_WALL = 0xe8dcc4;
const HANOK_ROOF = 0x3a3a42;
const WOOD = 0x6b3f2a;
const STONE = 0x8d8680;
const GATE_RED = 0x8f2d2a;

export function buildGwanghwamun(): THREE.Group {
  const g = group("gwanghwamun");
  box(g, [5.6, 0.16, 4.4], 0x8a8478, "stone", [0, 0.06, 0.2]);
  box(g, [5.2, 0.7, 0.55], STONE, "stone", [0, 0.5, -0.9]);
  box(g, [1.3, 0.85, 0.6], 0x2a2420, "solid", [0, 0.55, -0.9]);

  const gate = group("gate");
  gate.position.set(0, 0.85, -0.9);
  box(gate, [2.8, 0.9, 1.3], HANOK_WALL, "solid", [0, 0.45, 0]);
  for (const x of [-1.1, -0.4, 0.4, 1.1]) {
    pillar(gate, 0.9, 0.07, GATE_RED, [x, 0, 0.62]);
  }
  curvedRoof(gate, 3.4, 1.9, 0.55, HANOK_ROOF, 0.9);
  box(gate, [2.2, 0.7, 1.05], HANOK_WALL, "solid", [0, 1.45, 0]);
  for (const x of [-0.8, 0, 0.8]) {
    pillar(gate, 0.7, 0.06, GATE_RED, [x, 1.1, 0.5]);
  }
  curvedRoof(gate, 2.8, 1.55, 0.5, shade(HANOK_ROOF, 1.05), 1.8);
  box(gate, [0.7, 0.28, 0.06], 0x1f1a16, "wood", [0, 1.5, 0.56]);
  g.add(gate);

  makeLion(g, [-1.7, 0.14, 0.7]);
  makeLion(g, [1.7, 0.14, 0.7]);
  paperLantern(g, [-2.2, 1.3, 1.4], 0xf0b45a);
  paperLantern(g, [2.2, 1.3, 1.4], 0xf0b45a);
  pineTree(g, [-2.4, 0.1, -1.5], 1.0);
  pineTree(g, [2.4, 0.1, -1.5], 1.05);
  mapleTree(g, [-2.3, 0.1, 1.6], 0.9, 0xc4452d);
  markLandmark(g, "gwanghwamun");
  return g;
}

function makeLion(parent: THREE.Object3D, position: [number, number, number]): void {
  const lion = group("lion");
  lion.position.set(...position);
  box(lion, [0.55, 0.16, 0.7], STONE, "stone", [0, 0.08, 0]);
  box(lion, [0.32, 0.28, 0.5], 0x9a938c, "stone", [0, 0.3, 0]);
  sph(lion, 0.16, 0xa39c94, "stone", [0, 0.5, 0.18], {}, 10);
  sph(lion, 0.07, 0xa39c94, "stone", [-0.1, 0.62, 0.16], {}, 8);
  sph(lion, 0.07, 0xa39c94, "stone", [0.1, 0.62, 0.16], {}, 8);
  parent.add(lion);
}

export function buildBukchon(): THREE.Group {
  const g = group("bukchon");
  box(g, [5.2, 0.16, 4.6], 0x7d7468, "stone", [0, 0.06, 0]);
  box(g, [1.1, 0.06, 4.4], 0xb7aa96, "path", [0, 0.16, 0]);

  const houses: [number, number, number, number][] = [
    [-1.7, 0.14, 1.4, 0.95],
    [-1.8, 0.14, 0.1, 1.05],
    [-1.65, 0.14, -1.3, 0.9],
    [1.7, 0.14, 1.3, 1.0],
    [1.75, 0.14, -0.1, 1.1],
    [1.6, 0.14, -1.4, 0.92],
  ];
  for (const [x, y, z, s] of houses) {
    makeHanok(g, [x, y, z], s, x > 0 ? Math.PI : 0);
  }

  mapleTree(g, [-0.7, 0.12, 1.8], 0.85, 0xc4452d);
  mapleTree(g, [0.75, 0.12, -1.7], 0.9, 0xd4652a);
  mapleTree(g, [0.7, 0.12, 1.7], 0.8, 0xb83a28);
  paperLantern(g, [-0.55, 1.15, 0.2], 0xf0b45a);
  paperLantern(g, [0.55, 1.15, -0.6], 0xe89a4a);
  markLandmark(g, "bukchon");
  return g;
}

function makeHanok(parent: THREE.Object3D, position: [number, number, number], scale: number, rotY: number): void {
  const h = group("hanok");
  h.position.set(...position);
  h.scale.setScalar(scale);
  h.rotation.y = rotY;
  box(h, [1.3, 0.18, 1.0], STONE, "stone", [0, 0.09, 0]);
  box(h, [1.15, 0.7, 0.88], HANOK_WALL, "solid", [0, 0.52, 0]);
  box(h, [1.15, 0.08, 0.08], WOOD, "wood", [0, 0.7, 0.46]);
  for (const x of [-0.4, 0, 0.4]) {
    box(h, [0.22, 0.28, 0.03], 0x6a8aa0, "water", [x, 0.5, 0.45]);
  }
  box(h, [0.22, 0.4, 0.04], WOOD, "wood", [0, 0.32, 0.46]);
  curvedRoof(h, 1.55, 1.25, 0.38, HANOK_ROOF, 0.88);
  parent.add(h);
}

export function buildNamsan(): THREE.Group {
  const g = group("namsan");
  const hill = new THREE.Mesh(
    new THREE.ConeGeometry(2.15, 1.7, 7),
    new THREE.MeshStandardMaterial({ color: 0x5d7344, roughness: 0.9, flatShading: true }),
  );
  hill.scale.set(1, 1, 1);
  hill.position.y = 0.85;
  hill.receiveShadow = true;
  hill.castShadow = true;
  hill.userData.tag = { role: "solid", color: 0x5d7344 };
  g.add(hill);

  // N Seoul Tower
  const tower = group("tower");
  tower.position.set(0, 1.55, 0);
  cyl(tower, 0.22, 0.38, 2.4, 0xd9dde2, "metal", [0, 1.2, 0], 16, { metalness: 0.35, roughness: 0.4 });
  cyl(tower, 0.55, 0.5, 0.28, 0x4d6d88, "metal", [0, 2.35, 0], 16, { metalness: 0.4, roughness: 0.3 });
  cyl(tower, 0.48, 0.52, 0.22, 0x3d5a72, "metal", [0, 2.6, 0], 16);
  cyl(tower, 0.08, 0.12, 1.1, 0xcfd5db, "metal", [0, 3.25, 0], 10, { metalness: 0.5, roughness: 0.28 });
  sph(tower, 0.1, 0xf0b45a, "glow", [0, 3.85, 0], { emissive: 0xf0b45a, emissiveIntensity: 0.9 });
  g.add(tower);

  // cable line
  const cable = group("cable");
  const p0 = new THREE.Vector3(-2.4, 0.6, 1.8);
  const p1 = new THREE.Vector3(0.2, 2.3, 0.3);
  const dir = p1.clone().sub(p0);
  const len = dir.length();
  const line = cyl(cable, 0.015, 0.015, len, 0x333333, "metal", [0, 0, 0], 6);
  line.position.copy(p0.clone().add(p1).multiplyScalar(0.5));
  line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  makeCabin(cable, p0.clone().lerp(p1, 0.35));
  makeCabin(cable, p0.clone().lerp(p1, 0.7));
  g.add(cable);

  pineTree(g, [-1.8, 0.5, -1.2], 0.9);
  mapleTree(g, [1.7, 0.45, 1.1], 0.85, 0xc4452d);
  mapleTree(g, [-1.5, 0.4, 1.4], 0.8, 0xd4652a);
  markLandmark(g, "namsan");
  return g;
}

function makeCabin(parent: THREE.Object3D, position: THREE.Vector3): void {
  const c = group("cabin");
  c.position.copy(position);
  box(c, [0.38, 0.28, 0.28], 0xf0b45a, "accent", [0, -0.2, 0]);
  box(c, [0.3, 0.12, 0.02], 0x7eb0c4, "water", [0, -0.16, 0.14]);
  cyl(c, 0.015, 0.015, 0.22, 0x333333, "metal", [0, 0.02, 0], 6);
  parent.add(c);
}

export function buildGamcheon(): THREE.Group {
  const g = group("gamcheon");
  // stepped hillside
  const steps = [
    { y: 0.2, z: 1.4, w: 5.0, d: 1.3, c: 0x6d7a4a },
    { y: 0.7, z: 0.4, w: 4.6, d: 1.2, c: 0x627044 },
    { y: 1.2, z: -0.6, w: 4.2, d: 1.2, c: 0x58683e },
    { y: 1.7, z: -1.5, w: 3.6, d: 1.1, c: 0x516238 },
  ];
  for (const s of steps) box(g, [s.w, 0.5, s.d], s.c, "solid", [0, s.y, s.z]);
  waterPlane(g, 5.4, 1.8, 0x3d7f96, [0, 0.08, 2.5]);

  const colors = [0x3d7ea6, 0xe0b14a, 0xd96b6b, 0x6aa88a, 0xe8dcc4, 0x7a6bb0, 0xe09a5a, 0x5aa0b8];
  let i = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const x = -1.8 + col * 1.15;
      const y = 0.5 + row * 0.5;
      const z = 0.9 - row * 0.95;
      colorHouse(g, [x, y, z], colors[i % colors.length], 0.85 + (i % 3) * 0.05);
      i++;
    }
  }
  // stairs
  for (let s = 0; s < 8; s++) {
    box(g, [0.45, 0.08, 0.22], 0xcbb892, "stone", [0.1, 0.28 + s * 0.18, 1.5 - s * 0.28]);
  }
  markLandmark(g, "gamcheon");
  return g;
}

function colorHouse(parent: THREE.Object3D, position: [number, number, number], color: number, scale: number): void {
  const h = group("color-house");
  h.position.set(...position);
  h.scale.setScalar(scale);
  box(h, [0.85, 0.7, 0.7], color, "solid", [0, 0.35, 0]);
  hipRoof(h, 1.0, 0.85, 0.28, shade(color, 0.7), 0.7, 0.05);
  box(h, [0.16, 0.28, 0.03], 0x5a3a24, "wood", [0, 0.2, 0.36]);
  box(h, [0.18, 0.16, 0.03], 0xf4efe6, "paper", [-0.22, 0.42, 0.36]);
  box(h, [0.18, 0.16, 0.03], 0xf4efe6, "paper", [0.22, 0.42, 0.36]);
  parent.add(h);
}

export function buildGwangan(): THREE.Group {
  const g = group("gwangan");
  waterPlane(g, 6.6, 5.0, 0x1d3d55, [0, 0.06, 0]);
  box(g, [6.6, 0.16, 1.1], 0x3a3a42, "stone", [0, 0.08, 2.2]);
  box(g, [6.6, 0.16, 1.0], 0x3a3a42, "stone", [0, 0.08, -2.2]);

  const bridge = group("bridge");
  box(bridge, [6.2, 0.14, 0.85], 0x4a5560, "metal", [0, 0.95, 0]);
  for (const x of [-1.8, 1.8]) {
    box(bridge, [0.2, 3.1, 0.2], 0xe8eef2, "metal", [x, 2.4, -0.32]);
    box(bridge, [0.2, 3.1, 0.2], 0xe8eef2, "metal", [x, 2.4, 0.32]);
    box(bridge, [0.22, 0.16, 0.9], 0xe8eef2, "metal", [x, 3.85, 0]);
  }
  const cableCurve = (z: number) =>
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.0, 1.05, z),
      new THREE.Vector3(-1.8, 3.85, z),
      new THREE.Vector3(0, 1.7, z),
      new THREE.Vector3(1.8, 3.85, z),
      new THREE.Vector3(3.0, 1.05, z),
    ]);
  for (const z of [-0.32, 0.32]) {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(cableCurve(z), 40, 0.035, 6, false),
      new THREE.MeshStandardMaterial({ color: 0xe8eef2, roughness: 0.35, metalness: 0.4 }),
    );
    tube.userData.tag = { role: "metal", color: 0xe8eef2 };
    bridge.add(tube);
  }
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const x = THREE.MathUtils.lerp(-2.8, 2.8, t);
    const y = 1.15 + Math.abs(Math.sin(t * Math.PI * 2)) * 1.5;
    cyl(bridge, 0.015, 0.015, Math.max(0.2, y - 1.05), 0xd9dde2, "metal", [x, (y + 1.05) / 2, 0.32], 5);
    cyl(bridge, 0.015, 0.015, Math.max(0.2, y - 1.05), 0xd9dde2, "metal", [x, (y + 1.05) / 2, -0.32], 5);
  }
  // night lights
  for (let i = 0; i < 18; i++) {
    const x = -2.9 + i * 0.34;
    sph(bridge, 0.045, 0xf0d48a, "glow", [x, 0.82, 0.32], { emissive: 0xf0d48a, emissiveIntensity: 1.1 });
    sph(bridge, 0.045, 0xf0d48a, "glow", [x, 0.82, -0.32], { emissive: 0xf0d48a, emissiveIntensity: 1.1 });
  }
  g.add(bridge);

  // city lights on shore
  for (let i = 0; i < 10; i++) {
    const x = -2.8 + i * 0.6;
    box(g, [0.28, 0.4 + (i % 3) * 0.2, 0.28], 0x2a3140, "solid", [x, 0.35, 2.25]);
    sph(g, 0.04, 0xf0b45a, "glow", [x, 0.55, 2.12], { emissive: 0xf0b45a, emissiveIntensity: 0.9 });
  }
  markLandmark(g, "gwangan");
  return g;
}

export function scatterKorea(parent: THREE.Object3D): void {
  const spots: [number, number, number, "maple" | "pine"][] = [
    [-10.6, 0.12, 1.6, "maple"],
    [-6.4, 0.12, 6.0, "maple"],
    [10.4, 0.12, 3.6, "pine"],
    [9.8, 0.12, -5.0, "maple"],
    [-9.6, 0.12, -5.2, "maple"],
    [0.6, 0.12, 6.4, "pine"],
    [-11.4, 0.12, 4.8, "maple"],
    [-11.0, 0.12, -2.2, "pine"],
    [11.2, 0.12, 5.4, "maple"],
    [4.6, 0.12, 6.2, "maple"],
    [-3.2, 0.12, 6.6, "pine"],
    [2.8, 0.12, -3.4, "maple"],
    [-4.8, 0.12, -6.6, "maple"],
    [6.2, 0.12, 1.8, "pine"],
    [-7.8, 0.12, 3.2, "maple"],
    [8.4, 0.12, -1.4, "maple"],
    [-1.6, 0.12, -7.2, "pine"],
    [3.8, 0.12, 4.4, "maple"],
  ];
  for (const [x, y, z, kind] of spots) {
    if (kind === "maple") mapleTree(parent, [x, y, z], 0.86, x > 2 ? 0xd4652a : 0xc4452d);
    else pineTree(parent, [x, y, z], 0.92);
  }
  tinyHouse(parent, [-10.6, 0.12, 5.2], HANOK_WALL, HANOK_ROOF, 0.95);
  tinyHouse(parent, [10.8, 0.12, 1.2], HANOK_WALL, HANOK_ROOF, 0.85);
  paperLantern(parent, [-4.5, 1.25, 4.8], 0xf0b45a);
  paperLantern(parent, [4.8, 1.25, 4.4], 0xe89a4a);
  paperLantern(parent, [9.2, 1.2, 0.2], 0xf0b45a);
  paperLantern(parent, [-8.8, 1.2, -3.4], 0xf0b45a);
}
