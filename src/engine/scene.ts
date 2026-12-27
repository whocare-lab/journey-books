import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import type { BookDef, StyleId } from "../types";
import { STYLE_ORDER } from "../types";
import { buildWorld, type WorldBuild } from "../geometry/worlds";
import { animateProtagonist, buildCatCourier, buildPaperMagpie, buildPaperTanuki } from "../geometry/protagonists";
import { applyStyleToObject, STYLE_LOOKS } from "./styles";
import { buildStaging, setStagingVisible, type StagingRig } from "./staging";
import { buildAccordionStaging } from "./accordion-staging";
import { attachLabel, createLabelRenderer, makeLandmarkLabel, resizeLabelRenderer, styleLabel } from "./labels";
import {
  accordionFullyOpen,
  applyAccordionFolds,
} from "./accordion";
import { refreshAccordionCurve } from "../geometry/accordion-kyoto";

export interface SceneOptions {
  book: BookDef;
  container: HTMLElement;
  lockedStyle?: StyleId | null;
  startStyle?: StyleId;
  startT?: number;
  paused?: boolean;
  panorama?: boolean;
}

export interface JourneyRuntime {
  renderer: THREE.WebGLRenderer;
  labelRenderer: CSS2DRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  book: BookDef;
  world: WorldBuild;
  protagonist: THREE.Group;
  staging: StagingRig;
  style: StyleId;
  nextStyle: StyleId;
  styleLocked: boolean;
  progress: number;
  paused: boolean;
  styleElapsed: number;
  morph: number;
  composer: EffectComposer;
  bloom: UnrealBloomPass;
  clock: THREE.Clock;
  landmarkTs: Map<string, number>;
  labels: Map<string, THREE.Object3D>;
  lights: {
    ambient: THREE.AmbientLight;
    hemi: THREE.HemisphereLight;
    sun: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
  };
  panorama: boolean;
  courierGlow: THREE.PointLight | null;
  flightShadow: THREE.Mesh | null;
  flightTrail: THREE.Points | null;
  disposed: boolean;
}

const STYLE_HOLD = 7.6;
const STYLE_MORPH = 1.4;

