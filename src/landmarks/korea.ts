import * as THREE from 'three';
import {
  addTick,
  box,
  cone,
  curvedRoof,
  cyl,
  finishLandmark,
  hipRoof,
  mesh,
  place,
  sph,
  tree,
} from './helpers';

export function buildGyeongbokgung(): THREE.Group {
  const g = new THREE.Group();
  const wall = 0xcfc3a8;
  const dancheong = 0x2f6f62;
  const roofC = 0x2b3330;

  const courtyard = box(3.4, 0.08, 2.6, 0xd8c7a4);
  courtyard.position.y = 0.04;
  g.add(courtyard);

  const gate = box(1.5, 0.85, 0.45, 0xb23a2e);
  gate.position.set(0, 0.5, 1.05);
  const gateRoof = hipRoof(1.9, 0.85, 0.28, roofC);
  gateRoof.position.set(0, 1.08, 1.05);
  const upper = box(1.15, 0.42, 0.38, dancheong);
  upper.position.set(0, 1.28, 1.05);
  const upperRoof = hipRoof(1.55, 0.72, 0.24, roofC);
  upperRoof.position.set(0, 1.64, 1.05);
  g.add(gate, gateRoof, upper, upperRoof);

  const hall = box(2.1, 0.7, 1.15, wall);
  hall.position.set(0, 0.42, -0.35);
  const hallRoof = hipRoof(2.55, 1.55, 0.36, roofC);
  hallRoof.position.set(0, 0.96, -0.35);
  g.add(hall, hallRoof);

  for (const x of [-1.45, 1.45]) {
    const pillar = cyl(0.07, 0.08, 0.7, 0xb23a2e, 8);
    pillar.position.set(x, 0.4, -0.35);
    g.add(pillar);
  }

  g.add(place(tree(0.7, 0x3d6a40), -1.7, 0, -1.1));
  g.add(place(tree(0.65, 0x345c38), 1.7, 0, -1.05));
  return finishLandmark(g);
}

