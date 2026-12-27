import * as THREE from "three";
import type { BookDef } from "../types";
import {
  buildBukchon,
  buildGamcheon,
  buildGwangan,
  buildGwanghwamun,
  buildNamsan,
  scatterKorea,
} from "./korea";
import {
  buildLighthouse,
  buildObservatory,
  buildStation,
  buildWaterfall,
  buildWindmill,
  scatterCloud,
} from "./dream";
import { landPatch, makeTerrain, pathRibbon, stitchedTrail, waterPlane } from "./nature";
import { group } from "./kit";
import { buildKyotoAccordionWorld } from "./accordion-kyoto";
import type { AccordionRig } from "../engine/accordion";

export interface WorldBuild {
  root: THREE.Group;
  landmarks: Map<string, THREE.Group>;
  curve: THREE.CatmullRomCurve3;
  trail: THREE.Group;
  path: THREE.Mesh;
  accordion?: AccordionRig;
}

export function buildWorld(book: BookDef): WorldBuild {
  if (book.layout === "accordion" && book.id === "kyoto") {
    return buildKyotoAccordionWorld(book);
  }

  const root = group(`world-${book.id}`);
  const landmarks = new Map<string, THREE.Group>();
  const curve = new THREE.CatmullRomCurve3(
    book.pathPoints.map((p) => new THREE.Vector3(...p)),
    book.pathClosed !== false,
    "catmullrom",
    0.35,
  );

  if (book.id === "korea") buildKoreaTerrain(root);
  else buildCloudTerrain(root);

  const builders: Record<string, () => THREE.Group> =
    book.id === "korea"
      ? {
          gwanghwamun: buildGwanghwamun,
          bukchon: buildBukchon,
          namsan: buildNamsan,
          gamcheon: buildGamcheon,
          gwangan: buildGwangan,
        }
      : {
          lighthouse: buildLighthouse,
          station: buildStation,
          waterfall: buildWaterfall,
          windmill: buildWindmill,
          observatory: buildObservatory,
        };

  for (const lm of book.landmarks) {
    const built = builders[lm.id]();
    built.position.set(...lm.position);
    root.add(built);
    landmarks.set(lm.id, built);
  }

  if (book.id === "korea") scatterKorea(root);
  else scatterCloud(root);

  const pathColor = book.id === "cloud" ? 0x9ad7d0 : book.id === "korea" ? 0xc9a06a : 0xcbb892;
  const path = pathRibbon(root, curve, pathColor, 0.42);
  const trail = stitchedTrail(root, curve);

  return { root, landmarks, curve, trail, path };
}

function buildKoreaTerrain(root: THREE.Group): void {
  landPatch(
    root,
    [
      [-11.4, 6.6],
      [-6.4, 7.6],
      [-0.6, 7.0],
      [4.8, 7.2],
      [10.4, 5.8],
      [11.6, 1.0],
      [10.2, -3.8],
      [6.6, -7.8],
      [0.8, -8.6],
      [-5.0, -7.4],
      [-10.0, -5.4],
      [-11.6, -0.8],
    ],
    0x7a8450,
    0.02,
    0.16,
  );
  const hills = makeTerrain(24, 18, 0x6d7348, (x, z) => {
    return 0.1 + Math.sin(x * 0.24) * 0.12 + Math.cos(z * 0.3) * 0.1;
  });
  hills.scale.set(0.9, 1, 0.84);
  root.add(hills);
  waterPlane(root, 11, 5.2, 0x2a5570, [7.2, 0.08, -8.0]);
}

function buildCloudTerrain(root: THREE.Group): void {
  // star sea
  const sea = new THREE.Mesh(
    new THREE.CircleGeometry(18, 48),
    new THREE.MeshStandardMaterial({
      color: 0x142430,
      roughness: 0.4,
      metalness: 0.2,
      emissive: 0x0a1820,
      emissiveIntensity: 0.3,
    }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.8;
  sea.userData.tag = { role: "water", color: 0x142430 };
  root.add(sea);
}
