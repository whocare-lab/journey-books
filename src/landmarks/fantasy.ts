import * as THREE from 'three';
import {
  addTick,
  box,
  cone,
  cyl,
  finishLandmark,
  hipRoof,
  mesh,
  sph,
} from './helpers';

export function buildSkyLighthouse(): THREE.Group {
  const g = new THREE.Group();
  const cliff = mesh(new THREE.DodecahedronGeometry(1.15, 0), 0x8b7a68);
  cliff.scale.set(1.3, 0.7, 1.1);
  cliff.position.y = 0.85;
  g.add(cliff);

  const underside = cone(0.9, 0.8, 0x6d5d4e, 6);
  underside.rotation.x = Math.PI;
  underside.position.y = 0.35;
  g.add(underside);

  const tower = cyl(0.22, 0.3, 1.35, 0xf2efe6, 10);
  tower.position.y = 1.85;
  const stripe = cyl(0.24, 0.24, 0.18, 0xc23b22, 10);
  stripe.position.y = 1.7;
  const lampHouse = cyl(0.28, 0.28, 0.28, 0x2c3a4a, 8, { kind: 'glass' });
  lampHouse.position.y = 2.62;
  const cap = cone(0.34, 0.28, 0x3d4a3a, 8);
  cap.position.y = 2.88;
  g.add(tower, stripe, lampHouse, cap);

  const beam = new THREE.Group();
  const light = cone(0.18, 1.6, 0xfff1b0, 8, {
    kind: 'glow',
    emissive: 0xffe08a,
    emissiveIntensity: 1.1,
    opacity: 0.45,
  });
  light.rotation.z = Math.PI / 2;
  light.position.x = 0.85;
  beam.add(light);
  beam.position.y = 2.62;
  g.add(beam);

  const cloud = sph(0.45, 0xf4f0ea, 8, { opacity: 0.7 });
  cloud.position.set(-1.1, 0.4, 0.6);
  g.add(cloud);

  return addTick(finishLandmark(g), (t) => {
    beam.rotation.y = t * 1.3;
    g.position.y = Math.sin(t * 0.8) * 0.08;
  });
}

export function buildStarlightStation(): THREE.Group {
  const g = new THREE.Group();
  const platform = box(2.6, 0.1, 1.3, 0xd9cbb0);
  platform.position.y = 0.08;
  g.add(platform);

  const canopy = mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.2, 12, 1, true, 0, Math.PI), 0xb9e3f2, {
    kind: 'glass',
    opacity: 0.38,
  });
  canopy.rotation.z = Math.PI / 2;
  canopy.position.y = 0.85;
  g.add(canopy);

  for (const x of [-1.0, 1.0]) {
    const post = cyl(0.04, 0.04, 0.85, 0xc9a227, 6, { kind: 'metal' });
    post.position.set(x, 0.5, 0.5);
    g.add(post);
  }

  const clock = cyl(0.16, 0.16, 0.05, 0xf4efe2, 12);
  clock.rotation.x = Math.PI / 2;
  clock.position.set(0, 1.15, 0.62);
  g.add(clock);

  const rail = box(2.8, 0.04, 0.06, 0x555555, { kind: 'metal' });
  rail.position.set(0, 0.16, -0.15);
  g.add(rail);

  const stars: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const star = sph(0.04, 0xfff4c4, 6, { kind: 'glow', emissive: 0xffe9a0, emissiveIntensity: 1 });
    star.position.set(-1.2 + (i % 6) * 0.45, 1.35 + (i % 3) * 0.12, -0.4 + Math.floor(i / 6) * 0.5);
    stars.push(star);
    g.add(star);
  }

  return addTick(finishLandmark(g), (t) => {
    stars.forEach((s, i) => {
      s.scale.setScalar(0.7 + Math.sin(t * 3 + i) * 0.35);
    });
  });
}

export function buildPageWaterfall(): THREE.Group {
  const g = new THREE.Group();
  const left = box(1.3, 0.08, 1.7, 0xf3ead7, { kind: 'paper' });
  left.position.set(-0.62, 1.15, 0);
  left.rotation.z = 0.18;
  const right = box(1.3, 0.08, 1.7, 0xf7f0e0, { kind: 'paper' });
  right.position.set(0.62, 1.15, 0);
  right.rotation.z = -0.18;
  g.add(left, right);

  const spine = box(0.12, 0.16, 1.72, 0x8b3a2a);
  spine.position.y = 1.05;
  g.add(spine);

  const ribbons: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const ribbon = box(0.08, 1.5, 0.04, 0x7fd4ef, {
      kind: 'glow',
      emissive: 0x6ec8ea,
      emissiveIntensity: 0.7,
      opacity: 0.7,
    });
    ribbon.position.set(-0.45 + i * 0.15, 0.45, 0.2 + (i % 2) * 0.08);
    ribbons.push(ribbon);
    g.add(ribbon);
  }

  const pool = mesh(new THREE.CircleGeometry(0.9, 20), 0x5eb4d6, { kind: 'water' });
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.04;
  g.add(pool);

  return addTick(finishLandmark(g), (t) => {
    ribbons.forEach((r, i) => {
      r.position.y = 0.45 + Math.sin(t * 2 + i) * 0.08;
      r.scale.y = 0.9 + Math.sin(t * 1.6 + i * 0.4) * 0.12;
    });
  });
}

