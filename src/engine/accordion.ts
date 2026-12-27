import * as THREE from "three";
import { ACCORDION_PANELS, PANEL_W, panelLeftX } from "../geometry/accordion-layout";

export {
  ACCORDION_PANELS,
  PANEL_D,
  PANEL_THICK,
  PANEL_W,
  panelCenterX,
  panelLeftX,
} from "../geometry/accordion-layout";

export interface AccordionPanel {
  index: number;
  hinge: THREE.Group;
  body: THREE.Group;
  sheet: THREE.Group;
  scenery: THREE.Group;
  landmark: THREE.Group | null;
  unfold: number;
}

export interface AccordionRig {
  root: THREE.Group;
  panels: AccordionPanel[];
  hinges: THREE.Group[];
  localPaths: THREE.Vector3[][];
  rightCover: THREE.Group;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** 前兩折開場即展開；其後每一折在旅人走近時沿桌面往右攤平。 */
export function unfoldForPanel(progress: number, index: number): number {
  if (index <= 1) return 1;
  const start = 0.255 + (index - 2) * 0.205;
  const end = start + 0.125;
  return smoothstep(start, end, progress);
}

export function springRise(unfold: number): number {
  const eased = 1 - Math.pow(1 - unfold, 3);
  const overshoot = Math.sin(unfold * Math.PI) * 0.07 * (1 - unfold);
  return THREE.MathUtils.clamp(eased + overshoot, 0, 1.06);
}

export function createAccordionRig(): AccordionRig {
  const root = new THREE.Group();
  root.name = "accordion-rig";
  const panels: AccordionPanel[] = [];
  const hinges: THREE.Group[] = [];

  for (let i = 0; i < ACCORDION_PANELS; i++) {
    const hinge = new THREE.Group();
    hinge.name = `hinge-${i}`;
    hinge.position.set(panelLeftX(i), 0, 0);
    root.add(hinge);
    hinges.push(hinge);

    const body = new THREE.Group();
    body.name = `panel-${i}`;
    hinge.add(body);

    const sheet = new THREE.Group();
    sheet.name = `sheet-${i}`;
    body.add(sheet);

    const scenery = new THREE.Group();
    scenery.name = `scenery-${i}`;
    body.add(scenery);

    panels.push({
      index: i,
      hinge,
      body,
      sheet,
      scenery,
      landmark: null,
      unfold: i <= 1 ? 1 : 0,
    });
  }

  const rightCover = new THREE.Group();
  rightCover.name = "hardcover-right";
  root.add(rightCover);

  return {
    root,
    panels,
    hinges,
    localPaths: Array.from({ length: ACCORDION_PANELS }, () => []),
    rightCover,
  };
}

export function applyAccordionFolds(rig: AccordionRig, progress: number): void {
  let cursor = panelLeftX(0);
  for (let i = 0; i < rig.panels.length; i++) {
    const panel = rig.panels[i];
    const unfold = unfoldForPanel(progress, i);
    panel.unfold = unfold;

    panel.hinge.rotation.set(0, 0, 0);
    panel.hinge.position.x = cursor;
    panel.hinge.visible = unfold > 0.012;

    const width = Math.max(0.001, unfold);
    panel.sheet.scale.set(width, 1, 1);
    panel.sheet.visible = unfold > 0.012;

    const bloom = springRise(smoothstep(0.55, 1, unfold));
    panel.scenery.visible = unfold > 0.52;
    panel.scenery.scale.setScalar(0.72 + 0.28 * bloom);
    panel.scenery.position.y = (1 - Math.min(bloom, 1)) * -0.28;

    if (panel.landmark) {
      const rise = springRise(smoothstep(0.58, 1, unfold));
      panel.landmark.visible = unfold > 0.54;
      const fit = (panel.landmark.userData.fitScale as number | undefined) ?? 0.9;
      panel.landmark.scale.setScalar(fit * (0.2 + 0.8 * rise));
      panel.landmark.position.y = (1 - Math.min(rise, 1)) * -0.22;
    }

    cursor += PANEL_W * unfold;
  }

  rig.rightCover.position.set(cursor, 0, 0);
  rig.rightCover.visible = true;
  rig.root.updateMatrixWorld(true);
}

export function collectWorldPath(rig: AccordionRig): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < rig.panels.length; i++) {
    const panel = rig.panels[i];
    if (panel.unfold < 0.4) continue;
    const body = panel.body;
    for (const local of rig.localPaths[i]) {
      const world = local.clone();
      body.localToWorld(world);
      points.push(world);
    }
  }
  if (points.length < 2) {
    const fallback = rig.panels[0].body;
    for (const local of rig.localPaths[0]) {
      const world = local.clone();
      fallback.localToWorld(world);
      points.push(world);
    }
  }
  return points;
}

export function accordionFullyOpen(rig: AccordionRig): boolean {
  return rig.panels.every((panel) => panel.unfold > 0.97);
}
