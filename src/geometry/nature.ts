import * as THREE from "three";
import { addMesh, box, cone, cyl, group, hipRoof, shade, sph, tag } from "./kit";

export function mapleTree(
  parent: THREE.Object3D,
  position: [number, number, number],
  scale = 1,
  leaf = 0xc4512c,
): THREE.Group {
  const g = group("maple");
  g.position.set(...position);
  g.scale.setScalar(scale);
  cyl(g, 0.055, 0.09, 0.95, 0x6b4226, "wood", [0, 0.47, 0], 8);

  const canopy = group("canopy");
  canopy.position.y = 1.05;
  const layers: [number, number, number, number, number][] = [
    [0, 0.18, 0, 0.62, 0],
    [0.28, 0.02, 0.12, 0.4, 0.4],
    [-0.26, 0.04, -0.1, 0.38, -0.5],
    [0.06, 0.38, -0.18, 0.36, 0.8],
    [-0.08, 0.34, 0.2, 0.34, -0.9],
    [0.16, 0.22, -0.22, 0.28, 1.2],
  ];
  for (const [x, y, z, r, rot] of layers) {
    const leafMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 0),
      new THREE.MeshStandardMaterial({ color: leaf, roughness: 0.82, flatShading: true }),
    );
    leafMesh.position.set(x, y, z);
    leafMesh.rotation.set(rot * 0.3, rot, rot * 0.2);
    leafMesh.castShadow = true;
    leafMesh.userData.tag = { role: "foliage", color: leaf };
    canopy.add(leafMesh);
    const highlight = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r * 0.45, 0),
      new THREE.MeshStandardMaterial({ color: shade(leaf, 1.18), roughness: 0.75, flatShading: true }),
    );
    highlight.position.set(x + 0.08, y + 0.12, z - 0.04);
    highlight.userData.tag = { role: "foliage", color: shade(leaf, 1.18) };
    canopy.add(highlight);
  }
  g.add(canopy);
  parent.add(g);
  return g;
}

export function pineTree(
  parent: THREE.Object3D,
  position: [number, number, number],
  scale = 1,
  leaf = 0x2f5a3a,
): THREE.Group {
  const g = group("pine");
  g.position.set(...position);
  g.scale.setScalar(scale);
  cyl(g, 0.05, 0.08, 0.5, 0x5a3a24, "wood", [0, 0.25, 0], 7);
  cone(g, 0.5, 0.72, leaf, "foliage", [0, 0.78, 0], 7);
  cone(g, 0.38, 0.62, shade(leaf, 1.1), "foliage", [0, 1.14, 0], 7);
  cone(g, 0.24, 0.5, shade(leaf, 1.18), "foliage", [0, 1.46, 0], 7);
  parent.add(g);
  return g;
}

export function bambooStalk(
  parent: THREE.Object3D,
  position: [number, number, number],
  height: number,
  lean = 0,
): THREE.Group {
  const g = group("bamboo");
  g.position.set(...position);
  g.rotation.z = lean;
  const segs = Math.max(5, Math.round(height / 0.34));
  const h = height / segs;
  for (let i = 0; i < segs; i++) {
    const y = h * i + h / 2;
    cyl(g, 0.04, 0.046, h * 0.9, i % 2 === 0 ? 0x6f9a45 : 0x86b352, "foliage", [0, y, 0], 7);
    cyl(g, 0.052, 0.052, 0.03, 0x4e7030, "foliage", [0, h * (i + 1), 0], 7);
  }
  for (let i = 0; i < 6; i++) {
    const leaf = box(g, [0.46, 0.012, 0.07], 0x9ccc62, "foliage", [0.2, height - 0.12 - i * 0.11, 0]);
    leaf.rotation.z = -0.55 - i * 0.06;
    leaf.rotation.y = i * 0.85;
  }
  parent.add(g);
  return g;
}

export function cloudPuff(
  parent: THREE.Object3D,
  position: [number, number, number],
  scale = 1,
  color = 0xf4efe6,
): THREE.Group {
  const g = group("cloud");
  g.position.set(...position);
  g.scale.setScalar(scale);
  const blobs: [number, number, number, number][] = [
    [0, 0, 0, 0.55],
    [0.42, -0.04, 0.08, 0.4],
    [-0.4, -0.06, -0.05, 0.38],
    [0.1, 0.22, -0.1, 0.34],
    [-0.12, 0.16, 0.16, 0.3],
  ];
  for (const [x, y, z, r] of blobs) {
    sph(g, r, color, "paper", [x, y, z], { roughness: 0.95, transparent: true, opacity: 0.92 }, 12);
  }
  parent.add(g);
  return g;
}

export function waterPlane(
  parent: THREE.Object3D,
  width: number,
  depth: number,
  color: number,
  position: [number, number, number],
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, depth, 24, 24);
  geo.rotateX(-Math.PI / 2);
  const mesh = addMesh(parent, geo, color, "water", position, {
    roughness: 0.18,
    metalness: 0.22,
    transparent: true,
    opacity: 0.92,
  });
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.userData.water = true;
  return mesh;
}

export function pathRibbon(
  parent: THREE.Object3D,
  curve: THREE.Curve<THREE.Vector3>,
  color: number,
  width = 0.22,
): THREE.Mesh {
  const points = curve.getPoints(220);
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 220, width * 0.07, 6, false);
  const mesh = addMesh(parent, geo, color, "path", [0, 0.04, 0], { roughness: 0.95 });
  mesh.castShadow = false;
  return mesh;
}

export function stitchedTrail(
  parent: THREE.Object3D,
  curve: THREE.Curve<THREE.Vector3>,
): THREE.Group {
  const g = group("stitched-trail");
  const stitches = 110;
  for (let i = 0; i < stitches; i++) {
    const t = i / stitches;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const stitch = box(g, [0.18, 0.03, 0.05], 0xb4232c, "accent", [p.x, p.y + 0.06, p.z]);
    stitch.lookAt(p.clone().add(tangent));
    stitch.rotateY(Math.PI / 2);
  }
  parent.add(g);
  return g;
}

export function makeTerrain(
  width: number,
  depth: number,
  color: number,
  heightFn: (x: number, z: number) => number,
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, depth, 72, 56);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, heightFn(x, z));
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.92 }));
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  tag(mesh, { role: "solid", color });
  return mesh;
}

export function landPatch(
  parent: THREE.Object3D,
  points: [number, number][],
  color: number,
  y = 0.04,
  thickness = 0.12,
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
  geo.rotateX(Math.PI / 2);
  const mesh = addMesh(parent, geo, color, "solid", [0, y, 0], { roughness: 0.9 });
  mesh.receiveShadow = true;
  return mesh;
}

export function tinyHouse(
  parent: THREE.Object3D,
  position: [number, number, number],
  wall: number,
  roof: number,
  scale = 1,
): THREE.Group {
  const g = group("tiny-house");
  g.position.set(...position);
  g.scale.setScalar(scale);
  box(g, [0.7, 0.48, 0.58], wall, "solid", [0, 0.24, 0]);
  hipRoof(g, 0.86, 0.74, 0.28, roof, 0.48, 0.05);
  box(g, [0.14, 0.22, 0.04], 0x5a3a24, "wood", [0, 0.14, 0.3]);
  parent.add(g);
  return g;
}
