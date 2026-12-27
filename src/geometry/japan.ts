import * as THREE from "three";
import {
  box,
  cone,
  cyl,
  group,
  hipRoof,
  markLandmark,
  paperLantern,
  pillar,
  railing,
  shade,
  sph,
  stoneLantern,
  torus,
} from "./kit";
import { bambooStalk, mapleTree, pineTree, tinyHouse, waterPlane } from "./nature";

const WOOD = 0x8a4b2f;
const VERMILION = 0xc23b2e;
const TILE = 0x3d3a42;
const PLASTER = 0xf0e6d2;
const GOLD = 0xd4b06a;

export function buildKiyomizu(): THREE.Group {
  const g = group("kiyomizu");

  // hillside terrace
  box(g, [5.4, 0.55, 4.2], 0x6d7a4a, "solid", [0, 0.22, 0.1]);
  box(g, [4.6, 0.7, 3.4], 0x7d8a55, "solid", [0.1, 0.7, -0.15]);
  box(g, [3.6, 0.35, 2.6], 0xcbb892, "sand", [0.15, 1.15, -0.2]);

  // wooden stage on tall pillars
  const stage = group("stage");
  stage.position.set(0.15, 1.28, 0.85);
  const pillarXs = [-1.35, -0.7, 0, 0.7, 1.35];
  const pillarZs = [-0.55, 0.55];
  for (const x of pillarXs) {
    for (const z of pillarZs) {
      pillar(stage, 1.55, 0.07, WOOD, [x, -1.55, z]);
    }
  }
  box(stage, [3.1, 0.1, 1.5], 0xa56a3c, "wood", [0, 0.05, 0]);
  railing(stage, 3.0, VERMILION, [0, 0.1, 0.72], true);
  railing(stage, 1.4, VERMILION, [1.5, 0.1, 0], false);
  railing(stage, 1.4, VERMILION, [-1.5, 0.1, 0], false);
  g.add(stage);

  // main hall
  const hall = group("main-hall");
  hall.position.set(0.1, 1.32, -0.55);
  box(hall, [2.6, 1.15, 1.7], PLASTER, "solid", [0, 0.58, 0]);
  for (const x of [-1.05, -0.35, 0.35, 1.05]) {
    pillar(hall, 1.15, 0.07, VERMILION, [x, 0, 0.82]);
  }
  box(hall, [2.7, 0.12, 1.85], WOOD, "wood", [0, 1.18, 0]);
  hipRoof(hall, 3.3, 2.4, 0.72, TILE, 1.22, 0.16);
  hipRoof(hall, 2.5, 1.8, 0.42, shade(TILE, 1.08), 1.78, 0.1);
  box(hall, [0.7, 0.7, 0.08], 0x5a2e22, "wood", [0, 0.4, 0.88]);
  g.add(hall);

  // vermilion three-story pagoda
  const pagoda = group("pagoda");
  pagoda.position.set(2.15, 1.15, 0.35);
  box(pagoda, [1.15, 0.18, 1.15], 0x8d8680, "stone", [0, 0.09, 0]);
  const stories = [
    { y: 0.18, w: 0.95, h: 0.62, roof: 1.45 },
    { y: 0.95, w: 0.82, h: 0.55, roof: 1.28 },
    { y: 1.64, w: 0.7, h: 0.5, roof: 1.12 },
  ];
  for (const s of stories) {
    box(pagoda, [s.w, s.h, s.w], VERMILION, "wood", [0, s.y + s.h / 2, 0]);
    box(pagoda, [s.w * 0.28, s.h * 0.55, 0.04], 0x5a221c, "wood", [0, s.y + s.h * 0.4, s.w / 2 + 0.01]);
    hipRoof(pagoda, s.roof, s.roof, 0.28, TILE, s.y + s.h, 0.1);
  }
  cyl(pagoda, 0.035, 0.05, 0.7, GOLD, "metal", [0, 2.55, 0], 10, { metalness: 0.6, roughness: 0.3 });
  for (let i = 0; i < 5; i++) {
    torus(pagoda, 0.09 - i * 0.008, 0.012, GOLD, "metal", [0, 2.28 + i * 0.08, 0], {
      metalness: 0.55,
      roughness: 0.32,
    }).rotation.x = Math.PI / 2;
  }
  sph(pagoda, 0.05, GOLD, "metal", [0, 2.92, 0], { metalness: 0.6, roughness: 0.28 });
  g.add(pagoda);

  stoneLantern(g, [-1.8, 1.15, 1.3], 0.9);
  stoneLantern(g, [1.5, 1.15, 1.45], 0.85);
  mapleTree(g, [-2.2, 0.4, 1.5], 1.15, 0xc4452d);
  mapleTree(g, [2.4, 0.35, -1.3], 1.05, 0xd4652a);
  mapleTree(g, [-1.6, 0.5, -1.6], 0.9, 0xb83a28);
  pineTree(g, [0.2, 0.45, -2.0], 1.0);
  markLandmark(g, "kiyomizu");
  return g;
}

