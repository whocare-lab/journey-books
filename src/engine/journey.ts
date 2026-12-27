import * as THREE from 'three';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { BookDef, StyleId } from '../books/types';
import { createTravelers, type Travelers } from './characters';
import { STYLE_ORDER, STYLES, lerpLook, type StyleLook } from './styles';
import { makeBlueprintTexture, makeCeramicTexture, makePaperTexture } from './textures';

const STYLE_HOLD = 7.6;
const STYLE_BLEND = 1.15;
const JOURNEY_SECONDS = 52;

export interface JourneyCallbacks {
  onCaption: (zh: string, en: string) => void;
  onProgress: (index: number, total: number, zh: string, en: string) => void;
  onStyle: (id: StyleId, locked: boolean) => void;
}

interface LandmarkRuntime {
  group: THREE.Group;
  label: CSS2DObject;
  t: number;
  reveal: number;
  edges: THREE.LineSegments[];
}

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
}

function setOpacity(obj: THREE.Object3D, opacity: number): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        m.transparent = opacity < 0.999 || m.transparent;
        m.opacity = opacity;
        m.depthWrite = opacity > 0.85;
      });
    }
  });
  obj.visible = opacity > 0.02;
}

export class JourneyEngine {
  readonly canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private labelRenderer: CSS2DRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();
  private book: BookDef | null = null;
  private world = new THREE.Group();
  private landmarks: LandmarkRuntime[] = [];
  private curve: THREE.CatmullRomCurve3 | null = null;
  private dashes: THREE.Mesh[] = [];
  private travelers: Travelers | null = null;
  private bookMesh = new THREE.Group();
  private plateMesh = new THREE.Group();
  private terrainMesh = new THREE.Group();
  private blueprintMesh = new THREE.Group();
  private bokeh = new THREE.Group();
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private ambient: THREE.AmbientLight;
  private progress = 0;
  private elapsed = 0;
  private styleIndex = 0;
  private styleBlend = 1;
  private lockedStyle: StyleId | null = null;
  private running = false;
  private raf = 0;
  private callbacks: JourneyCallbacks;
  private look: StyleLook = STYLES.popup;
  private camPos = new THREE.Vector3();
  private camTarget = new THREE.Vector3();
  private tmp = new THREE.Vector3();
  private tmp2 = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement, labelHost: HTMLElement, callbacks: JourneyCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.labelRenderer = new CSS2DRenderer({ element: labelHost });
    this.labelRenderer.domElement.className = 'label-layer';

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    this.ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.hemi = new THREE.HemisphereLight(0xf4ead6, 0x8a6a48, 0.7);
    this.sun = new THREE.DirectionalLight(0xffe6c2, 1.2);
    this.sun.position.set(8, 16, 6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 50;
    this.sun.shadow.camera.left = -20;
    this.sun.shadow.camera.right = 20;
    this.sun.shadow.camera.top = 20;
    this.sun.shadow.camera.bottom = -20;

    this.scene.add(this.ambient, this.hemi, this.sun, this.world);
    this.scene.fog = new THREE.Fog('#243140', 28, 62);
    this.buildAtmosphere();
    this.resize();
    window.addEventListener('resize', this.resize);
  }