export function createJourney(opts: SceneOptions): JourneyRuntime {
  const { book, container } = opts;
  const width = container.clientWidth || 1600;
  const height = container.clientHeight || 900;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const labelRenderer = createLabelRenderer(container);

  const scene = new THREE.Scene();
  const accordion = book.layout === "accordion";
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, accordion ? 240 : 120);
  camera.position.set(0.4, 15.8, 16.6);

  const world = buildWorld(book);
  scene.add(world.root);

  const protagonist =
    book.id === "kyoto" ? buildCatCourier() : book.id === "korea" ? buildPaperMagpie() : buildPaperTanuki();
  protagonist.scale.setScalar(book.id === "kyoto" ? 2.4 : 2.9);
  scene.add(protagonist);

  let flightShadow: THREE.Mesh | null = null;
  let flightTrail: THREE.Points | null = null;
  if (book.id === "korea") {
    flightShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 20),
      new THREE.MeshBasicMaterial({ color: 0x1a120e, transparent: true, opacity: 0.28, depthWrite: false }),
    );
    flightShadow.rotation.x = -Math.PI / 2;
    flightShadow.position.y = 0.2;
    scene.add(flightShadow);

    const trailCount = 28;
    const trailPos = new Float32Array(trailCount * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
    flightTrail = new THREE.Points(
      trailGeo,
      new THREE.PointsMaterial({
        color: 0xf0b45a,
        size: 0.22,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );
    scene.add(flightTrail);
  }

  let courierGlow: THREE.PointLight | null = null;
  if (accordion) {
    courierGlow = new THREE.PointLight(0xffc078, 0, 7.5, 2);
    courierGlow.position.set(0, 0.7, 0);
    protagonist.add(courierGlow);
  }

  const staging = accordion ? buildAccordionStaging() : buildStaging();
  scene.add(staging.root);

  const lights = {
    ambient: new THREE.AmbientLight(0xffffff, 0.3),
    hemi: new THREE.HemisphereLight(0xffe2c0, 0x3a2a22, 0.55),
    sun: new THREE.DirectionalLight(0xffe1b8, 1.5),
    fill: new THREE.DirectionalLight(0xbcd4ff, 0.25),
  };
  lights.sun.position.set(-10, 16, 8);
  lights.sun.castShadow = true;
  lights.sun.shadow.mapSize.set(2048, 2048);
  lights.sun.shadow.camera.near = 1;
  lights.sun.shadow.camera.far = 50;
  const shadowSpan = accordion ? 32 : 18;
  lights.sun.shadow.camera.left = -shadowSpan;
  lights.sun.shadow.camera.right = shadowSpan;
  lights.sun.shadow.camera.top = shadowSpan;
  lights.sun.shadow.camera.bottom = -shadowSpan;
  lights.sun.shadow.camera.far = accordion ? 80 : 50;
  lights.fill.position.set(8, 6, -8);
  scene.add(lights.ambient, lights.hemi, lights.sun, lights.fill);

  // 站點位置以實際路線為準：取路線上離地標最近的一點
  if (world.accordion) {
    applyAccordionFolds(world.accordion, 1);
    refreshAccordionCurve(world.accordion, world.curve);
    world.root.updateMatrixWorld(true);
  }
  for (const lm of book.landmarks) {
    const root = world.landmarks.get(lm.id);
    if (world.accordion && root) {
      const worldPos = new THREE.Vector3();
      root.getWorldPosition(worldPos);
      lm.pathT = nearestPathT(world.curve, [worldPos.x, worldPos.y, worldPos.z]);
    } else {
      lm.pathT = nearestPathT(world.curve, lm.position);
    }
  }
  const landmarkTs = new Map(book.landmarks.map((lm) => [lm.id, lm.pathT]));
  const labels = new Map<string, THREE.Object3D>();
  for (const lm of book.landmarks) {
    const root = world.landmarks.get(lm.id);
    if (!root) continue;
    const label = makeLandmarkLabel(lm);
    attachLabel(root, label);
    labels.set(lm.id, label);
  }

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.2, 0.6, 0.85);
  composer.addPass(bloom);

  const startStyle = opts.startStyle ?? "popup";
  const runtime: JourneyRuntime = {
    renderer,
    labelRenderer,
    scene,
    camera,
    book,
    world,
    protagonist,
    staging,
    style: startStyle,
    nextStyle: startStyle,
    styleLocked: Boolean(opts.lockedStyle),
    progress: opts.startT ?? 0,
    paused: Boolean(opts.paused),
    styleElapsed: 0,
    morph: 1,
    composer,
    bloom,
    clock: new THREE.Clock(),
    landmarkTs,
    labels,
    lights,
    panorama: Boolean(opts.panorama),
    courierGlow,
    flightShadow,
    flightTrail,
    disposed: false,
  };

  applyLook(runtime, startStyle, 1);
  syncAccordion(runtime);
  applyStyleToObject(world.root, startStyle, runtime.progress, landmarkTs);
  applyStyleToObject(protagonist, startStyle, 1, landmarkTs);
  setStagingVisible(staging, startStyle, 1);
  setRouteVisible(runtime, startStyle);

  return runtime;
}

export function setJourneyStyle(runtime: JourneyRuntime, style: StyleId, lock = false): void {
  runtime.style = style;
  runtime.nextStyle = style;
  runtime.morph = 1;
  runtime.styleElapsed = 0;
  runtime.styleLocked = lock || runtime.styleLocked;
  applyLook(runtime, style, 1);
  applyStyleToObject(runtime.world.root, style, runtime.progress, runtime.landmarkTs);
  applyStyleToObject(runtime.protagonist, style, 1, runtime.landmarkTs);
  setStagingVisible(runtime.staging, style, 1);
  setRouteVisible(runtime, style);
}

export function lockJourneyStyle(runtime: JourneyRuntime, locked: boolean): void {
  runtime.styleLocked = locked;
}

export function jumpToLandmark(runtime: JourneyRuntime, landmarkId: string): void {
  const lm = runtime.book.landmarks.find((item) => item.id === landmarkId);
  if (!lm) return;
  runtime.progress = lm.pathT;
  if (runtime.world.accordion) {
    const last = runtime.book.landmarks[runtime.book.landmarks.length - 1];
    // 手機直式看全景太小，最後一站仍靠近看
    runtime.panorama = last?.id === landmarkId && runtime.camera.aspect >= 1;
    syncAccordion(runtime);
  }
}

export function setJourneyPanorama(runtime: JourneyRuntime, panorama: boolean): void {
  runtime.panorama = panorama;
  if (panorama && runtime.world.accordion) {
    runtime.progress = Math.max(runtime.progress, 0.92);
    syncAccordion(runtime);
  }
}