export function buildFushimi(): THREE.Group {
  const g = group("fushimi");
  box(g, [4.8, 0.18, 5.2], 0x7a8450, "solid", [0, 0.08, 0]);
  box(g, [1.15, 0.08, 5.0], 0xcbb892, "path", [0, 0.2, 0]);

  const toriiCount = 11;
  for (let i = 0; i < toriiCount; i++) {
    const z = 2.2 - i * 0.42;
    const scale = 1 - i * 0.012;
    const torii = makeTorii(scale);
    torii.position.set(0, 0.22, z);
    g.add(torii);
  }

  // fox statues
  makeFox(g, [-0.85, 0.22, 1.9]);
  makeFox(g, [0.85, 0.22, 1.9]);
  stoneLantern(g, [-1.3, 0.18, 0.4], 0.8);
  stoneLantern(g, [1.3, 0.18, -0.6], 0.8);
  mapleTree(g, [-1.8, 0.1, 1.6], 1.1, 0xc4452d);
  mapleTree(g, [1.9, 0.1, 0.2], 1.2, 0xd4652a);
  mapleTree(g, [-1.7, 0.1, -1.5], 1.0, 0xb83a28);
  pineTree(g, [1.8, 0.1, -1.8], 1.05);
  markLandmark(g, "fushimi");
  return g;
}

function makeTorii(scale: number): THREE.Group {
  const t = group("torii");
  t.scale.setScalar(scale);
  const h = 1.55;
  cyl(t, 0.055, 0.07, h, VERMILION, "wood", [-0.48, h / 2, 0], 10);
  cyl(t, 0.055, 0.07, h, VERMILION, "wood", [0.48, h / 2, 0], 10);
  box(t, [1.28, 0.08, 0.1], VERMILION, "wood", [0, h * 0.72, 0]);
  // kasagi with slight upward ends
  const kasagi = box(t, [1.5, 0.1, 0.16], shade(VERMILION, 0.92), "wood", [0, h + 0.02, 0]);
  kasagi.rotation.z = 0;
  box(t, [0.18, 0.08, 0.18], shade(VERMILION, 0.92), "wood", [-0.74, h + 0.06, 0]).rotation.z = 0.18;
  box(t, [0.18, 0.08, 0.18], shade(VERMILION, 0.92), "wood", [0.74, h + 0.06, 0]).rotation.z = -0.18;
  box(t, [0.12, 0.22, 0.08], 0x2b2b2b, "solid", [0, h * 0.86, 0.02]);
  return t;
}

