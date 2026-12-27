import * as THREE from "three";
import type { BookDef } from "../types";
import { PANEL_W } from "./accordion-layout";
import {
  buildBukchon,
  buildGamcheon,
  buildGwangan,
  buildGwanghwamun,
  buildNamsan,
} from "./korea";
import { paperLantern } from "./kit";
import { mapleTree, pineTree } from "./nature";
import { buildAccordionScrollWorld } from "./accordion-scroll";

const PATH_Z = [2.35, 2.15, 2.45, 2.55, 2.35];
const FLIGHT_Y = 6.55;

export function buildKoreaAccordionWorld(book: BookDef) {
  return buildAccordionScrollWorld(book, {
    landmarkIds: ["gwanghwamun", "bukchon", "namsan", "gamcheon", "gwangan"],
    builders: [buildGwanghwamun, buildBukchon, buildNamsan, buildGamcheon, buildGwangan],
    grounds: [0x7a8450, 0x74684e, 0x5d7344, 0x6d7a4a, 0x3a4a58],
    pathZ: PATH_Z,
    pathY: FLIGHT_Y,
    hardcover: 0x1c2d4a,
    hardcoverEdge: 0x142238,
    fitScale: [0.88, 0.9, 0.86, 0.88, 0.9],
    landmarkOffset: [
      [PANEL_W / 2, 0.08, -0.35],
      [PANEL_W / 2, 0.08, -0.25],
      [PANEL_W / 2, 0.08, -0.45],
      [PANEL_W / 2, 0.08, -0.35],
      [PANEL_W / 2, 0.08, -0.55],
    ],
    trailColor: 0xf0b45a,
    pathColor: 0xc9a06a,
    dressPanel: dressKoreaPanel,
    localPath: (index) => {
      const z = PATH_Z[index];
      const y = FLIGHT_Y + (index === 2 || index === 4 ? 0.35 : 0);
      return [
        new THREE.Vector3(0.32, y, z),
        new THREE.Vector3(PANEL_W * 0.38, y + 0.12, z + 0.15),
        new THREE.Vector3(PANEL_W * 0.72, y + 0.08, z - 0.05),
        new THREE.Vector3(PANEL_W - 0.28, y, z),
      ];
    },
  });
}

function dressKoreaPanel(panel: { scenery: THREE.Group }, index: number): void {
  const scenery = panel.scenery;
  mapleTree(scenery, [1.15, 0.18, 3.7], 0.88, 0xc4452d);
  mapleTree(scenery, [6.35, 0.18, -3.55], 0.9, 0xd4652a);
  pineTree(scenery, [1.2, 0.18, -3.7], 0.86);
  paperLantern(scenery, [1.35, 1.2, 3.35], 0xf0b45a);
  if (index === 4) {
    paperLantern(scenery, [6.2, 1.15, 3.4], 0xe89a4a);
  }
}
