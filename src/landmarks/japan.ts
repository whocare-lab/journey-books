import * as THREE from 'three';
import {
  addTick,
  box,
  cone,
  cyl,
  finishLandmark,
  hipRoof,
  mesh,
  place,
  sph,
  tree,
} from './helpers';

export function buildKiyomizu(): THREE.Group {
  const g = new THREE.Group();
  const wood = 0x8b5a2b;
  const vermilion = 0xc23b22;
  const darkRoof = 0x3a332c;
  const plaster = 0xf0e2c8;

  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 4; j++) {
      const stilt = cyl(0.045, 0.055, 1.15, wood, 6);
      stilt.position.set(-1.15 + i * 0.46, 0.57, -0.7 + j * 0.46);
      g.add(stilt);
    }
  }

  const stage = box(2.9, 0.1, 2.05, 0xa56b38);
  stage.position.y = 1.18;
  g.add(stage);

  const hall = box(1.7, 0.72, 1.15, plaster);
  hall.position.set(-0.15, 1.6, -0.1);
  g.add(hall);

  const hallRoof = hipRoof(2.15, 1.55, 0.42, darkRoof);
  hallRoof.position.set(-0.15, 2.12, -0.1);
  g.add(hallRoof);

  const ridge = box(1.9, 0.08, 0.12, 0x2b261f);
  ridge.position.set(-0.15, 2.32, -0.1);
  g.add(ridge);

  const pagoda = new THREE.Group();
  pagoda.position.set(1.35, 0, 0.55);
  for (let i = 0; i < 3; i++) {
    const body = box(0.42 - i * 0.05, 0.38, 0.42 - i * 0.05, vermilion);
    body.position.y = 0.55 + i * 0.52;
    const roof = hipRoof(0.78 - i * 0.1, 0.78 - i * 0.1, 0.16, darkRoof);
    roof.position.y = 0.78 + i * 0.52;
    pagoda.add(body, roof);
  }
  const spire = cyl(0.02, 0.03, 0.38, 0xd4b15a, 6, { kind: 'metal' });
  spire.position.y = 2.15;
  pagoda.add(spire);
  g.add(pagoda);

  g.add(place(tree(0.85, 0x3d6b3a), -1.7, 0, 0.9));
  g.add(place(tree(0.7, 0xc45c4a), 1.9, 0, -0.8));
  return finishLandmark(g);
}

export function buildFushimiInari(): THREE.Group {
  const g = new THREE.Group();
  const vermilion = 0xd4451f;
  const ink = 0x1d1a17;

  for (let i = 0; i < 9; i++) {
    const z = -1.7 + i * 0.42;
    const scale = 1 - i * 0.035;
    const gate = new THREE.Group();
    const left = box(0.09, 1.15 * scale, 0.09, vermilion);
    left.position.set(-0.38 * scale, 0.58 * scale, 0);
    const right = box(0.09, 1.15 * scale, 0.09, vermilion);
    right.position.set(0.38 * scale, 0.58 * scale, 0);
    const top = box(1.05 * scale, 0.1, 0.16, vermilion);
    top.position.y = 1.18 * scale;
    const cap = box(1.18 * scale, 0.07, 0.2, ink);
    cap.position.y = 1.28 * scale;
    const mid = box(0.86 * scale, 0.07, 0.1, vermilion);
    mid.position.y = 0.92 * scale;
    gate.add(left, right, top, cap, mid);
    gate.position.set(0, 0, z);
    g.add(gate);
  }

  const foxL = sph(0.12, 0xe8d7b0, 8);
  foxL.position.set(-0.7, 0.16, 1.55);
  const foxR = sph(0.12, 0xe8d7b0, 8);
  foxR.position.set(0.7, 0.16, 1.55);
  g.add(foxL, foxR);
  g.add(place(tree(0.9), -1.5, 0, -1.4));
  g.add(place(tree(0.75, 0x2f5a34), 1.55, 0, 0.4));
  return finishLandmark(g);
}