function makeFox(parent: THREE.Object3D, position: [number, number, number]): void {
  const fox = group("fox");
  fox.position.set(...position);
  box(fox, [0.28, 0.22, 0.42], 0xd9c7a4, "stone", [0, 0.28, 0]);
  sph(fox, 0.12, 0xe6d7b8, "stone", [0, 0.46, 0.16], {}, 10);
  cone(fox, 0.05, 0.12, 0xe6d7b8, "stone", [-0.07, 0.58, 0.14], 6);
  cone(fox, 0.05, 0.12, 0xe6d7b8, "stone", [0.07, 0.58, 0.14], 6);
  box(fox, [0.22, 0.08, 0.18], 0x8d8680, "stone", [0, 0.08, 0]);
  parent.add(fox);
}

export function buildArashiyama(): THREE.Group {
  const g = group("arashiyama");
  box(g, [5.2, 0.16, 4.6], 0x5f7a45, "solid", [0, 0.06, 0]);
  box(g, [0.7, 0.06, 4.4], 0xcbb892, "path", [0, 0.16, 0]);
  waterPlane(g, 1.4, 4.4, 0x4d7f8c, [-2.1, 0.1, 0]);

  for (let i = 0; i < 28; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (0.7 + (i % 5) * 0.28);
    const z = -2.0 + (i % 14) * 0.3;
    const h = 2.4 + (i % 4) * 0.25;
    bambooStalk(g, [x, 0.12, z], h, side * 0.04);
  }
  // small arched bridge
  const bridge = group("bridge");
  bridge.position.set(-1.15, 0.18, 0.2);
  box(bridge, [1.5, 0.08, 0.42], 0xa56a3c, "wood", [0, 0.18, 0]);
  railing(bridge, 1.45, 0x8a4b2f, [0, 0.2, 0.2], true);
  railing(bridge, 1.45, 0x8a4b2f, [0, 0.2, -0.2], true);
  g.add(bridge);

  mapleTree(g, [1.9, 0.1, 1.6], 0.85, 0xc4452d);
  mapleTree(g, [2.0, 0.1, -1.5], 0.9, 0xd4652a);
  markLandmark(g, "arashiyama");
  return g;
}

export function buildEnoden(): THREE.Group {
  const g = group("enoden");
  box(g, [5.6, 0.16, 4.4], 0xc2b48a, "sand", [0, 0.06, 0.2]);
  waterPlane(g, 5.8, 2.2, 0x3d7f96, [0, 0.08, -1.7]);
  // beach foam
  box(g, [5.6, 0.04, 0.28], 0xe8f0ea, "water", [0, 0.12, -0.7]);

  // tracks
  box(g, [5.4, 0.05, 0.08], 0x4a4a4a, "metal", [0, 0.16, 0.15]);
  box(g, [5.4, 0.05, 0.08], 0x4a4a4a, "metal", [0, 0.16, 0.42]);
  for (let i = 0; i < 16; i++) {
    box(g, [0.08, 0.04, 0.42], 0x6b4a2a, "wood", [-2.5 + i * 0.34, 0.14, 0.28]);
  }

  // train
  const train = group("train");
  train.position.set(-0.6, 0.18, 0.28);
  makeTrainCar(train, 0, 0xefe6c9, 0x2f6b4f);
  makeTrainCar(train, 1.15, 0xefe6c9, 0x2f6b4f);
  g.add(train);

  // crossing
  const cross = group("crossing");
  cross.position.set(1.7, 0.16, 0.28);
  cyl(cross, 0.04, 0.04, 1.1, 0xdddddd, "metal", [-0.35, 0.55, 0.55], 8);
  cyl(cross, 0.04, 0.04, 1.1, 0xdddddd, "metal", [0.35, 0.55, 0.55], 8);
  box(cross, [0.9, 0.08, 0.08], 0xc23b2e, "accent", [0, 0.95, 0.55]).rotation.z = 0.4;
  sph(cross, 0.07, 0xff3b30, "glow", [-0.35, 1.12, 0.55], { emissive: 0xff3b30, emissiveIntensity: 0.8 });
  sph(cross, 0.07, 0xff3b30, "glow", [0.35, 1.12, 0.55], { emissive: 0xff3b30, emissiveIntensity: 0.8 });
  g.add(cross);

  // tiny station
  tinyHouse(g, [-2.1, 0.14, 1.3], 0xf0e6d2, 0x3d5a4a, 1.15);
  box(g, [1.1, 0.08, 0.4], 0x8a4b2f, "wood", [-2.1, 0.55, 1.55]);

  pineTree(g, [2.3, 0.12, 1.4], 0.9, 0x2f5a3a);
  mapleTree(g, [-2.4, 0.12, -0.2], 0.8, 0xc4452d);
  // distant sail
  const boat = group("boat");
  boat.position.set(1.4, 0.12, -2.1);
  box(boat, [0.5, 0.1, 0.18], 0xf4efe6, "paper", [0, 0.06, 0]);
  cone(boat, 0.16, 0.4, 0xf7f1e4, "paper", [0, 0.3, 0], 3).rotation.y = 0.4;
  g.add(boat);

  markLandmark(g, "enoden");
  return g;
}