export function buildGlassMeadow(): THREE.Group {
  const g = new THREE.Group();
  const ground = mesh(new THREE.CircleGeometry(2.1, 20), 0x7fb56a, { kind: 'foliage' });
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.03;
  g.add(ground);

  const flowers: THREE.Mesh[] = [];
  const hues = [0x9be7ff, 0xffb7e0, 0xfff1a8, 0xc7b6ff, 0xa8ffd2];
  for (let i = 0; i < 18; i++) {
    const x = ((i * 19) % 10) * 0.32 - 1.4;
    const z = ((i * 13) % 9) * 0.32 - 1.3;
    const stem = cyl(0.015, 0.02, 0.35, 0x6aa36a, 5);
    stem.position.set(x, 0.2, z);
    const bloom = sph(0.09, hues[i % hues.length], 8, {
      kind: 'glow',
      emissive: hues[i % hues.length],
      emissiveIntensity: 0.55,
      opacity: 0.85,
    });
    bloom.position.set(x, 0.42, z);
    flowers.push(bloom);
    g.add(stem, bloom);
  }

  const mill = new THREE.Group();
  const tower = cyl(0.12, 0.18, 0.9, 0xf0e6d0, 8);
  tower.position.y = 0.5;
  const hub = sph(0.08, 0xc9a227, 8, { kind: 'metal' });
  hub.position.set(0, 0.95, 0.16);
  mill.add(tower, hub);
  const blades = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const blade = box(0.08, 0.55, 0.03, 0xf7f2e6, { kind: 'paper' });
    blade.position.y = 0.28;
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    arm.add(blade);
    blades.add(arm);
  }
  blades.position.set(0, 0.95, 0.18);
  mill.add(blades);
  mill.position.set(1.25, 0, -0.7);
  g.add(mill);

  return addTick(finishLandmark(g), (t) => {
    blades.rotation.z = t * 1.4;
    flowers.forEach((f, i) => {
      f.position.y = 0.42 + Math.sin(t * 2 + i) * 0.03;
    });
  });
}

export function buildCloudObservatory(): THREE.Group {
  const g = new THREE.Group();
  const base = cyl(1.15, 1.3, 0.28, 0xcfc3ae, 12);
  base.position.y = 0.16;
  const hall = cyl(0.85, 0.9, 0.55, 0xe8e0d0, 12);
  hall.position.y = 0.55;
  const dome = mesh(
    new THREE.SphereGeometry(0.72, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    0xc9a227,
    { kind: 'metal' },
  );
  dome.position.y = 0.82;
  g.add(base, hall, dome);

  const slit = box(0.12, 0.5, 0.7, 0x2b3338);
  slit.position.set(0, 1.05, 0.2);
  g.add(slit);

  const rings = new THREE.Group();
  const ringA = mesh(new THREE.TorusGeometry(1.15, 0.035, 8, 32), 0x8fd0ea, {
    kind: 'glow',
    emissive: 0x7ec8ea,
    emissiveIntensity: 0.6,
  });
  ringA.rotation.x = 1.1;
  const ringB = mesh(new THREE.TorusGeometry(0.85, 0.03, 8, 28), 0xf0c14a, {
    kind: 'glow',
    emissive: 0xf0c14a,
    emissiveIntensity: 0.5,
  });
  ringB.rotation.y = 0.6;
  ringB.rotation.x = 0.4;
  rings.add(ringA, ringB);
  rings.position.y = 1.15;
  g.add(rings);

  const planet = sph(0.16, 0x7aa2d6, 10, { kind: 'glow', emissive: 0x6b93c9, emissiveIntensity: 0.4 });
  planet.position.set(1.15, 1.15, 0);
  g.add(planet);

  const rooflet = hipRoof(0.5, 0.5, 0.18, 0x8a6a32);
  rooflet.position.set(0.7, 0.7, 0.55);
  g.add(rooflet);

  return addTick(finishLandmark(g), (t) => {
    rings.rotation.y = t * 0.35;
    planet.position.set(Math.cos(t * 0.7) * 1.15, 1.15 + Math.sin(t * 0.7) * 0.12, Math.sin(t * 0.7) * 1.15);
  });
}
