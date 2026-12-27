import * as THREE from "three";
import {
  ACCORDION_PANELS,
  FOLDED_ANGLE,
  PANEL_W,
  panelLeftX,
} from "../geometry/accordion-layout";

export {
  ACCORDION_PANELS,
  FOLDED_ANGLE,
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
  landmark: THREE.Group | null;
  unfold: number;
}

export interface AccordionRig {
  root: THREE.Group;
  panels: AccordionPanel[];
  hinges: THREE.Group[];
  localPaths: THREE.Vector3[][];
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** 前兩折開場即展開；其後每一折在旅人走近時向右鉸開。 */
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

  let parent: THREE.Object3D = root;
  for (let i = 0; i < ACCORDION_PANELS; i++) {
    const hinge = new THREE.Group();
    hinge.name = `hinge-${i}`;
    hinge.position.set(i === 0 ? panelLeftX(0) : PANEL_W, 0, 0);
    parent.add(hinge);
    hinges.push(hinge);

    const body = new THREE.Group();
    body.name = `panel-${i}`;
    hinge.add(body);

    panels.push({ index: i, hinge, body, landmark: null, unfold: i <= 1 ? 1 : 0 });
    parent = hinge;
  }

  return { root, panels, hinges, localPaths: Array.from({ length: ACCORDION_PANELS }, () => []) };
}

export function applyAccordionFolds(rig: AccordionRig, progress: number): void {
  for (let i = 0; i < rig.panels.length; i++) {
    const panel = rig.panels[i];
    const unfold = unfoldForPanel(progress, i);
    panel.unfold = unfold;

    if (i <= 1) {
      panel.hinge.rotation.z = 0;
    } else {
      const sign = i % 2 === 0 ? 1 : -1;
      panel.hinge.rotation.z = sign * FOLDED_ANGLE * (1 - unfold);
    }

    if (panel.landmark) {
      const rise = springRise(smoothstep(0.58, 1, unfold));
      panel.landmark.visible = unfold > 0.52;
      const fit = (panel.landmark.userData.fitScale as number | undefined) ?? 0.9;
      panel.landmark.scale.setScalar(fit * (0.12 + 0.88 * rise));
      panel.landmark.position.y = (1 - Math.min(rise, 1)) * -0.18;
    }
  }
  rig.root.updateMatrixWorld(true);
}

export function collectWorldPath(rig: AccordionRig): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < rig.panels.length; i++) {
    const body = rig.panels[i].body;
    for (const local of rig.localPaths[i]) {
      const world = local.clone();
      body.localToWorld(world);
      points.push(world);
    }
  }
  return points;
}

export function accordionFullyOpen(rig: AccordionRig): boolean {
  return rig.panels.every((panel) => panel.unfold > 0.97);
}