function makeTrainCar(parent: THREE.Object3D, x: number, body: number, stripe: number): void {
  const car = group("car");
  car.position.set(x, 0, 0);
  box(car, [1.05, 0.42, 0.42], body, "solid", [0, 0.32, 0]);
  box(car, [1.05, 0.1, 0.43], stripe, "accent", [0, 0.22, 0]);
  box(car, [1.08, 0.08, 0.46], shade(body, 0.9), "solid", [0, 0.56, 0]);
  for (const wx of [-0.32, 0, 0.32]) {
    box(car, [0.2, 0.16, 0.02], 0x7eb0c4, "water", [wx, 0.38, 0.22]);
    box(car, [0.2, 0.16, 0.02], 0x7eb0c4, "water", [wx, 0.38, -0.22]);
  }
  cyl(car, 0.08, 0.08, 0.06, 0x222222, "metal", [-0.32, 0.1, 0.22], 10).rotation.x = Math.PI / 2;
  cyl(car, 0.08, 0.08, 0.06, 0x222222, "metal", [0.32, 0.1, 0.22], 10).rotation.x = Math.PI / 2;
  cyl(car, 0.08, 0.08, 0.06, 0x222222, "metal", [-0.32, 0.1, -0.22], 10).rotation.x = Math.PI / 2;
  cyl(car, 0.08, 0.08, 0.06, 0x222222, "metal", [0.32, 0.1, -0.22], 10).rotation.x = Math.PI / 2;
  parent.add(car);
}

export function buildFuji(): THREE.Group {
  const g = group("fuji");
  waterPlane(g, 6.7, 3.8, 0x2b7eaa, [0, 0.1, 1.55]);
  box(g, [6.6, 0.18, 1.35], 0x6d7a4a, "solid", [0, 0.08, 2.55]);
  box(g, [6.6, 0.22, 1.2], 0x5d6a42, "solid", [0, 0.1, -2.15]);

  // mountain
  const mountain = group("mountain");
  mountain.position.set(0, 0.1, -1.55);
  const geo = new THREE.ConeGeometry(2.95, 5.15, 28, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = Math.sin(x * 3.1 + z * 2.4) * 0.06 + Math.cos(z * 4.2) * 0.04;
    pos.setXYZ(i, x * (1 + n * 0.15), y, z * (1 + n * 0.15));
  }
  geo.computeVertexNormals();
  const mount = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x5d6d86, roughness: 0.88 }));
  mount.position.y = 2.55;
  mount.castShadow = true;
  mount.receiveShadow = true;
  mount.userData.tag = { role: "solid", color: 0x5d6d86 };
  mountain.add(mount);

  const snow = new THREE.Mesh(
    new THREE.ConeGeometry(1.22, 1.55, 24),
    new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.7 }),
  );
  snow.position.y = 4.28;
  snow.castShadow = true;
  snow.userData.tag = { role: "paper", color: 0xf4f1ea };
  mountain.add(snow);
  g.add(mountain);

  // reflection hint
  const refl = new THREE.Mesh(
    new THREE.ConeGeometry(2.2, 2.4, 20),
    new THREE.MeshStandardMaterial({
      color: 0x8eb8cc,
      roughness: 0.2,
      metalness: 0.15,
      transparent: true,
      opacity: 0.22,
    }),
  );
  refl.position.set(0, -0.9, -0.2);
  refl.rotation.x = Math.PI;
  refl.userData.tag = { role: "water", color: 0x8eb8cc, opacity: 0.22 };
  g.add(refl);

  mapleTree(g, [-2.4, 0.16, 2.2], 1.05, 0xc4452d);
  mapleTree(g, [2.5, 0.16, 2.1], 1.15, 0xd4652a);
  mapleTree(g, [-2.6, 0.16, 1.4], 0.85, 0xb83a28);
  pineTree(g, [2.6, 0.16, 1.3], 0.95);
  stoneLantern(g, [-1.4, 0.16, 2.35], 0.75);

  const boat = group("lake-boat");
  boat.position.set(-1.3, 0.12, 0.7);
  box(boat, [0.55, 0.1, 0.2], 0x8a4b2f, "wood", [0, 0.05, 0]);
  g.add(boat);

  markLandmark(g, "fuji");
  return g;
}

