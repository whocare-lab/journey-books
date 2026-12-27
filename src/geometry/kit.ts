import * as THREE from "three";

export type MeshRole =
  | "solid"
  | "roof"
  | "wood"
  | "stone"
  | "foliage"
  | "water"
  | "glow"
  | "metal"
  | "paper"
  | "accent"
  | "sand"
  | "path";

export interface MeshTag {
  role: MeshRole;
  color: number;
  landmarkId?: string;
  emissive?: number;
  emissiveIntensity?: number;
  opacity?: number;
}

const geoCache = new Map<string, THREE.BufferGeometry>();

function cached(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  const hit = geoCache.get(key);
  if (hit) return hit;
  const geo = make();
  geoCache.set(key, geo);
  return geo;
}

export function tag(mesh: THREE.Object3D, data: MeshTag): void {
  mesh.userData.tag = data;
  mesh.traverse((child) => {
    if (!child.userData.tag) child.userData.tag = data;
  });
}

export function stdMat(color: number, extras: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.04,
    ...extras,
  });
}

export function addMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  color: number,
  role: MeshRole,
  position: [number, number, number] = [0, 0, 0],
  extras: THREE.MeshStandardMaterialParameters = {},
): THREE.Mesh {
  const material = stdMat(color, extras);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = role !== "water" && role !== "glow";
  mesh.receiveShadow = role !== "glow";
  tag(mesh, {
    role,
    color,
    emissive: extras.emissive ? Number(extras.emissive) : undefined,
    emissiveIntensity: extras.emissiveIntensity,
    opacity: extras.opacity,
  });
  parent.add(mesh);
  return mesh;
}

export function box(
  parent: THREE.Object3D,
  size: [number, number, number],
  color: number,
  role: MeshRole,
  position: [number, number, number],
  extras?: THREE.MeshStandardMaterialParameters,
): THREE.Mesh {
  const geo = cached(`box:${size.join(",")}`, () => new THREE.BoxGeometry(...size));
  return addMesh(parent, geo, color, role, position, extras);
}

export function cyl(
  parent: THREE.Object3D,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  color: number,
  role: MeshRole,
  position: [number, number, number],
  segments = 18,
  extras?: THREE.MeshStandardMaterialParameters,
): THREE.Mesh {
  const geo = cached(
    `cyl:${radiusTop},${radiusBottom},${height},${segments}`,
    () => new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
  );
  return addMesh(parent, geo, color, role, position, extras);
}

export function cone(
  parent: THREE.Object3D,
  radius: number,
  height: number,
  color: number,
  role: MeshRole,
  position: [number, number, number],
  segments = 18,
  extras?: THREE.MeshStandardMaterialParameters,
): THREE.Mesh {
  const geo = cached(
    `cone:${radius},${height},${segments}`,
    () => new THREE.ConeGeometry(radius, height, segments),
  );
  return addMesh(parent, geo, color, role, position, extras);
}

export function sph(
  parent: THREE.Object3D,
  radius: number,
  color: number,
  role: MeshRole,
  position: [number, number, number],
  extras?: THREE.MeshStandardMaterialParameters,
  segs = 18,
): THREE.Mesh {
  const geo = cached(`sph:${radius},${segs}`, () => new THREE.SphereGeometry(radius, segs, segs));
  return addMesh(parent, geo, color, role, position, extras);
}

export function torus(
  parent: THREE.Object3D,
  radius: number,
  tube: number,
  color: number,
  role: MeshRole,
  position: [number, number, number],
  extras?: THREE.MeshStandardMaterialParameters,
): THREE.Mesh {
  const geo = cached(`tor:${radius},${tube}`, () => new THREE.TorusGeometry(radius, tube, 10, 28));
  return addMesh(parent, geo, color, role, position, extras);
}

export function group(name?: string): THREE.Group {
  const g = new THREE.Group();
  if (name) g.name = name;
  return g;
}