export function buildBukchon(): THREE.Group {
  const g = new THREE.Group();
  const hill = mesh(new THREE.SphereGeometry(2.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x8aa06a);
  hill.scale.set(1.15, 0.38, 1);
  hill.position.y = 0.02;
  g.add(hill);

  const houses: Array<[number, number, number, number]> = [
    [-1.2, 0.18, 0.7, 0.9],
    [-0.35, 0.32, 0.15, 1],
    [0.55, 0.28, 0.55, 0.85],
    [-0.9, 0.42, -0.45, 0.8],
    [0.15, 0.5, -0.55, 0.95],
    [1.05, 0.22, -0.15, 0.75],
  ];
  houses.forEach(([x, y, z, s], i) => {
    const body = box(0.7 * s, 0.38 * s, 0.55 * s, i % 2 ? 0xf0e6d2 : 0xe7d7bc);
    body.position.set(x, y + 0.2 * s, z);
    const roof = curvedRoof(0.92 * s, 0.7 * s, 0.2 * s, 0x3a403c);
    roof.position.set(x, y + 0.4 * s, z);
    g.add(body, roof);
  });
  return finishLandmark(g);
}

export function buildNamsanTower(): THREE.Group {
  const g = new THREE.Group();
  const hill = cone(2.1, 1.15, 0x5d7a4a, 8);
  hill.position.y = 0.55;
  g.add(hill);

  const shaft = cyl(0.12, 0.2, 1.7, 0xd9dde3, 10, { kind: 'metal' });
  shaft.position.y = 1.9;
  const deck = cyl(0.42, 0.38, 0.18, 0xf2f4f7, 12);
  deck.position.y = 2.55;
  const dome = sph(0.28, 0x8ec8e8, 10, { kind: 'glass' });
  dome.position.y = 2.78;
  const antenna = cyl(0.025, 0.025, 0.7, 0xcfd5dc, 6, { kind: 'metal' });
  antenna.position.y = 3.2;
  const beacon = sph(0.06, 0xff5a4a, 8, { kind: 'glow', emissive: 0xff3b2a, emissiveIntensity: 1.2 });
  beacon.position.y = 3.55;
  g.add(shaft, deck, dome, antenna, beacon);

  const cable = box(2.4, 0.015, 0.015, 0x888888, { kind: 'metal' });
  cable.position.set(0.2, 1.7, 0.9);
  cable.rotation.z = -0.35;
  g.add(cable);

  const car = new THREE.Group();
  const cabin = box(0.28, 0.22, 0.22, 0xf0c14a, { kind: 'glow', emissive: 0xf0c14a, emissiveIntensity: 0.25 });
  cabin.position.y = 0;
  car.add(cabin);
  g.add(car);

  g.add(place(tree(0.6), -1.5, 0.15, 0.6));
  g.add(place(tree(0.55, 0x2f5534), 1.45, 0.1, -0.4));

  return addTick(finishLandmark(g), (t) => {
    const u = (Math.sin(t * 0.6) + 1) / 2;
    car.position.set(-1.0 + u * 2.1, 1.35 + u * 0.7, 0.9);
    beacon.scale.setScalar(0.9 + Math.sin(t * 4) * 0.15);
  });
}

export function buildGamcheon(): THREE.Group {
  const g = new THREE.Group();
  const colors = [0xf2a0b5, 0x7ec8e3, 0xf6d36b, 0x9ad18b, 0xf0b27a, 0xc3a6e0, 0xef8d7a, 0x86d0c5];
  let i = 0;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const h = 0.32 + ((row + col) % 3) * 0.08;
      const house = box(0.42, h, 0.38, colors[i % colors.length]);
      house.position.set(-0.9 + col * 0.52, 0.12 + row * 0.28 + h / 2, 0.7 - row * 0.42);
      const roof = box(0.48, 0.06, 0.44, 0xf7f1e4);
      roof.position.set(house.position.x, house.position.y + h / 2 + 0.03, house.position.z);
      g.add(house, roof);
      i++;
    }
  }
  const stairs = box(0.28, 0.08, 1.8, 0xd9c7a4);
  stairs.position.set(1.25, 0.35, 0.05);
  stairs.rotation.x = -0.45;
  g.add(stairs);
  return finishLandmark(g);
}

export function buildGwangan(): THREE.Group {
  const g = new THREE.Group();
  const water = mesh(new THREE.CircleGeometry(2.6, 28), 0x2d6f9a, { kind: 'water' });
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.02;
  g.add(water);

  const deck = box(3.6, 0.08, 0.38, 0x4d5966, { kind: 'metal' });
  deck.position.y = 0.55;
  g.add(deck);

  for (const x of [-1.15, 1.15]) {
    const tower = box(0.12, 1.35, 0.12, 0xdfe6ee, { kind: 'metal' });
    tower.position.set(x, 1.15, 0);
    const cap = box(0.28, 0.08, 0.18, 0xf0c14a, { kind: 'glow', emissive: 0xf0c14a, emissiveIntensity: 0.4 });
    cap.position.set(x, 1.85, 0);
    g.add(tower, cap);
    for (let i = 0; i < 5; i++) {
      const cable = box(0.015, 0.9 - i * 0.08, 0.015, 0xc9d4e0, { kind: 'metal' });
      cable.position.set(x + (x < 0 ? 0.18 + i * 0.16 : -0.18 - i * 0.16), 1.25 - i * 0.08, 0);
      cable.rotation.z = x < 0 ? 0.45 : -0.45;
      g.add(cable);
    }
  }

  const lights: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const lamp = sph(0.045, 0xffe08a, 6, { kind: 'glow', emissive: 0xffd36a, emissiveIntensity: 1 });
    lamp.position.set(-1.7 + i * 0.38, 0.64, 0.16);
    lights.push(lamp);
    g.add(lamp);
  }

  return addTick(finishLandmark(g), (t) => {
    lights.forEach((lamp, i) => {
      const mat = lamp.material as THREE.MeshPhysicalMaterial;
      mat.emissiveIntensity = 0.6 + Math.sin(t * 3 + i) * 0.4;
    });
  });
}
