import * as THREE from "three";
import type { StyleId } from "../types";
import { cloudPuff } from "../geometry/nature";

export interface StagingRig {
  root: THREE.Group;
  popup: THREE.Group;
  blueprint: THREE.Group;
  ceramic: THREE.Group;
  lowpoly: THREE.Group;
  bokeh: THREE.Points;
  sunDisc: THREE.Mesh;
}

export function buildStaging(): StagingRig {
  const root = new THREE.Group();
  root.name = "staging";

  const popup = buildPopupStage();
  const blueprint = buildBlueprintStage();
  const ceramic = buildCeramicStage();
  const lowpoly = buildLowpolyStage();
  root.add(popup, blueprint, ceramic, lowpoly);

  const bokeh = makeBokeh();
  root.add(bokeh);

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe0a8 }),
  );
  sunDisc.position.set(-14, 6.5, -16);
  root.add(sunDisc);

  return { root, popup, blueprint, ceramic, lowpoly, bokeh, sunDisc };
}

function buildPopupStage(): THREE.Group {
  const g = new THREE.Group();
  g.name = "stage-popup";

  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(42, 0.6, 32),
    new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.7 }),
  );
  desk.position.y = -0.55;
  desk.receiveShadow = true;
  g.add(desk);

  // wood grain strips
  for (let i = 0; i < 14; i++) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(42, 0.02, 0.08),
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0x4a2e1e : 0x2e1c12, roughness: 0.75 }),
    );
    strip.position.set(0, -0.24, -14 + i * 2.1);
    g.add(strip);
  }

  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(26.5, 0.28, 19.2),
    new THREE.MeshStandardMaterial({ color: 0x7a2420, roughness: 0.62 }),
  );
  cover.position.y = -0.18;
  cover.receiveShadow = true;
  cover.castShadow = true;
  g.add(cover);

  const pageL = makePage(-6.35);
  const pageR = makePage(6.35);
  g.add(pageL, pageR);
  paintPageWaves(g);

  const gutter = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.08, 18.2),
    new THREE.MeshStandardMaterial({ color: 0xcbb89a, roughness: 0.9 }),
  );
  gutter.position.y = 0.02;
  g.add(gutter);

  // page edge stack
  for (let i = 0; i < 6; i++) {
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(25.6, 0.03, 18.4),
      new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.95 }),
    );
    edge.position.y = -0.08 - i * 0.025;
    g.add(edge);
  }

  cloudPuff(g, [-8, 5.5, -6], 1.3, 0xf4efe6);
  cloudPuff(g, [7.5, 6.2, -7], 1.1, 0xf4efe6);
  cloudPuff(g, [1, 6.8, -8], 0.9, 0xf4efe6);

  return g;
}

function makePage(x: number): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#f3ead6";
  ctx.fillRect(0, 0, 1024, 768);
  ctx.strokeStyle = "rgba(140, 110, 70, 0.12)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 20);
    ctx.lineTo(1024, i * 20 + 8);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(90, 60, 40, 0.05)";
  for (let i = 0; i < 800; i++) {
    ctx.fillRect(Math.random() * 1024, Math.random() * 768, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const page = new THREE.Mesh(
    new THREE.BoxGeometry(12.5, 0.08, 18.2),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, color: 0xf6efe0 }),
  );
  page.position.set(x, 0.0, 0);
  page.receiveShadow = true;
  return page;
}

function paintPageWaves(parent: THREE.Group): void {
  for (let i = 0; i < 4; i++) {
    const shape = new THREE.Shape();
    shape.moveTo(-12.1, 0);
    for (let x = -12.1; x <= 12.1; x += 0.6) {
      shape.lineTo(x, Math.sin(x * 0.7 + i) * 0.08);
    }
    shape.lineTo(12.1, -0.16);
    shape.lineTo(-12.1, -0.16);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(-Math.PI / 2);
    const wave = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0x6f97a8 : 0x4f7d90, roughness: 0.88 }),
    );
    wave.position.set(0, 0.055, 8.15 - i * 0.32);
    parent.add(wave);
  }
}

function buildBlueprintStage(): THREE.Group {
  const g = new THREE.Group();
  g.name = "stage-blueprint";
  const grid = new THREE.GridHelper(36, 36, 0x3d7eaa, 0x1a3d5c);
  grid.position.y = -0.02;
  g.add(grid);

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 30),
    new THREE.MeshBasicMaterial({ color: 0x071628 }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -0.06;
  g.add(plane);

  // decorative schematic circles
  for (const [x, z, r] of [
    [-12, 8, 2.2],
    [11, -8, 2.8],
    [0, 0, 6],
  ] as [number, number, number][]) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r, r + 0.04, 48),
      new THREE.MeshBasicMaterial({ color: 0x4aa0d0, side: THREE.DoubleSide, transparent: true, opacity: 0.45 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.01, z);
    g.add(ring);
  }
  return g;
}