export function resizeJourney(runtime: JourneyRuntime, width: number, height: number): void {
  runtime.camera.aspect = width / height;
  runtime.camera.updateProjectionMatrix();
  runtime.renderer.setSize(width, height);
  runtime.composer.setSize(width, height);
  runtime.bloom.setSize(width, height);
  resizeLabelRenderer(runtime.labelRenderer, width, height);
}

export function updateJourney(runtime: JourneyRuntime, dt: number): void {
  if (runtime.disposed) return;
  const time = runtime.clock.elapsedTime;

  if (!runtime.paused) {
    runtime.progress = (runtime.progress + dt * 0.028) % 1;
    if (!runtime.styleLocked) {
      runtime.styleElapsed += dt;
      if (runtime.morph >= 1 && runtime.styleElapsed >= STYLE_HOLD) {
        const idx = STYLE_ORDER.indexOf(runtime.style);
        runtime.nextStyle = STYLE_ORDER[(idx + 1) % STYLE_ORDER.length];
        runtime.morph = 0;
        runtime.styleElapsed = 0;
      }
      if (runtime.morph < 1) {
        runtime.morph = Math.min(1, runtime.morph + dt / STYLE_MORPH);
        if (runtime.morph >= 1) {
          runtime.style = runtime.nextStyle;
          applyStyleToObject(runtime.world.root, runtime.style, runtime.progress, runtime.landmarkTs);
          applyStyleToObject(runtime.protagonist, runtime.style, 1, runtime.landmarkTs);
        }
        const lookStyle = runtime.morph < 0.5 ? runtime.style : runtime.nextStyle;
        applyLook(runtime, lookStyle, runtime.morph);
        setStagingVisible(runtime.staging, lookStyle, 1);
        setRouteVisible(runtime, lookStyle);
      }
    }
  }

  syncAccordion(runtime);
  const point = runtime.world.curve.getPointAt(runtime.progress);
  const tangent = runtime.world.curve.getTangentAt(runtime.progress).normalize();
  runtime.protagonist.position.copy(point);
  const look = point.clone().add(tangent);
  runtime.protagonist.lookAt(look);
  if (runtime.book.id === "kyoto") {
    runtime.protagonist.position.y += 0.08;
  } else if (runtime.book.id === "cloud") {
    // 紙狸貓走在景點前方，斗笠才不會蓋住景點
    runtime.protagonist.position.y += 0.06;
    runtime.protagonist.position.z += 2.5;
    runtime.protagonist.scale.setScalar(1.9);
  }
  animateProtagonist(runtime.protagonist, time);
  updateFlightReadout(runtime);

  // landmark life
  runtime.world.root.traverse((obj) => {
    if (obj.userData.spinBlades) obj.rotation.z = time * 0.8;
    if (obj.userData.spinBeam) obj.rotation.y = time * 0.6;
    if (obj.userData.fallPage) {
      const base = obj.userData.fallBase as number;
      obj.position.y = base - ((time * 0.35 + base) % 1.4);
    }
  });

  updateCamera(runtime, point);
  updateLabels(runtime);
  if (runtime.courierGlow) {
    const style = runtime.morph < 1 ? runtime.nextStyle : runtime.style;
    runtime.courierGlow.intensity = style === "lowpoly" ? 1.8 : 0;
  }
  if (runtime.style === "blueprint" || runtime.nextStyle === "blueprint") {
    applyStyleToObject(runtime.world.root, runtime.morph < 1 ? runtime.nextStyle : runtime.style, runtime.progress, runtime.landmarkTs);
  }

  runtime.composer.render();
  runtime.labelRenderer.render(runtime.scene, runtime.camera);
}

