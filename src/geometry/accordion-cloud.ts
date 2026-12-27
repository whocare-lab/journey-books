import * as THREE from "three";
import type { BookDef } from "../types";
import { PANEL_W } from "./accordion-layout";
import {
  buildLighthouse,
  buildObservatory,
  buildStation,
  buildWaterfall,
  buildWindmill,
} from "./dream";
import { cloudPuff } from "./nature";
import { sph } from "./kit";
import { buildAccordionScrollWorld } from "./accordion-scroll";

const PATH_Z = [2.15, 2.05, 2.25, 2.15, 2.05];
const WALK_Y = 1.05;

export function buildCloudAccordionWorld(book: BookDef) {
  return buildAccordionScrollWorld(book, {
    landmarkIds: ["lighthouse", "station", "waterfall", "windmill", "observatory"],
    builders: [buildLighthouse, buildStation, buildWaterfall, buildWindmill, buildObservatory],
    grounds: [0x3d5a62, 0x3a5568, 0x3f5a58, 0x3d5a4a, 0x3a4a58],
    pathZ: PATH_Z,
    pathY: WALK_Y,
    hardcover: 0x16343a,
    hardcoverEdge: 0x0f2428,
    fitScale: [0.92, 0.9, 0.9, 0.9, 0.92],
    landmarkOffset: [
      [PANEL_W / 2, 0.08, -0.35],
      [PANEL_W / 2, 0.08, -0.25],
      [PANEL_W / 2, 0.08, -0.35],
      [PANEL_W / 2, 0.08, -0.3],
      [PANEL_W / 2, 0.08, -0.45],
    ],
    trailColor: 0xf0d48a,
    pathColor: 0x9ad7d0,
    dressPanel: dressCloudPanel,
    localPath: (index) => {
      const z = PATH_Z[index];
      return [
        new THREE.Vector3(0.32, WALK_Y, z),
        new THREE.Vector3(PANEL_W * 0.38, WALK_Y + 0.04, z + 0.1),
        new THREE.Vector3(PANEL_W * 0.72, WALK_Y + 0.02, z - 0.05),
        new THREE.Vector3(PANEL_W - 0.28, WALK_Y, z),
      ];
    },
  });
}

function dressCloudPanel(panel: { scenery: THREE.Group }, index: number): void {
  const scenery = panel.scenery;
  cloudPuff(scenery, [1.2, 1.6, 3.6], 0.7, 0xe8eef2);
  cloudPuff(scenery, [6.3, 1.4, -3.5], 0.62, 0xdde6ee);
  for (let i = 0; i < 6; i++) {
    sph(scenery, 0.04, 0xf0d48a, "glow", [1.1 + i * 0.9, 1.35 + (i % 2) * 0.2, 3.5], {
      emissive: 0xf0d48a,
      emissiveIntensity: 0.8,
    }, 6);
  }
  void index;
}
