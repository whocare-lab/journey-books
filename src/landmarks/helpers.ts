import * as THREE from 'three';

export type MatKind = 'solid' | 'water' | 'glow' | 'glass' | 'foliage' | 'metal' | 'paper' | 'roof';

export interface MeshOpts {
  kind?: MatKind;
  emissive?: number;
  emissiveIntensity?: number;
  opacity?: number;
  cast?: boolean;
  receive?: boolean;
}

export function mat(color: THREE.ColorRepresentation, opts: MeshOpts = {}): THREE.MeshPhysicalMaterial {
  const kind = opts.kind ?? 'solid';
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: kind === 'metal' ? 0.28 : kind === 'water' ? 0.12 : 0.62,
    metalness: kind === 'metal' ? 0.72 : 0.04,
    clearcoat: kind === 'water' || kind === 'glass' ? 0.8 : 0.08,
    transparent: (opts.opacity ?? 1) < 1 || kind === 'glass' || kind === 'water',
    opacity: opts.opacity ?? (kind === 'glass' ? 0.42 : kind === 'water' ? 0.86 : 1),
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    flatShading: true,
    side: kind === 'paper' ? THREE.DoubleSide : THREE.FrontSide,
  });
  material.userData.kind = kind;
  material.userData.baseColor = new THREE.Color(color);
  material.userData.baseEmissive = new THREE.Color(opts.emissive ?? 0x000000);
  material.userData.baseEmissiveIntensity = opts.emissiveIntensity ?? 0;
  return material;
}

export function mesh(
  geo: THREE.BufferGeometry,
  color: THREE.ColorRepresentation,
  opts: MeshOpts = {},
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat(color, opts));
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? true;
  m.userData.kind = opts.kind ?? 'solid';
  return m;
}

export function box(
  w: number,
  h: number,
  d: number,
  color: THREE.ColorRepresentation,
  opts?: MeshOpts,
): THREE.Mesh {
  return mesh(new THREE.BoxGeometry(w, h, d), color, opts);
}

export function cyl(
  rTop: number,
  rBot: number,
  h: number,
  color: THREE.ColorRepresentation,
  segs = 10,
  opts?: MeshOpts,
): THREE.Mesh {
  return mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), color, opts);
}

export function cone(
  r: number,
  h: number,
  color: THREE.ColorRepresentation,
  segs = 8,
  opts?: MeshOpts,
): THREE.Mesh {
  return mesh(new THREE.ConeGeometry(r, h, segs), color, opts);
}

export function sph(
  r: number,
  color: THREE.ColorRepresentation,
  segs = 10,
  opts?: MeshOpts,
): THREE.Mesh {
  return mesh(new THREE.SphereGeometry(r, segs, Math.max(6, segs - 2)), color, opts);
}

export function place(obj: THREE.Object3D, x: number, y: number, z: number): THREE.Object3D {
  obj.position.set(x, y, z);
  return obj;
}

export function hipRoof(
  w: number,
  d: number,
  h: number,
  color: THREE.ColorRepresentation,
): THREE.Mesh {
  const roof = cone(Math.max(w, d) * 0.72, h, color, 4, { kind: 'roof' });
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  return roof;
}

export function curvedRoof(
  w: number,
  d: number,
  h: number,
  color: THREE.ColorRepresentation,
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.quadraticCurveTo(-w * 0.28, h * 1.15, 0, h);
  shape.quadraticCurveTo(w * 0.28, h * 1.15, w / 2, 0);
  shape.lineTo(w / 2 - 0.04, -0.06);
  shape.quadraticCurveTo(0, h * 0.72, -w / 2 + 0.04, -0.06);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: false,
    steps: 1,
    curveSegments: 10,
  });
  geo.translate(0, 0, -d / 2);
  geo.rotateY(Math.PI / 2);
  return mesh(geo, color, { kind: 'roof' });
}

export function tree(scale = 1, foliage = 0x3f7a45, trunk = 0x6b4a2b): THREE.Group {
  const g = new THREE.Group();
  const t = cyl(0.06 * scale, 0.09 * scale, 0.45 * scale, trunk, 6);
  t.position.y = 0.22 * scale;
  const c1 = cone(0.38 * scale, 0.7 * scale, foliage, 7, { kind: 'foliage' });
  c1.position.y = 0.7 * scale;
  const c2 = cone(0.28 * scale, 0.55 * scale, foliage, 7, { kind: 'foliage' });
  c2.position.y = 1.05 * scale;
  g.add(t, c1, c2);
  return g;
}

export function paperTree(scale = 1, color = 0x5d8a4a): THREE.Group {
  const g = new THREE.Group();
  const trunk = box(0.08 * scale, 0.4 * scale, 0.04 * scale, 0x8a5a32, { kind: 'paper' });
  trunk.position.y = 0.2 * scale;
  const crown = mesh(new THREE.CircleGeometry(0.38 * scale, 8), color, { kind: 'paper' });
  crown.position.y = 0.62 * scale;
  g.add(trunk, crown);
  g.userData.paperCutout = true;
  return g;
}

export function addTick(group: THREE.Group, tick: (t: number, dt: number) => void): THREE.Group {
  group.userData.tick = tick;
  return group;
}

export function finishLandmark(group: THREE.Group): THREE.Group {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return group;
}