function updateCamera(runtime: JourneyRuntime, point: THREE.Vector3): void {
  if (runtime.world.accordion) {
    updateAccordionCamera(runtime, point);
    return;
  }
  const { camera, book, progress } = runtime;
  const style = runtime.morph < 1 ? runtime.nextStyle : runtime.style;
  const time = runtime.clock.elapsedTime;
  const drift = Math.sin(time * 0.18) * 0.35;
  const sway = Math.cos(time * 0.14) * 0.28;

  const presets: Record<string, { pos: THREE.Vector3; look: THREE.Vector3; fov: number }> = {
    popup: {
      pos: new THREE.Vector3(0.4 + drift, 15.8, 16.6 + sway),
      look: new THREE.Vector3(0, 0.4, -0.4),
      fov: 38,
    },
    blueprint: {
      pos: new THREE.Vector3(0.2 + drift, 18.4, 15.2 + sway),
      look: new THREE.Vector3(0, 0.2, -0.2),
      fov: 40,
    },
    ceramic: {
      pos: new THREE.Vector3(0.2 + drift, 17.6, 16.4 + sway),
      look: new THREE.Vector3(0, 0.0, 0.2),
      fov: 40,
    },
    lowpoly: {
      pos: new THREE.Vector3(-0.6 + drift, 7.6, 16.2 + sway),
      look: new THREE.Vector3(0.2, 1.6, -0.8),
      fov: 40,
    },
  };
  const preset = presets[style];
  const focus = point.clone();
  const camPos = preset.pos.clone();
  // 直式畫面較窄，鏡頭多跟著主角走
  const portrait = camera.aspect < 1;
  camPos.x += focus.x * (portrait ? 0.62 : 0.08);
  camPos.z += focus.z * 0.05;
  const lookAt = preset.look.clone().lerp(focus, 0.18);
  if (portrait) lookAt.x = focus.x * 0.72;
  if (book.id === "cloud") lookAt.y += 0.8;

  const snap = runtime.paused ? 1 : 0.08;
  camera.fov = THREE.MathUtils.lerp(camera.fov, portraitFov(preset.fov, camera.aspect), snap);
  camera.updateProjectionMatrix();
  camera.position.lerp(camPos, snap);
  camera.lookAt(lookAt);
  void progress;
}

function updateAccordionCamera(runtime: JourneyRuntime, point: THREE.Vector3): void {
  const { camera } = runtime;
  const style = runtime.morph < 1 ? runtime.nextStyle : runtime.style;
  const time = runtime.clock.elapsedTime;
  const drift = Math.sin(time * 0.18) * 0.28;
  const sway = Math.cos(time * 0.14) * 0.22;
  const portrait = camera.aspect < 1;
  const rig = runtime.world.accordion!;
  const fullyOpen = accordionFullyOpen(rig);
  const panorama = runtime.panorama || (!portrait && fullyOpen && runtime.progress > 0.86);

  const height =
    style === "lowpoly" ? (panorama ? 9.4 : 8.2) : panorama ? (portrait ? 30 : 11.4) : portrait ? 15.2 : 12.8;
  const dist =
    style === "lowpoly" ? (panorama ? 23 : 15.2) : panorama ? (portrait ? 50 : 29.2) : portrait ? 13.2 : 16.4;
  const fov = panorama ? (portrait ? 50 : 44) : portrait ? 35 : 40;

  const camPos = panorama
    ? new THREE.Vector3(drift, height, dist + sway)
    : new THREE.Vector3(point.x + (portrait ? 0.7 : 1.8) + drift, height + (runtime.book.id === "korea" ? 0.4 : 0), point.z + dist + sway);
  const lookAt = panorama
    ? new THREE.Vector3(0, style === "lowpoly" ? 1.6 : runtime.book.id === "korea" ? 2.6 : 1.45, 0.35)
    : new THREE.Vector3(point.x + (portrait ? 0.5 : 1.6), runtime.book.id === "korea" ? (portrait ? 2.6 : 5.4) : style === "lowpoly" ? 1.5 : 1.05, point.z * 0.2);

  const snap = runtime.paused ? 1 : 0.08;
  camera.fov = THREE.MathUtils.lerp(camera.fov, portraitFov(fov, camera.aspect), snap);
  camera.updateProjectionMatrix();
  camera.position.lerp(camPos, snap);
  camera.lookAt(lookAt);
}

function updateLabels(runtime: JourneyRuntime): void {
  const active = nearestLandmark(runtime);
  for (const lm of runtime.book.landmarks) {
    const label = runtime.labels.get(lm.id) as THREE.Object3D & { element?: HTMLElement };
    const el = (label as unknown as { element: HTMLElement }).element;
    if (el) {
      styleLabel(el, runtime.morph < 1 ? runtime.nextStyle : runtime.style, lm.id === active);
      const panel = runtime.world.accordion?.panels.find((item) => item.landmark && runtime.world.landmarks.get(lm.id) === item.landmark);
      const unfolded = panel ? panel.unfold > 0.82 : true;
      el.style.opacity = lm.id === active && unfolded ? "1" : "0";
    }
  }
}