  private buildAtmosphere(): void {
    const geo = new THREE.SphereGeometry(0.18, 8, 8);
    for (let i = 0; i < 28; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 ? 0xffe0b0 : 0xfff4d8,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      });
      const orb = new THREE.Mesh(geo, mat);
      orb.position.set((Math.random() - 0.5) * 36, 4 + Math.random() * 10, (Math.random() - 0.5) * 28);
      orb.scale.setScalar(0.6 + Math.random() * 2.4);
      this.bokeh.add(orb);
    }
    this.scene.add(this.bokeh);
  }

  loadBook(book: BookDef): void {
    this.clearWorld();
    this.book = book;
    this.progress = 0;
    this.elapsed = 0;
    this.styleIndex = 0;
    this.styleBlend = 1;
    this.lockedStyle = null;
    this.look = STYLES.popup;

    this.buildBook(book);
    this.buildPlate();
    this.buildTerrain(book);
    this.buildBlueprint();
    this.buildLandmarks(book);
    this.buildPath(book);
    this.travelers = createTravelers();
    this.travelers.group.scale.setScalar(1.7);
    this.world.add(this.travelers.group);
    this.applyLook(STYLES.popup, STYLES.popup, 1);
    this.camPos.set(
      book.landmarks[0].position[0] + STYLES.popup.cameraDistance * 0.28,
      STYLES.popup.cameraHeight,
      book.landmarks[0].position[2] + STYLES.popup.cameraDistance * 0.92,
    );
    this.camTarget.set(book.landmarks[0].position[0], 1.35, book.landmarks[0].position[2]);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
    this.callbacks.onStyle('popup', this.lockedStyle !== null);
    this.callbacks.onCaption(STYLES.popup.captionZh, STYLES.popup.captionEn);
    const first = book.landmarks[0];
    this.callbacks.onProgress(0, book.landmarks.length, first.nameZh, first.nameEn);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.clock.start();
    const loop = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      this.tick();
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  replay(): void {
    if (!this.book) return;
    this.progress = 0;
    this.elapsed = 0;
    this.styleIndex = 0;
    this.styleBlend = 1;
    this.landmarks.forEach((lm) => {
      lm.reveal = 0;
    });
  }

  setLockedStyle(id: StyleId | null): void {
    this.lockedStyle = id;
    if (id) {
      this.styleIndex = STYLE_ORDER.indexOf(id);
      this.styleBlend = 1;
      this.callbacks.onStyle(id, true);
      this.callbacks.onCaption(STYLES[id].captionZh, STYLES[id].captionEn);
    } else {
      this.callbacks.onStyle(STYLE_ORDER[this.styleIndex], false);
    }
  }

  jumpToLandmark(index: number): void {
    const lm = this.landmarks[index];
    if (!lm) return;
    this.progress = Math.max(0, lm.t - 0.02);
  }

  dispose(): void {
    this.stop();
    window.removeEventListener('resize', this.resize);
    this.clearWorld();
    this.renderer.dispose();
    this.labelRenderer.domElement.remove();
  }

  private clearWorld(): void {
    this.landmarks.forEach((lm) => {
      lm.label.element.remove();
    });
    this.landmarks = [];
    this.dashes = [];
    this.curve = null;
    this.travelers = null;
    while (this.world.children.length) {
      const child = this.world.children[0];
      this.world.remove(child);
    }
    this.bookMesh = new THREE.Group();
    this.plateMesh = new THREE.Group();
    this.terrainMesh = new THREE.Group();
    this.blueprintMesh = new THREE.Group();
  }

  private buildBook(book: BookDef): void {
    const paper = makePaperTexture(book.palette.paper);
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(26.5, 0.28, 16.4),
      new THREE.MeshPhysicalMaterial({ color: book.coverTone, roughness: 0.7, flatShading: true }),
    );
    cover.position.y = -0.22;
    cover.receiveShadow = true;
    const left = new THREE.Mesh(
      new THREE.BoxGeometry(12.4, 0.08, 15.2),
      new THREE.MeshPhysicalMaterial({ map: paper, roughness: 0.88, color: 0xffffff }),
    );
    left.position.set(-6.25, 0, 0);
    left.receiveShadow = true;
    const right = left.clone();
    right.position.x = 6.25;
    const crease = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.1, 15.2),
      new THREE.MeshPhysicalMaterial({ color: 0xcbb89a, roughness: 0.9 }),
    );
    crease.position.y = 0.02;
    this.bookMesh.add(cover, left, right, crease);
    this.world.add(this.bookMesh);
  }

  private buildPlate(): void {
    const ceramic = makeCeramicTexture();
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(13.6, 14.2, 0.55, 48),
      new THREE.MeshPhysicalMaterial({
        map: ceramic,
        roughness: 0.18,
        clearcoat: 1,
        color: 0xffffff,
      }),
    );
    plate.position.y = -0.28;
    plate.receiveShadow = true;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(13.5, 0.28, 10, 48),
      new THREE.MeshPhysicalMaterial({ color: 0x2f5f8a, roughness: 0.22, clearcoat: 0.8 }),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.02;
    this.plateMesh.add(plate, rim);
    this.world.add(this.plateMesh);
  }

  private buildTerrain(book: BookDef): void {
    const geo = new THREE.PlaneGeometry(28, 18, 28, 18);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = Math.sin(x * 0.35) * 0.35 + Math.cos(z * 0.42) * 0.28 + Math.sin((x + z) * 0.2) * 0.2;
      pos.setY(i, Math.max(0, h));
    }
    geo.computeVertexNormals();
    const ground = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({ color: book.palette.hill, roughness: 0.8, flatShading: true }),
    );
    ground.receiveShadow = true;
    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 2.2, 1, 1),
      new THREE.MeshPhysicalMaterial({
        color: book.palette.water,
        roughness: 0.12,
        metalness: 0.15,
        transparent: true,
        opacity: 0.86,
      }),
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.06, 0.2);
    this.terrainMesh.add(ground, river);

    for (let i = 0; i < 16; i++) {
      const hill = new THREE.Mesh(
        new THREE.ConeGeometry(1.1 + (i % 3) * 0.3, 1.4 + (i % 4) * 0.25, 5),
        new THREE.MeshPhysicalMaterial({
          color: i % 2 ? book.palette.hill : book.palette.terrain,
          flatShading: true,
          roughness: 0.75,
        }),
      );
      hill.position.set(-12 + (i % 8) * 3.3, 0.7, i < 8 ? -7.2 : 7.1);
      hill.castShadow = true;
      this.terrainMesh.add(hill);
    }
    this.world.add(this.terrainMesh);
  }

  private buildBlueprint(): void {
    const tex = makeBlueprintTexture();
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(28, 18),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -0.01;
    this.blueprintMesh.add(plane);
    this.world.add(this.blueprintMesh);
  }

  private buildLandmarks(book: BookDef): void {
    book.landmarks.forEach((def, index) => {
      const group = def.build();
      group.position.set(...def.position);
      group.scale.setScalar(0.2);
      group.userData.fullScale = 1.42;
      const edges: THREE.LineSegments[] = [];
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const edge = new THREE.LineSegments(
            new THREE.EdgesGeometry(obj.geometry, 24),
            new THREE.LineBasicMaterial({ color: 0x8fe7ff, transparent: true, opacity: 0 }),
          );
          edge.userData.isEdge = true;
          obj.add(edge);
          edges.push(edge);
        }
      });
      const el = document.createElement('div');
      el.className = 'signpost';
      el.innerHTML = `<strong>${def.nameZh}</strong><span>${def.nameEn}</span>`;
      el.addEventListener('click', () => this.jumpToLandmark(index));
      const label = new CSS2DObject(el);
      label.position.set(0, 3.1, 0);
      group.add(label);
      this.world.add(group);
      this.landmarks.push({ group, label, t: 0, reveal: 0, edges });
    });
  }

  private buildPath(book: BookDef): void {
    const pts = [
      new THREE.Vector3(book.landmarks[0].position[0] - 1.6, 0.08, book.landmarks[0].position[2] + 1.2),
      ...book.landmarks.map((lm) => new THREE.Vector3(lm.position[0], 0.08, lm.position[2])),
      new THREE.Vector3(
        book.landmarks[book.landmarks.length - 1].position[0] + 1.4,
        0.08,
        book.landmarks[book.landmarks.length - 1].position[2] + 0.6,
      ),
    ];
    this.curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
    const count = 90;
    const dashGeo = new THREE.BoxGeometry(0.34, 0.055, 0.12);
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const p = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t);
      const dash = new THREE.Mesh(
        dashGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xc4332a,
          emissive: 0xc4332a,
          emissiveIntensity: 0.35,
          roughness: 0.45,
        }),
      );
      dash.position.copy(p);
      dash.lookAt(p.clone().add(tangent));
      dash.visible = false;
      this.world.add(dash);
      this.dashes.push(dash);
    }
    this.landmarks.forEach((lm, i) => {
      const target = new THREE.Vector3(...book.landmarks[i].position);
      let bestT = 0;
      let bestD = Infinity;
      for (let s = 0; s <= 80; s++) {
        const t = s / 80;
        const d = this.curve!.getPointAt(t).distanceTo(target);
        if (d < bestD) {
          bestD = d;
          bestT = t;
        }
      }
      lm.t = bestT;
    });
  }

  private tick(): void {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    if (!this.book || !this.curve || !this.travelers) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    this.progress += dt / JOURNEY_SECONDS;
    if (this.progress >= 1) {
      this.progress = 0;
      this.landmarks.forEach((lm) => {
        lm.reveal = 0;
      });
    }

    this.updateStyle(dt);
    this.updateTravelers(dt);
    this.updateLandmarks();
    this.updatePath();
    this.updateCamera();
    this.landmarks.forEach((lm) => {
      const tick = lm.group.userData.tick as ((t: number, dt: number) => void) | undefined;
      tick?.(this.elapsed, dt);
    });

    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }

  private updateStyle(dt: number): void {
    if (!this.lockedStyle) {
      if (this.styleBlend >= 1) {
        const cycle = this.elapsed % (STYLE_HOLD * STYLE_ORDER.length);
        const nextIndex = Math.floor(cycle / STYLE_HOLD) % STYLE_ORDER.length;
        if (nextIndex !== this.styleIndex) {
          this.styleIndex = nextIndex;
          this.styleBlend = 0;
        }
      }
      this.styleBlend = Math.min(1, this.styleBlend + dt / STYLE_BLEND);
    } else {
      this.styleIndex = STYLE_ORDER.indexOf(this.lockedStyle);
      this.styleBlend = 1;
    }

    const current = STYLES[STYLE_ORDER[this.styleIndex]];
    const prev = STYLES[STYLE_ORDER[(this.styleIndex + STYLE_ORDER.length - 1) % STYLE_ORDER.length]];
    const look = this.lockedStyle || this.styleBlend >= 1 ? current : lerpLook(prev, current, this.styleBlend);
    this.look = look;
    this.applyLook(prev, current, this.lockedStyle ? 1 : this.styleBlend);

    const active = STYLE_ORDER[this.styleIndex];
    this.callbacks.onStyle(active, this.lockedStyle !== null);
    if (this.styleBlend > 0.55 || this.lockedStyle) {
      const lm = this.currentLandmark();
      if (lm) {
        this.callbacks.onCaption(
          `${current.captionZh}　${lm.poemZh}`,
          `${current.captionEn} — ${lm.poemEn}`,
        );
      } else {
        this.callbacks.onCaption(current.captionZh, current.captionEn);
      }
    }
  }

  private currentLandmark() {
    if (!this.book) return null;
    let idx = 0;
    this.landmarks.forEach((lm, i) => {
      if (this.progress + 0.02 >= lm.t) idx = i;
    });
    return this.book.landmarks[idx];
  }

  private applyLook(from: StyleLook, to: StyleLook, t: number): void {
    const look = this.lockedStyle ? to : lerpLook(from, to, t);
    const bg = new THREE.Color(from.background).lerp(new THREE.Color(to.background), this.lockedStyle ? 1 : t);
    const fog = new THREE.Color(from.fog).lerp(new THREE.Color(to.fog), this.lockedStyle ? 1 : t);
    this.scene.background = bg;
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(fog);
      this.scene.fog.near = look.fogNear;
      this.scene.fog.far = look.fogFar;
    }
    this.ambient.intensity = look.ambient;
    this.hemi.color.set(look.hemiSky);
    this.hemi.groundColor.set(look.hemiGround);
    this.sun.color.set(look.sun);
    this.sun.intensity = look.sunIntensity;
    this.renderer.toneMappingExposure = look.blueprint > 0.5 ? 0.95 : 1.08;

    setOpacity(this.bookMesh, look.book);
    setOpacity(this.plateMesh, look.plate);
    setOpacity(this.terrainMesh, look.terrain);
    setOpacity(this.blueprintMesh, look.blueprint);
    this.bokeh.visible = look.plate > 0.25;
    this.bokeh.children.forEach((orb) => {
      const mat = (orb as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = 0.12 + look.plate * 0.16;
    });

    if (this.travelers) {
      this.travelers.lantern.intensity = look.lantern * 2.4;
    }

    this.world.traverse((obj) => {
      if (obj instanceof THREE.LineSegments && obj.userData.isEdge) {
        const mat = obj.material as THREE.LineBasicMaterial;
        mat.opacity = look.wireframe * 0.9;
        mat.visible = look.wireframe > 0.05;
      }
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshPhysicalMaterial) {
        const mat = obj.material;
        if (obj.parent === this.bookMesh || obj.parent === this.plateMesh || obj.parent === this.terrainMesh) {
          return;
        }
        mat.roughness = look.roughness;
        mat.metalness = look.metalness;
        mat.clearcoat = look.clearcoat;
        mat.flatShading = look.flatShading;
        if (look.blueprint > 0.4) {
          const revealed = obj.userData.revealed !== false;
          if (!revealed) {
            mat.color.set('#1a4d7a');
            mat.emissive.set('#12385c');
            mat.emissiveIntensity = 0.25;
          }
        } else if (mat.userData.baseColor) {
          mat.color.copy(mat.userData.baseColor as THREE.Color);
          mat.emissive.copy(mat.userData.baseEmissive as THREE.Color);
          mat.emissiveIntensity = mat.userData.baseEmissiveIntensity as number;
        }
        mat.needsUpdate = true;
      }
    });
  }

  private updateTravelers(dt: number): void {
    if (!this.curve || !this.travelers) return;
    const p = this.curve.getPointAt(this.progress);
    const tan = this.curve.getTangentAt(this.progress);
    this.travelers.group.position.copy(p);
    this.travelers.group.position.y = 0.02;
    this.travelers.group.lookAt(p.clone().add(tan));
    this.travelers.tick(this.elapsed, true);
    void dt;
  }

  private updateLandmarks(): void {
    if (!this.book) return;
    let active = 0;
    this.landmarks.forEach((lm, i) => {
      const target = THREE.MathUtils.clamp((this.progress - (lm.t - 0.08)) / 0.08, 0, 1);
      lm.reveal = THREE.MathUtils.lerp(lm.reveal, target, 0.12);
      const full = (lm.group.userData.fullScale as number) ?? 1.42;
      const s = 0.18 + (full - 0.18) * easeOutBack(Math.min(1, lm.reveal));
      lm.group.scale.setScalar(s);
      const shown = lm.reveal > 0.2;
      lm.group.traverse((obj) => {
        obj.userData.revealed = shown || this.look.blueprint < 0.4;
      });
      lm.label.element.classList.toggle('visible', lm.reveal > 0.35);
      lm.label.element.classList.toggle('uncharted', this.look.blueprint > 0.5 && lm.reveal < 0.5);
      if (this.progress + 0.02 >= lm.t) active = i;
    });
    const def = this.book.landmarks[active];
    this.callbacks.onProgress(active, this.book.landmarks.length, def.nameZh, def.nameEn);
  }

  private updatePath(): void {
    this.dashes.forEach((dash, i) => {
      const t = i / (this.dashes.length - 1);
      dash.visible = t <= this.progress + 0.01;
      const mat = dash.material as THREE.MeshPhysicalMaterial;
      mat.color.set(this.look.path);
      mat.emissive.set(this.look.path);
      mat.emissiveIntensity = this.look.pathGlow;
    });
  }

  private updateCamera(): void {
    if (!this.curve) return;
    const p = this.curve.getPointAt(this.progress);
    const ahead = this.curve.getPointAt(Math.min(1, this.progress + 0.04));
    this.tmp.set(
      p.x + this.look.cameraDistance * 0.28,
      this.look.cameraHeight,
      p.z + this.look.cameraDistance * 0.92,
    );
    this.camPos.lerp(this.tmp, 0.045);
    this.tmp2.copy(ahead).lerp(p, 0.35);
    this.tmp2.y = 1.35;
    this.camTarget.lerp(this.tmp2, 0.06);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  private resize = (): void => {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.labelRenderer.setSize(w, h);
  };
}