/** Japanese / East-Asian hip roof with lifted eaves and a ridge cap. */
export function hipRoof(
  parent: THREE.Object3D,
  width: number,
  depth: number,
  height: number,
  color: number,
  y: number,
  lift = 0.12,
): THREE.Group {
  const roof = group("hip-roof");
  const hw = width / 2;
  const hd = depth / 2;
  const ridge = Math.max(0.18, width * 0.18);

  const positions: number[] = [];
  const indices: number[] = [];

  const pushQuad = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
  ) => {
    const i = positions.length / 3;
    positions.push(...a, ...b, ...c, ...d);
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
  ) => {
    const i = positions.length / 3;
    positions.push(...a, ...b, ...c);
    indices.push(i, i + 1, i + 2);
  };

  const eaveY = lift;
  pushQuad([-hw, eaveY, hd], [hw, eaveY, hd], [ridge, height, 0], [-ridge, height, 0]);
  pushQuad([hw, eaveY, -hd], [-hw, eaveY, -hd], [-ridge, height, 0], [ridge, height, 0]);
  pushTri([-hw, eaveY, -hd], [-hw, eaveY, hd], [-ridge, height, 0]);
  pushTri([hw, eaveY, hd], [hw, eaveY, -hd], [ridge, height, 0]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = addMesh(roof, geo, color, "roof", [0, 0, 0], { roughness: 0.55, metalness: 0.08 });
  mesh.castShadow = true;

  // ridge beam
  box(roof, [ridge * 2.15, 0.08, 0.12], color, "roof", [0, height + 0.02, 0]);
  // eave fascia
  box(roof, [width + 0.08, 0.06, 0.08], shade(color, 0.82), "roof", [0, lift - 0.02, hd]);
  box(roof, [width + 0.08, 0.06, 0.08], shade(color, 0.82), "roof", [0, lift - 0.02, -hd]);
  box(roof, [0.08, 0.06, depth + 0.08], shade(color, 0.82), "roof", [hw, lift - 0.02, 0]);
  box(roof, [0.08, 0.06, depth + 0.08], shade(color, 0.82), "roof", [-hw, lift - 0.02, 0]);

  roof.position.y = y;
  parent.add(roof);
  return roof;
}

