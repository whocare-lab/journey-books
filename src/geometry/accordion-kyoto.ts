import * as THREE from "three";
import type { BookDef } from "../types";
import {
  applyAccordionFolds,
  collectWorldPath,
  createAccordionRig,
  type AccordionRig,
} from "../engine/accordion";
import { ACCORDION_PANELS, PANEL_D, PANEL_THICK, PANEL_W } from "./accordion-layout";
import {
  buildArashiyama,
  buildEnoden,
  buildFuji,
  buildFushimi,
  buildKiyomizu,
} from "./japan";
import { box, group, markLandmark, paperLantern } from "./kit";
import { mapleTree, pineTree, tinyHouse, waterPlane } from "./nature";

const LAND_BUILDERS = [buildKiyomizu, buildFushimi, buildArashiyama, buildEnoden, buildFuji];
const LAND_IDS = ["kiyomizu", "fushimi", "arashiyama", "enoden", "fuji"] as const;
const PANEL_GROUND = [0x7d8a52, 0x74844c, 0x5f7a45, 0xc2b48a, 0x6d7a4a];
const PATH_Z = [1.15, -0.35, 0.85, -0.55, 2.05];

export function buildKyotoAccordionWorld(book: BookDef): {
  root: THREE.Group;
  landmarks: Map<string, THREE.Group>;
  curve: THREE.CatmullRomCurve3;
  trail: THREE.Group;
  path: THREE.Mesh;
  accordion: AccordionRig;
} {
  const root = group(`world-${book.id}`);
  const rig = createAccordionRig();
  root.add(rig.root);

  const landmarks = new Map<string, THREE.Group>();
  const trail = group("stitched-trail");
  const path = group("path-ribbon");
  root.add(trail, path);

  addHardcovers(rig);

  for (let i = 0; i < ACCORDION_PANELS; i++) {
    const panel = rig.panels[i];
    dressPanel(panel, i);
    addCrease(panel.sheet, i);

    const landmark = LAND_BUILDERS[i]();
    landmark.position.set(i === 4 ? PANEL_W / 2 - 0.55 : PANEL_W / 2, 0.08, i === 4 ? -0.35 : 0.05);
    landmark.userData.fitScale = i === 2 ? 0.8 : i === 4 ? 1.02 : 0.9;
    landmark.scale.setScalar(landmark.userData.fitScale);
    panel.scenery.add(landmark);
    panel.landmark = landmark;
    landmarks.set(LAND_IDS[i], landmark);
    markLandmark(panel.body, LAND_IDS[i]);

    const localPath = makeLocalPath(i);
    rig.localPaths[i] = localPath;
    addPanelTrail(trail, panel.scenery, localPath);
    addPanelPath(path, panel.scenery, localPath);
  }

  applyAccordionFolds(rig, 0);
  const curve = new THREE.CatmullRomCurve3(collectWorldPath(rig), false, "catmullrom", 0.28);
  const dummyPath = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ visible: false }));
  dummyPath.visible = false;

  return { root, landmarks, curve, trail, path: dummyPath, accordion: rig };
}

export function refreshAccordionCurve(rig: AccordionRig, curve: THREE.CatmullRomCurve3): void {
  curve.points = collectWorldPath(rig);
  curve.closed = false;
  curve.updateArcLengths();
}

function dressPanel(panel: { sheet: THREE.Group; scenery: THREE.Group }, index: number): void {
  const page = makePaperPanel(index);
  panel.sheet.add(page);

  const ground = box(
    panel.sheet,
    [PANEL_W - 0.18, 0.1, PANEL_D - 0.28],
    PANEL_GROUND[index],
    index === 3 ? "sand" : "solid",
    [PANEL_W / 2, PANEL_THICK / 2 + 0.06, 0],
  );
  ground.receiveShadow = true;

  // continuous autumn belt so neighboring panels meet without blank gaps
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

function makePaperPanel(index: number): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = index % 2 === 0 ? "#f3ead6" : "#efe4cc";
  ctx.fillRect(0, 0, 512, 768);
  ctx.strokeStyle = "rgba(140, 110, 70, 0.12)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 36; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 22);
    ctx.lineTo(512, i * 22 + 7);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const page = new THREE.Mesh(
    new THREE.BoxGeometry(PANEL_W - 0.02, PANEL_THICK, PANEL_D),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, color: 0xf6efe0 }),
  );
  page.position.set(PANEL_W / 2, 0, 0);
  page.castShadow = true;
  page.receiveShadow = true;
  page.userData.tag = { role: "paper", color: 0xf6efe0 };
  return page;
}

