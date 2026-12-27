import * as THREE from 'three';
import { box, cyl, sph } from '../landmarks/helpers';

export interface Travelers {
  group: THREE.Group;
  lantern: THREE.PointLight;
  tick: (t: number, walking: boolean) => void;
}

function person(coat: number, hat: boolean): THREE.Group {
  const g = new THREE.Group();
  const body = cyl(0.11, 0.14, 0.32, coat, 8);
  body.position.y = 0.28;
  const head = sph(0.12, 0xf0d2b4, 10);
  head.position.y = 0.52;
  const legL = box(0.07, 0.18, 0.08, 0x2c3340);
  legL.position.set(-0.05, 0.1, 0);
  const legR = box(0.07, 0.18, 0.08, 0x2c3340);
  legR.position.set(0.05, 0.1, 0);
  g.add(body, head, legL, legR);
  if (hat) {
    const brim = cyl(0.18, 0.18, 0.03, 0xd8b56a, 10);
    brim.position.y = 0.62;
    const crown = cyl(0.1, 0.12, 0.1, 0xc9a24e, 8);
    crown.position.y = 0.68;
    g.add(brim, crown);
  } else {
    const hair = sph(0.125, 0x3a2a22, 8);
    hair.position.y = 0.56;
    hair.scale.set(1, 0.7, 1);
    g.add(hair);
  }
  g.userData.legL = legL;
  g.userData.legR = legR;
  return g;
}

export function createTravelers(): Travelers {
  const group = new THREE.Group();
  const left = person(0x3d6ea8, true);
  const right = person(0xc4453a, false);
  left.position.x = -0.2;
  right.position.x = 0.2;
  group.add(left, right);

  const lanternMesh = sph(0.07, 0xffe1a0, 8);
  const lanternMat = lanternMesh.material as THREE.MeshPhysicalMaterial;
  lanternMat.emissive = new THREE.Color(0xffc878);
  lanternMat.emissiveIntensity = 1.2;
  lanternMesh.position.set(0.02, 0.42, 0.16);
  group.add(lanternMesh);

  const lantern = new THREE.PointLight(0xffc878, 0, 7, 1.6);
  lantern.position.set(0, 0.55, 0.2);
  group.add(lantern);

  return {
    group,
    lantern,
    tick: (t, walking) => {
      const swing = walking ? Math.sin(t * 8) * 0.35 : 0;
      const bob = walking ? Math.abs(Math.sin(t * 8)) * 0.03 : 0;
      left.position.y = bob;
      right.position.y = bob;
      (left.userData.legL as THREE.Object3D).rotation.x = swing;
      (left.userData.legR as THREE.Object3D).rotation.x = -swing;
      (right.userData.legL as THREE.Object3D).rotation.x = -swing;
      (right.userData.legR as THREE.Object3D).rotation.x = swing;
    },
  };
}
