import * as THREE from "three";
import type { StyleId } from "../types";
import type { MeshTag } from "../geometry/kit";

export interface StyleLook {
  id: StyleId;
  background: THREE.Color;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
  ambient: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  sunPosition: THREE.Vector3;
  fillIntensity: number;
  exposure: number;
  bloom: number;
}

export const STYLE_LOOKS: Record<StyleId, StyleLook> = {
  popup: {
    id: "popup",
    background: new THREE.Color(0x1a120e),
    fogColor: new THREE.Color(0x1a120e),
    fogNear: 28,
    fogFar: 55,
    ambient: 0.28,
    hemiSky: new THREE.Color(0xffe2c0),
    hemiGround: new THREE.Color(0x3a2a22),
    hemiIntensity: 0.55,
    sunColor: new THREE.Color(0xffe1b8),
    sunIntensity: 1.55,
    sunPosition: new THREE.Vector3(-10, 16, 8),
    fillIntensity: 0.25,
    exposure: 1.05,
    bloom: 0.08,
  },
  blueprint: {
    id: "blueprint",
    background: new THREE.Color(0x071628),
    fogColor: new THREE.Color(0x071628),
    fogNear: 22,
    fogFar: 48,
    ambient: 0.35,
    hemiSky: new THREE.Color(0x7ec8ff),
    hemiGround: new THREE.Color(0x0a2038),
    hemiIntensity: 0.7,
    sunColor: new THREE.Color(0x9ad8ff),
    sunIntensity: 0.85,
    sunPosition: new THREE.Vector3(4, 14, 6),
    fillIntensity: 0.4,
    exposure: 1.0,
    bloom: 0.62,
  },
  ceramic: {
    id: "ceramic",
    background: new THREE.Color(0x1c120c),
    fogColor: new THREE.Color(0x1c120c),
    fogNear: 18,
    fogFar: 40,
    ambient: 0.32,
    hemiSky: new THREE.Color(0xffe2bc),
    hemiGround: new THREE.Color(0x4a3424),
    hemiIntensity: 0.58,
    sunColor: new THREE.Color(0xffe6c4),
    sunIntensity: 2.1,
    sunPosition: new THREE.Vector3(2, 14, 4),
    fillIntensity: 0.28,
    exposure: 1.18,
    bloom: 0.34,
  },
  lowpoly: {
    id: "lowpoly",
    background: new THREE.Color(0xe8a06a),
    fogColor: new THREE.Color(0xe0a070),
    fogNear: 12,
    fogFar: 38,
    ambient: 0.22,
    hemiSky: new THREE.Color(0xffc48a),
    hemiGround: new THREE.Color(0x4a3a48),
    hemiIntensity: 0.65,
    sunColor: new THREE.Color(0xffb070),
    sunIntensity: 1.7,
    sunPosition: new THREE.Vector3(-12, 5.5, -6),
    fillIntensity: 0.2,
    exposure: 1.08,
    bloom: 0.32,
  },
};

const paperCache = new Map<string, THREE.Material>();

function keyFor(tag: MeshTag, style: StyleId, bloomed: boolean, flat: boolean): string {
  return `${style}|${tag.role}|${tag.color}|${bloomed}|${flat}|${tag.opacity ?? 1}|${tag.emissive ?? 0}`;
}

export function materialFor(
  tag: MeshTag,
  style: StyleId,
  bloomed: boolean,
): THREE.Material {
  const flat = style === "lowpoly" || style === "popup";
  const key = keyFor(tag, style, bloomed, flat);
  const hit = paperCache.get(key);
  if (hit) return hit;

  let mat: THREE.Material;
  if (style === "blueprint" && !bloomed) {
    mat = new THREE.MeshBasicMaterial({
      color: 0x7ec8ff,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
  } else if (style === "ceramic") {
    mat = new THREE.MeshPhysicalMaterial({
      color: ceramicTint(tag),
      roughness: tag.role === "water" ? 0.08 : tag.role === "metal" ? 0.18 : 0.22,
      metalness: tag.role === "metal" ? 0.35 : 0.04,
      clearcoat: tag.role === "foliage" ? 0.35 : 0.85,
      clearcoatRoughness: 0.18,
      emissive: tag.emissive ?? (tag.role === "glow" ? tag.color : 0x000000),
      emissiveIntensity: tag.emissiveIntensity ?? (tag.role === "glow" ? 0.7 : 0),
      transparent: (tag.opacity ?? 1) < 1,
      opacity: tag.opacity ?? 1,
    });
  } else if (style === "popup") {
    mat = new THREE.MeshStandardMaterial({
      color: paperTint(tag),
      roughness: 0.88,
      metalness: 0.02,
      flatShading: tag.role === "foliage" || tag.role === "paper",
      emissive: tag.emissive ?? (tag.role === "glow" ? tag.color : 0x000000),
      emissiveIntensity: (tag.emissiveIntensity ?? (tag.role === "glow" ? 0.45 : 0)) * 0.7,
      transparent: (tag.opacity ?? 1) < 1,
      opacity: tag.opacity ?? 1,
    });
  } else if (style === "lowpoly") {
    mat = new THREE.MeshLambertMaterial({
      color: duskTint(tag),
      flatShading: true,
      emissive: tag.emissive ?? (tag.role === "glow" ? tag.color : 0x000000),
      emissiveIntensity: tag.emissiveIntensity ?? (tag.role === "glow" ? 0.9 : 0),
      transparent: (tag.opacity ?? 1) < 1,
      opacity: tag.opacity ?? 1,
    });
  } else {
    // bloomed blueprint
    mat = new THREE.MeshStandardMaterial({
      color: tag.role === "solid" ? 0x3f6a48 : tag.color,
      roughness: 0.55,
      metalness: tag.role === "metal" ? 0.3 : 0.05,
      emissive: tag.emissive ?? (tag.role === "glow" ? tag.color : 0x000000),
      emissiveIntensity: tag.emissiveIntensity ?? (tag.role === "glow" ? 0.8 : 0),
      transparent: (tag.opacity ?? 1) < 1,
      opacity: tag.opacity ?? 1,
    });
  }
  paperCache.set(key, mat);
  return mat;
}

function paperTint(tag: MeshTag): number {
  const c = new THREE.Color(tag.color);
  c.offsetHSL(0.01, -0.08, 0.04);
  return c.getHex();
}

function ceramicTint(tag: MeshTag): number {
  const c = new THREE.Color(tag.color);
  c.offsetHSL(0, 0.06, 0.02);
  return c.getHex();
}

function duskTint(tag: MeshTag): number {
  const c = new THREE.Color(tag.color);
  c.offsetHSL(-0.02, 0.04, -0.04);
  return c.getHex();
}

export function applyStyleToObject(
  root: THREE.Object3D,
  style: StyleId,
  progress: number,
  landmarkTs: Map<string, number>,
): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const tag = mesh.userData.tag as MeshTag | undefined;
    if (!tag) return;
    const landmarkId = (mesh.userData.landmarkId as string | undefined) ?? tag.landmarkId;
    let bloomed = true;
    if (style === "blueprint" && landmarkId) {
      const t = landmarkTs.get(landmarkId) ?? 0;
      bloomed = progress + 0.04 >= t;
    } else if (style === "blueprint" && !landmarkId) {
      bloomed = progress > 0.08;
    }
    mesh.material = materialFor(tag, style, bloomed);
    mesh.castShadow = style !== "blueprint" && tag.role !== "water" && tag.role !== "glow";
  });
}