export function buildArashiyama(): THREE.Group {
  const g = new THREE.Group();
  const stalks: THREE.Object3D[] = [];
  for (let i = 0; i < 28; i++) {
    const x = ((i * 17) % 10) * 0.28 - 1.3;
    const z = ((i * 11) % 9) * 0.28 - 1.2;
    if (Math.abs(x) < 0.28 && z > -0.2 && z < 0.8) continue;
    const h = 1.8 + ((i * 13) % 7) * 0.18;
    const stalk = cyl(0.035, 0.045, h, 0x6f9a3c, 6, { kind: 'foliage' });
    stalk.position.set(x, h / 2, z);
    const leaf = cone(0.16, 0.38, 0x8fbf55, 5, { kind: 'foliage' });
    leaf.position.set(x, h + 0.05, z);
    g.add(stalk, leaf);
    stalks.push(stalk, leaf);
  }

  const bridge = box(1.8, 0.08, 0.42, 0x8a5a32);
  bridge.position.set(0, 0.22, 0.35);
  const railL = box(1.8, 0.18, 0.04, 0x6d4526);
  railL.position.set(0, 0.34, 0.54);
  const railR = railL.clone();
  railR.position.z = 0.16;
  g.add(bridge, railL, railR);

  return addTick(finishLandmark(g), (t) => {
    stalks.forEach((s, i) => {
      s.rotation.z = Math.sin(t * 1.4 + i * 0.35) * 0.045;
    });
  });
}

export function buildEnoden(): THREE.Group {
  const g = new THREE.Group();
  const sea = mesh(new THREE.CircleGeometry(2.4, 28), 0x3aa0c8, { kind: 'water' });
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0.2, 0.02, -1.35);
  g.add(sea);

  const shore = box(4.2, 0.08, 1.5, 0xd9c39a);
  shore.position.set(0, 0.04, 0.55);
  g.add(shore);

  const railA = box(3.6, 0.04, 0.05, 0x4a4a4a, { kind: 'metal' });
  railA.position.set(0, 0.1, 0.42);
  const railB = railA.clone();
  railB.position.z = 0.68;
  g.add(railA, railB);

  const train = new THREE.Group();
  const body = box(1.15, 0.38, 0.32, 0x2f8f4e);
  body.position.y = 0.34;
  const cabin = box(0.28, 0.22, 0.3, 0xf2efe4);
  cabin.position.set(0.38, 0.42, 0);
  const stripe = box(1.16, 0.06, 0.33, 0xf4d35e);
  stripe.position.y = 0.28;
  train.add(body, cabin, stripe);
  for (const x of [-0.38, 0.38]) {
    const w1 = cyl(0.07, 0.07, 0.06, 0x222222, 8, { kind: 'metal' });
    w1.rotation.z = Math.PI / 2;
    w1.position.set(x, 0.12, 0.16);
    const w2 = w1.clone();
    w2.position.z = -0.16;
    train.add(w1, w2);
  }
  train.position.set(-1.4, 0, 0.55);
  g.add(train);

  const pole = cyl(0.03, 0.03, 0.7, 0xeeeeee, 6);
  pole.position.set(0.9, 0.4, 0.95);
  const arm = box(0.7, 0.05, 0.05, 0xd23b2f);
  arm.position.set(0.62, 0.68, 0.95);
  g.add(pole, arm);

  const station = box(0.7, 0.42, 0.4, 0xf3ead2);
  station.position.set(-1.6, 0.28, 1.15);
  const sroof = hipRoof(0.9, 0.55, 0.18, 0x3d4a3a);
  sroof.position.set(-1.6, 0.56, 1.15);
  g.add(station, sroof);

  return addTick(finishLandmark(g), (t) => {
    train.position.x = Math.sin(t * 0.45) * 1.35;
    sea.rotation.z = t * 0.05;
  });
}

export function buildFuji(): THREE.Group {
  const g = new THREE.Group();
  const mountain = cone(2.15, 2.35, 0x6d7f9a, 9);
  mountain.position.y = 1.15;
  const snow = cone(0.95, 0.85, 0xf4f7fb, 9);
  snow.position.y = 2.05;
  g.add(mountain, snow);

  const lake = mesh(new THREE.CircleGeometry(1.7, 28), 0x4f8fb8, { kind: 'water' });
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0.15, 0.03, 1.55);
  g.add(lake);

  const reflection = cone(1.3, 1.1, 0x9eb6cc, 9, { opacity: 0.28, kind: 'water' });
  reflection.rotation.x = Math.PI;
  reflection.position.set(0.05, -0.15, 1.55);
  g.add(reflection);

  g.add(place(tree(0.7, 0x355e3a), -1.8, 0, 0.4));
  g.add(place(tree(0.55, 0x2c4d32), 1.7, 0, 0.2));
  const shrine = box(0.35, 0.28, 0.28, 0xc23b22);
  shrine.position.set(-1.15, 0.16, 1.35);
  g.add(shrine);
  return finishLandmark(g);
}