/** Curved East-Asian roof used for hanok / palace gates. */
export function curvedRoof(
  parent: THREE.Object3D,
  width: number,
  depth: number,
  height: number,
  color: number,
  y: number,
): THREE.Group {
  const roof = group("curved-roof");
  const hw = width / 2;
  const hd = depth / 2;
  const segsX = 10;
  const segsZ = 8;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let iz = 0; iz <= segsZ; iz++) {
    const v = iz / segsZ;
    const z = THREE.MathUtils.lerp(-hd, hd, v);
    const ridgeFactor = 1 - Math.abs(v - 0.5) * 2;
    for (let ix = 0; ix <= segsX; ix++) {
      const u = ix / segsX;
      const x = THREE.MathUtils.lerp(-hw, hw, u);
      const edge = Math.max(Math.abs(u - 0.5) * 2, Math.abs(v - 0.5) * 2);
      const cornerLift = Math.pow(Math.abs(u - 0.5) * 2, 2.2) * Math.pow(Math.abs(v - 0.5) * 2, 1.4) * 0.22;
      const yPos = height * ridgeFactor * (1 - Math.pow(Math.abs(u - 0.5) * 1.15, 1.6) * 0.15) + cornerLift - edge * 0.04;
      positions.push(x, yPos, z);
    }
  }
  for (let iz = 0; iz < segsZ; iz++) {
    for (let ix = 0; ix < segsX; ix++) {
      const a = iz * (segsX + 1) + ix;
      const b = a + 1;
      const c = a + (segsX + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  addMesh(roof, geo, color, "roof", [0, 0, 0], { roughness: 0.5, side: THREE.DoubleSide });
  box(roof, [width * 0.42, 0.07, 0.1], shade(color, 1.1), "roof", [0, height + 0.02, 0]);
  roof.position.y = y;
  parent.add(roof);
  return roof;
}

export function shade(color: number, factor: number): number {
  const c = new THREE.Color(color);
  c.multiplyScalar(factor);
  return c.getHex();
}

export function pillar(
  parent: THREE.Object3D,
  height: number,
  radius: number,
  color: number,
  position: [number, number, number],
): void {
  cyl(parent, radius * 0.92, radius, height, color, "wood", [position[0], position[1] + height / 2, position[2]], 12);
  cyl(parent, radius * 1.25, radius * 1.25, 0.08, shade(color, 0.8), "wood", [position[0], position[1] + 0.04, position[2]], 12);
}

export function railing(
  parent: THREE.Object3D,
  length: number,
  color: number,
  position: [number, number, number],
  alongX = true,
): void {
  const posts = Math.max(3, Math.round(length / 0.38));
  for (let i = 0; i <= posts; i++) {
    const t = i / posts - 0.5;
    const x = alongX ? position[0] + t * length : position[0];
    const z = alongX ? position[2] : position[2] + t * length;
    cyl(parent, 0.035, 0.035, 0.42, color, "wood", [x, position[1] + 0.21, z], 8);
  }
  if (alongX) {
    box(parent, [length, 0.05, 0.05], color, "wood", [position[0], position[1] + 0.4, position[2]]);
    box(parent, [length, 0.04, 0.04], color, "wood", [position[0], position[1] + 0.22, position[2]]);
  } else {
    box(parent, [0.05, 0.05, length], color, "wood", [position[0], position[1] + 0.4, position[2]]);
    box(parent, [0.04, 0.04, length], color, "wood", [position[0], position[1] + 0.22, position[2]]);
  }
}

export function stoneLantern(parent: THREE.Object3D, position: [number, number, number], scale = 1): THREE.Group {
  const g = group("stone-lantern");
  g.position.set(...position);
  g.scale.setScalar(scale);
  cyl(g, 0.16, 0.2, 0.1, 0x8d8680, "stone", [0, 0.05, 0], 8);
  cyl(g, 0.07, 0.08, 0.38, 0x9a938c, "stone", [0, 0.28, 0], 8);
  box(g, [0.28, 0.22, 0.28], 0xa39c94, "stone", [0, 0.56, 0]);
  box(g, [0.18, 0.14, 0.02], 0xf2d7a2, "glow", [0, 0.56, 0.14], {
    emissive: 0xf0c27a,
    emissiveIntensity: 0.55,
  });
  hipRoof(g, 0.42, 0.42, 0.16, 0x6f6862, 0.68, 0.04);
  sph(g, 0.05, 0x8d8680, "stone", [0, 0.9, 0]);
  parent.add(g);
  return g;
}

export function paperLantern(parent: THREE.Object3D, position: [number, number, number], color = 0xf0b45a): THREE.Group {
  const g = group("paper-lantern");
  g.position.set(...position);
  sph(g, 0.16, color, "glow", [0, 0, 0], { emissive: color, emissiveIntensity: 0.85, roughness: 0.4 });
  cyl(g, 0.04, 0.04, 0.06, 0x5a3a22, "wood", [0, 0.18, 0], 8);
  cyl(g, 0.04, 0.04, 0.06, 0x5a3a22, "wood", [0, -0.18, 0], 8);
  parent.add(g);
  return g;
}

export function markLandmark(root: THREE.Object3D, landmarkId: string): void {
  root.userData.landmarkId = landmarkId;
  root.traverse((obj) => {
    obj.userData.landmarkId = landmarkId;
    if (obj.userData.tag) obj.userData.tag.landmarkId = landmarkId;
  });
}

export function disposeCache(): void {
  for (const geo of geoCache.values()) geo.dispose();
  geoCache.clear();
}