export function scatterJapan(parent: THREE.Object3D): void {
  const spots: [number, number, number, "maple" | "pine"][] = [
    [-11.2, 0.12, 2.2, "maple"],
    [-10.4, 0.12, -2.4, "pine"],
    [-6.4, 0.12, 6.2, "maple"],
    [-5.2, 0.12, -4.4, "maple"],
    [-0.4, 0.12, 6.6, "pine"],
    [4.2, 0.12, 5.8, "maple"],
    [10.4, 0.12, 2.4, "pine"],
    [10.2, 0.12, -5.2, "maple"],
    [-8.2, 0.12, -6.2, "maple"],
    [0.2, 0.12, -3.2, "pine"],
    [5.2, 0.12, -4.2, "maple"],
    [-2.2, 0.12, 5.2, "maple"],
    [-12.0, 0.12, 5.4, "maple"],
    [-11.6, 0.12, -5.6, "pine"],
    [11.4, 0.12, 5.0, "maple"],
    [11.0, 0.12, -1.2, "pine"],
    [-3.6, 0.12, 7.0, "maple"],
    [2.4, 0.12, 7.1, "pine"],
    [7.6, 0.12, 6.4, "maple"],
    [-7.4, 0.12, 0.8, "pine"],
    [3.4, 0.12, 1.6, "maple"],
    [-1.0, 0.12, -7.4, "maple"],
    [6.8, 0.12, -7.2, "pine"],
    [-9.8, 0.12, 3.8, "maple"],
    [8.8, 0.12, 0.6, "maple"],
    [-4.8, 0.12, 2.4, "pine"],
  ];
  for (const [x, y, z, kind] of spots) {
    if (kind === "maple") mapleTree(parent, [x, y, z], 0.82 + Math.abs(x % 0.3), x > 0 ? 0xd4652a : 0xc4512c);
    else pineTree(parent, [x, y, z], 0.88);
  }
  tinyHouse(parent, [-10.2, 0.12, 5.4], 0xf0e6d2, 0x3d3a42, 0.95);
  tinyHouse(parent, [10.4, 0.12, 4.2], 0xf0e6d2, 0x3d3a42, 0.9);
  tinyHouse(parent, [-11.4, 0.12, -0.6], 0xf0e6d2, 0x3d3a42, 0.8);
  tinyHouse(parent, [4.8, 0.12, 3.4], 0xf0e6d2, 0x3d3a42, 0.75);
  paperLantern(parent, [-9.4, 1.2, 4.6], 0xf0b45a);
  paperLantern(parent, [9.2, 1.15, 3.6], 0xe89a4a);
}