export function nearestLandmark(runtime: JourneyRuntime): string {
  let best = runtime.book.landmarks[0];
  let bestD = 1;
  const closed = runtime.book.pathClosed !== false && runtime.book.layout !== "accordion";
  for (const lm of runtime.book.landmarks) {
    const raw = Math.abs(runtime.progress - lm.pathT);
    const d = closed ? Math.min(raw, 1 - raw) : raw;
    if (d < bestD) {
      bestD = d;
      best = lm;
    }
  }
  return best.id;
}

function applyLook(runtime: JourneyRuntime, style: StyleId, _morph: number): void {
  const look = STYLE_LOOKS[style];
  runtime.scene.background = look.background.clone();
  runtime.scene.fog = new THREE.Fog(look.fogColor, look.fogNear, look.fogFar);
  runtime.lights.ambient.intensity = look.ambient;
  runtime.lights.hemi.color.copy(look.hemiSky);
  runtime.lights.hemi.groundColor.copy(look.hemiGround);
  runtime.lights.hemi.intensity = look.hemiIntensity;
  runtime.lights.sun.color.copy(look.sunColor);
  runtime.lights.sun.intensity = look.sunIntensity;
  runtime.lights.sun.position.copy(look.sunPosition);
  runtime.lights.fill.intensity = look.fillIntensity;
  runtime.renderer.toneMappingExposure = look.exposure;
  runtime.bloom.strength = look.bloom;
  if (runtime.world.accordion) {
    runtime.world.root.scale.setScalar(1);
    runtime.scene.fog = new THREE.Fog(look.fogColor, look.fogNear + 10, look.fogFar + 28);
  } else {
    runtime.world.root.scale.setScalar(style === "ceramic" ? 0.62 : style === "popup" ? 0.92 : 1);
  }
  const base = runtime.book.id === "kyoto" ? 2.4 : 2.9;
  runtime.protagonist.scale.setScalar(style === "ceramic" ? base * 0.85 : base);
}

function updateFlightReadout(runtime: JourneyRuntime): void {
  if (!runtime.flightShadow || !runtime.flightTrail) return;
  const pos = runtime.protagonist.position;
  runtime.flightShadow.position.set(pos.x, 0.22, pos.z);
  const attr = runtime.flightTrail.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = attr.count - 1; i > 0; i--) {
    attr.setXYZ(i, attr.getX(i - 1), attr.getY(i - 1), attr.getZ(i - 1));
  }
  attr.setXYZ(0, pos.x, pos.y - 0.15, pos.z);
  attr.needsUpdate = true;
}

function syncAccordion(runtime: JourneyRuntime): void {
  const rig = runtime.world.accordion;
  if (!rig) return;
  // 路線固定用完全展開時的長度，旅人才會走到對的站點；這裡不要重算
  applyAccordionFolds(rig, runtime.progress);
}

function setRouteVisible(runtime: JourneyRuntime, style: StyleId): void {
  const popup = style === "popup";
  runtime.world.trail.visible = popup;
  runtime.world.path.visible = !popup;
  if (!runtime.world.accordion) return;
  runtime.world.root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.userData.panelTrail) mesh.visible = popup;
    const tag = mesh.userData.tag as { role?: string } | undefined;
    if (tag?.role === "path") mesh.visible = !popup;
  });
}

export function currentCaption(runtime: JourneyRuntime): { title: string; line: string; landmark: string } {
  const style = runtime.morph < 1 ? runtime.nextStyle : runtime.style;
  const styleLine = runtime.book.styleCaptions.find((c) => c.style === style)?.line ?? "";
  const id = nearestLandmark(runtime);
  const lm = runtime.book.landmarks.find((item) => item.id === id)!;
  return { title: lm.name, line: lm.caption || styleLine, landmark: lm.name };
}

export function disposeJourney(runtime: JourneyRuntime): void {
  runtime.disposed = true;
  runtime.renderer.dispose();
  runtime.composer.dispose();
  runtime.renderer.domElement.remove();
  runtime.labelRenderer.domElement.remove();
}

/** 直式畫面放寬視角，讓地標完整入鏡。 */
function portraitFov(fov: number, aspect: number): number {
  if (aspect >= 1) return fov;
  const widen = Math.min(1.7, Math.pow(1 / aspect, 0.7));
  return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * widen));
}

function nearestPathT(curve: THREE.CatmullRomCurve3, position: readonly number[]): number {
  const steps = 400;
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < steps; i++) {
    const p = curve.getPointAt(i / steps);
    const d = Math.hypot(p.x - position[0], p.z - position[2]);
    if (d < bestD) {
      bestD = d;
      best = i / steps;
    }
  }
  return best;
}