function buildCeramicStage(): THREE.Group {
  const g = new THREE.Group();
  g.name = "stage-ceramic";

  const table = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 16.5, 0.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.7 }),
  );
  table.position.y = -0.7;
  table.receiveShadow = true;
  g.add(table);

  const platePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const r = 13.2 * t;
    const y = t < 0.82 ? 0.02 + t * 0.08 : 0.08 + (t - 0.82) * 1.6;
    platePts.push(new THREE.Vector2(r, y));
  }
  const porcelain = new THREE.MeshPhysicalMaterial({
    color: 0xefe7d8,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
  });
  const plate = new THREE.Mesh(new THREE.LatheGeometry(platePts, 64), porcelain);
  plate.receiveShadow = true;
  plate.position.y = -0.12;
  g.add(plate);

  const well = new THREE.Mesh(new THREE.CircleGeometry(11.4, 64), porcelain);
  well.rotation.x = -Math.PI / 2;
  well.position.y = 0.02;
  well.receiveShadow = true;
  g.add(well);

  // indigo rim band
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(12.6, 0.18, 10, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0x2a4a7a,
      roughness: 0.25,
      clearcoat: 0.8,
    }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.42;
  g.add(rim);

  // painted rim ticks
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.04, 0.28),
      new THREE.MeshPhysicalMaterial({ color: 0x2a4a7a, roughness: 0.3, clearcoat: 0.6 }),
    );
    tick.position.set(Math.cos(a) * 12.15, 0.28, Math.sin(a) * 12.15);
    tick.lookAt(0, 0.28, 0);
    g.add(tick);
  }

  return g;
}

function buildLowpolyStage(): THREE.Group {
  const g = new THREE.Group();
  g.name = "stage-lowpoly";

  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  const sctx = skyCanvas.getContext("2d")!;
  const skyGrad = sctx.createLinearGradient(0, 0, 0, 256);
  skyGrad.addColorStop(0, "#6a4a78");
  skyGrad.addColorStop(0.35, "#d98462");
  skyGrad.addColorStop(0.7, "#f0b070");
  skyGrad.addColorStop(1, "#f3d2a4");
  sctx.fillStyle = skyGrad;
  sctx.fillRect(0, 0, 16, 256);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(40, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide }),
  );
  g.add(sky);

  // distant lowpoly hills
  for (let i = 0; i < 9; i++) {
    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(3 + (i % 3), 2.2 + (i % 4) * 0.4, 5),
      new THREE.MeshLambertMaterial({ color: i % 2 ? 0x6a4a48 : 0x5a3e48, flatShading: true }),
    );
    const a = (i / 9) * Math.PI * 2;
    hill.position.set(Math.cos(a) * 20, 0.4, Math.sin(a) * 16);
    g.add(hill);
  }

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(22, 40),
    new THREE.MeshLambertMaterial({ color: 0x6a4a3a, flatShading: true }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.4;
  g.add(ground);

  return g;
}

function makeBokeh(): THREE.Points {
  const count = 140;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 32;
    positions[i * 3 + 1] = 1.4 + Math.random() * 9;
    positions[i * 3 + 2] = -8 - Math.random() * 14;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const grd = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grd.addColorStop(0, "rgba(255, 236, 190, 1)");
  grd.addColorStop(0.4, "rgba(255, 206, 120, 0.55)");
  grd.addColorStop(1, "rgba(255, 180, 80, 0)");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.PointsMaterial({
    map: tex,
    color: 0xffe6b8,
    size: 1.35,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Points(geo, mat);
}

export function setStagingVisible(rig: StagingRig, style: StyleId, fade: number): void {
  const map: Record<StyleId, THREE.Group> = {
    popup: rig.popup,
    blueprint: rig.blueprint,
    ceramic: rig.ceramic,
    lowpoly: rig.lowpoly,
  };
  (Object.keys(map) as StyleId[]).forEach((id) => {
    const group = map[id];
    const on = id === style;
    group.visible = on || fade < 1;
    group.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh && !(obj as THREE.Points).isPoints && !(obj as THREE.LineSegments).isLineSegments) return;
      const raw = (mesh as THREE.Mesh).material;
      const mats = Array.isArray(raw) ? raw : raw ? [raw] : [];
      for (const mat of mats) {
        mat.transparent = true;
        const base = (mat.userData.baseOpacity as number | undefined) ?? (mat.opacity === 1 ? 1 : mat.opacity);
        mat.userData.baseOpacity = base;
        mat.opacity = on ? base * fade + (1 - fade) * base : base * (1 - fade);
      }
    });
    group.visible = matVisible(on, fade);
  });

  rig.bokeh.visible = style === "ceramic";
  rig.sunDisc.visible = style === "lowpoly";
}

function matVisible(on: boolean, fade: number): boolean {
  if (on) return true;
  return fade < 0.98;
}