function addCrease(body: THREE.Group, index: number): void {
  if (index === 0) return;
  const valley = index % 2 === 0;
  const crease = box(
    body,
    [0.08, 0.05, PANEL_D - 0.12],
    valley ? 0xcbb89a : 0xb08968,
    "paper",
    [0.02, PANEL_THICK / 2 + 0.03, 0],
  );
  crease.castShadow = false;
}

function addHardcovers(rig: AccordionRig): void {
  const left = group("hardcover-left");
  box(left, [0.42, 0.34, PANEL_D + 0.55], 0x7a2420, "solid", [-0.18, -0.02, 0]);
  box(left, [0.18, 0.08, PANEL_D + 0.2], 0x5a1c18, "solid", [-0.02, 0.16, 0]);
  rig.panels[0].body.add(left);

  box(rig.rightCover, [0.42, 0.34, PANEL_D + 0.55], 0x7a2420, "solid", [0.18, -0.02, 0]);
  box(rig.rightCover, [0.18, 0.08, PANEL_D + 0.2], 0x5a1c18, "solid", [0.02, 0.16, 0]);
}

function makeLocalPath(index: number): THREE.Vector3[] {
  const z0 = PATH_Z[index];
  const z1 = PATH_Z[Math.min(index + 1, PATH_Z.length - 1)];
  if (index === 4) {
    return [
      new THREE.Vector3(0.32, 0.26, 1.55),
      new THREE.Vector3(PANEL_W * 0.34, 0.28, 2.05),
      new THREE.Vector3(PANEL_W * 0.58, 0.27, 2.15),
      new THREE.Vector3(PANEL_W - 0.42, 0.26, 2.05),
    ];
  }
  return [
    new THREE.Vector3(0.32, 0.26, z0),
    new THREE.Vector3(PANEL_W * 0.38, 0.28, z0 * 0.35 + 0.55),
    new THREE.Vector3(PANEL_W * 0.72, 0.27, z1 * 0.4 - 0.15),
    new THREE.Vector3(PANEL_W - 0.28, 0.26, z1),
  ];
}

function addPanelTrail(trailRoot: THREE.Group, body: THREE.Group, localPath: THREE.Vector3[]): void {
  const stitches = 18;
  const curve = new THREE.CatmullRomCurve3(localPath, false, "catmullrom", 0.3);
  for (let i = 0; i < stitches; i++) {
    const t = i / (stitches - 1);
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const stitch = box(body, [0.18, 0.03, 0.05], 0xb4232c, "accent", [p.x, p.y + 0.05, p.z]);
    stitch.lookAt(p.clone().add(tangent));
    stitch.rotateY(Math.PI / 2);
    stitch.userData.panelTrail = true;
  }
  trailRoot.userData.accordion = true;
}

function addPanelPath(pathRoot: THREE.Group, body: THREE.Group, localPath: THREE.Vector3[]): void {
  const curve = new THREE.CatmullRomCurve3(localPath, false, "catmullrom", 0.3);
  const geo = new THREE.TubeGeometry(curve, 48, 0.035, 6, false);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xcbb892, roughness: 0.95 }));
  mesh.position.y = 0.03;
  mesh.userData.tag = { role: "path", color: 0xcbb892 };
  mesh.castShadow = false;
  body.add(mesh);
  pathRoot.userData.accordion = true;
}
