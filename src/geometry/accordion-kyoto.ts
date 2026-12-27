import * as THREE from "three";
import type { BookDef } from "../types";
import { PANEL_D, PANEL_W } from "./accordion-layout";
import {
  buildArashiyama,
  buildEnoden,
  buildFuji,
  buildFushimi,
  buildKiyomizu,
} from "./japan";
import { box, paperLantern } from "./kit";
import { mapleTree, pineTree, tinyHouse, waterPlane } from "./nature";
import { buildAccordionScrollWorld, refreshAccordionCurve } from "./accordion-scroll";

export { refreshAccordionCurve };

const PATH_Z = [1.15, -0.35, 0.85, -0.55, 2.05];

export function buildKyotoAccordionWorld(book: BookDef) {
  return buildAccordionScrollWorld(book, {
    landmarkIds: ["kiyomizu", "fushimi", "arashiyama", "enoden", "fuji"],
    builders: [buildKiyomizu, buildFushimi, buildArashiyama, buildEnoden, buildFuji],
    grounds: [0x7d8a52, 0x74844c, 0x5f7a45, 0xc2b48a, 0x6d7a4a],
    pathZ: PATH_Z,
    pathY: 0.26,
    hardcover: 0x7a2420,
    hardcoverEdge: 0x5a1c18,
    fitScale: [0.9, 0.9, 0.8, 0.9, 1.02],
    landmarkOffset: [
      [PANEL_W / 2, 0.08, 0.05],
      [PANEL_W / 2, 0.08, 0.05],
      [PANEL_W / 2, 0.08, 0.05],
      [PANEL_W / 2, 0.08, 0.05],
      [PANEL_W / 2 - 0.55, 0.08, -0.35],
    ],
    trailColor: 0xb4232c,
    pathColor: 0xcbb892,
    dressPanel: dressKyotoPanel,
    localPath: (index) => {
      if (index === 4) {
        return [
          new THREE.Vector3(0.32, 0.26, 1.55),
          new THREE.Vector3(PANEL_W * 0.34, 0.28, 2.05),
          new THREE.Vector3(PANEL_W * 0.58, 0.27, 2.15),
          new THREE.Vector3(PANEL_W - 0.42, 0.26, 2.05),
        ];
      }
      const z0 = PATH_Z[index];
      const z1 = PATH_Z[Math.min(index + 1, PATH_Z.length - 1)];
      return [
        new THREE.Vector3(0.32, 0.26, z0),
        new THREE.Vector3(PANEL_W * 0.38, 0.28, z0 * 0.35 + 0.55),
        new THREE.Vector3(PANEL_W * 0.72, 0.27, z1 * 0.4 - 0.15),
        new THREE.Vector3(PANEL_W - 0.28, 0.26, z1),
      ];
    },
  });
}

function dressKyotoPanel(panel: { sheet: THREE.Group; scenery: THREE.Group }, index: number): void {
  box(panel.sheet, [PANEL_W - 0.08, 0.05, 1.15], 0x8a6238, "solid", [PANEL_W / 2, 0.16, -PANEL_D / 2 + 0.72]);
  box(panel.sheet, [PANEL_W - 0.08, 0.05, 0.85], 0x6f8a48, "solid", [PANEL_W / 2, 0.16, PANEL_D / 2 - 0.58]);

  const scenery = panel.scenery;
  if (index === 0) {
    mapleTree(scenery, [1.15, 0.18, 3.6], 0.95, 0xc4452d);
    mapleTree(scenery, [6.3, 0.18, -3.5], 1.05, 0xd4652a);
    pineTree(scenery, [1.3, 0.18, -3.8], 0.9);
    tinyHouse(scenery, [6.15, 0.18, 3.7], 0xf0e6d2, 0x3d3a42, 0.82);
    paperLantern(scenery, [1.4, 1.15, 2.4], 0xf0b45a);
  } else if (index === 1) {
    mapleTree(scenery, [1.2, 0.18, 3.7], 1.0, 0xc4452d);
    mapleTree(scenery, [6.35, 0.18, 3.4], 0.92, 0xd4652a);
    pineTree(scenery, [1.15, 0.18, -3.6], 0.95);
    mapleTree(scenery, [6.2, 0.18, -3.7], 0.88, 0xb83a28);
  } else if (index === 2) {
    waterPlane(scenery, PANEL_W - 0.3, 1.35, 0x4d7f8c, [PANEL_W / 2, 0.18, 3.85]);
    mapleTree(scenery, [1.15, 0.18, 3.55], 0.82, 0xc4452d);
    mapleTree(scenery, [6.35, 0.18, 3.4], 0.78, 0xd4652a);
    pineTree(scenery, [1.2, 0.18, -3.7], 0.86);
    mapleTree(scenery, [6.3, 0.18, -3.55], 0.84, 0xb83a28);
  } else if (index === 3) {
    waterPlane(scenery, PANEL_W - 0.22, 2.6, 0x3d7f96, [PANEL_W / 2, 0.18, 3.55]);
    box(scenery, [PANEL_W - 0.2, 0.04, 0.28], 0xe8f0ea, "water", [PANEL_W / 2, 0.2, 2.15]);
    pineTree(scenery, [1.15, 0.18, -3.5], 0.88, 0x2f5a3a);
    mapleTree(scenery, [6.3, 0.18, -3.4], 0.84, 0xc4452d);
    tinyHouse(scenery, [1.25, 0.18, -2.3], 0xf0e6d2, 0x3d5a4a, 0.78);
  } else {
    waterPlane(scenery, PANEL_W - 0.28, 3.4, 0x3f7388, [PANEL_W / 2, 0.18, 2.55]);
    mapleTree(scenery, [1.2, 0.18, -3.6], 1.0, 0xc4452d);
    mapleTree(scenery, [6.25, 0.18, 3.7], 0.95, 0xd4652a);
    pineTree(scenery, [6.3, 0.18, -3.5], 0.92);
    paperLantern(scenery, [1.35, 1.12, 3.5], 0xe89a4a);
  }
}
