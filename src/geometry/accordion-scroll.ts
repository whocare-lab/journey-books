import * as THREE from "three";
import type { BookDef } from "../types";
import {
  applyAccordionFolds,
  collectWorldPath,
  createAccordionRig,
  type AccordionRig,
} from "../engine/accordion";
import { ACCORDION_PANELS, PANEL_D, PANEL_THICK, PANEL_W } from "./accordion-layout";
import { box, group, markLandmark } from "./kit";

export interface AccordionScrollSpec {
  landmarkIds: string[];
  builders: Array<() => THREE.Group>;
  grounds: number[];
  pathZ: number[];
  pathY: number;
  hardcover: number;
  hardcoverEdge: number;
  fitScale?: number[];
  landmarkOffset?: Array<[number, number, number]>;
  dressPanel: (panel: { sheet: THREE.Group; scenery: THREE.Group }, index: number) => void;
  localPath?: (index: number) => THREE.Vector3[];
  trailColor: number;
  pathColor: number;
}

export function buildAccordionScrollWorld(
  book: BookDef,
  spec: AccordionScrollSpec,
): {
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

  addHardcovers(rig, spec);

  for (let i = 0; i < ACCORDION_PANELS; i++) {
    const panel = rig.panels[i];
    addPaperAndGround(panel.sheet, i, spec.grounds[i] ?? 0x7d8a52);
    spec.dressPanel(panel, i);
    addCrease(panel.sheet, i);

    const landmark = spec.builders[i]();
    const offset = spec.landmarkOffset?.[i] ?? [PANEL_W / 2, 0.08, 0.05];
    landmark.position.set(...offset);
    const fit = spec.fitScale?.[i] ?? 0.9;
    landmark.userData.fitScale = fit;
    landmark.scale.setScalar(fit);
    panel.scenery.add(landmark);
    panel.landmark = landmark;
    landmarks.set(spec.landmarkIds[i], landmark);
    markLandmark(panel.body, spec.landmarkIds[i]);

    const localPath = spec.localPath?.(i) ?? defaultLocalPath(i, spec);
    rig.localPaths[i] = localPath;
    addPanelTrail(panel.scenery, localPath, spec.trailColor);
    addPanelPath(panel.scenery, localPath, spec.pathColor);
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

export function addPaperAndGround(sheet: THREE.Group, index: number, groundColor: number): void {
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
  sheet.add(page);

  const ground = box(
    sheet,
    [PANEL_W - 0.18, 0.1, PANEL_D - 0.28],
    groundColor,
    "solid",
    [PANEL_W / 2, PANEL_THICK / 2 + 0.06, 0],
  );
  ground.receiveShadow = true;
}

function addCrease(sheet: THREE.Group, index: number): void {
  if (index === 0) return;
  const valley = index % 2 === 0;
  const crease = box(
    sheet,
    [0.08, 0.05, PANEL_D - 0.12],
    valley ? 0xcbb89a : 0xb08968,
    "paper",
    [0.02, PANEL_THICK / 2 + 0.03, 0],
  );
  crease.castShadow = false;
}

function addHardcovers(rig: AccordionRig, spec: AccordionScrollSpec): void {
  const left = group("hardcover-left");
  box(left, [0.42, 0.34, PANEL_D + 0.55], spec.hardcover, "solid", [-0.18, -0.02, 0]);
  box(left, [0.18, 0.08, PANEL_D + 0.2], spec.hardcoverEdge, "solid", [-0.02, 0.16, 0]);
  rig.panels[0].body.add(left);

  box(rig.rightCover, [0.42, 0.34, PANEL_D + 0.55], spec.hardcover, "solid", [0.18, -0.02, 0]);
  box(rig.rightCover, [0.18, 0.08, PANEL_D + 0.2], spec.hardcoverEdge, "solid", [0.02, 0.16, 0]);
}

function defaultLocalPath(index: number, spec: AccordionScrollSpec): THREE.Vector3[] {
  const z0 = spec.pathZ[index];
  const z1 = spec.pathZ[Math.min(index + 1, spec.pathZ.length - 1)];
  const y = spec.pathY;
  return [
    new THREE.Vector3(0.32, y, z0),
    new THREE.Vector3(PANEL_W * 0.38, y + 0.02, z0 * 0.35 + 0.55),
    new THREE.Vector3(PANEL_W * 0.72, y + 0.01, z1 * 0.4 - 0.15),
    new THREE.Vector3(PANEL_W - 0.28, y, z1),
  ];
}

function addPanelTrail(body: THREE.Group, localPath: THREE.Vector3[], color: number): void {
  const stitches = 18;
  const curve = new THREE.CatmullRomCurve3(localPath, false, "catmullrom", 0.3);
  for (let i = 0; i < stitches; i++) {
    const t = i / (stitches - 1);
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const stitch = box(body, [0.18, 0.03, 0.05], color, "accent", [p.x, p.y + 0.04, p.z]);
    stitch.lookAt(p.clone().add(tangent));
    stitch.rotateY(Math.PI / 2);
    stitch.userData.panelTrail = true;
  }
}

function addPanelPath(body: THREE.Group, localPath: THREE.Vector3[], color: number): void {
  const curve = new THREE.CatmullRomCurve3(localPath, false, "catmullrom", 0.3);
  const geo = new THREE.TubeGeometry(curve, 48, 0.035, 6, false);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
  mesh.userData.tag = { role: "path", color };
  mesh.castShadow = false;
  body.add(mesh);
}
