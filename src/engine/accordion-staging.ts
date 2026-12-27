import * as THREE from "three";
import { ACCORDION_PANELS, PANEL_D, PANEL_W } from "../geometry/accordion-layout";
import type { StagingRig } from "./staging";

const SCROLL_W = ACCORDION_PANELS * PANEL_W;

export function buildAccordionStaging(): StagingRig {
  const root = new THREE.Group();
  root.name = "accordion-staging";

  const popup = buildPopupDesk();
  const blueprint = buildBlueprintScroll();
  const ceramic = buildCeramicPlatter();
  const lowpoly = buildLowpolyHorizon();
  root.add(popup, blueprint, ceramic, lowpoly);

  const bokeh = makeBokeh();
  root.add(bokeh);

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(1.8, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe0a8 }),
  );
  sunDisc.position.set(-18, 6.8, -18);
  root.add(sunDisc);

  return { root, popup, blueprint, ceramic, lowpoly, bokeh, sunDisc };
}

function buildPopupDesk(): THREE.Group {
  const g = new THREE.Group();
  g.name = "stage-popup-accordion";

  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(58, 0.6, 34),
    new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.7 }),
  );
  desk.position.y = -0.58;
  desk.receiveShadow = true;
  g.add(desk);

  for (let i = 0; i < 16; i++) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(58, 0.02, 0.08),
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0x4a2e1e : 0x2e1c12, roughness: 0.75 }),
    );
    strip.position.set(0, -0.27, -15 + i * 2.05);
    g.add(strip);
  }

  const blotter = new THREE.Mesh(
    new THREE.BoxGeometry(SCROLL_W + 3.4, 0.08, PANEL_D + 2.4),
    new THREE.MeshStandardMaterial({ color: 0x6a2a24, roughness: 0.7 }),
  );
  blotter.position.y = -0.22;
  blotter.receiveShadow = true;
  g.add(blotter);

  return g;
}

function buildBlueprintScroll(): THREE.Group {
  const g = new THREE.Group();
  g.name = "stage-blueprint-accordion";

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 32),
    new THREE.MeshBasicMaterial({ color: 0x071628 }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -0.08;
  g.add(plane);

  const grid = new THREE.GridHelper(56, 56, 0x3d7eaa, 0x1a3d5c);
  grid.position.y = -0.03;
  g.add(grid);

  const sheet = new THREE.Mesh(
    new THREE.BoxGeometry(SCROLL_W + 1.6, 0.06, PANEL_D + 1.4),
    new THREE.MeshBasicMaterial({ color: 0x0b2744 }),
  );
  sheet.position.y = -0.05;
  g.add(sheet);

  for (let i = 0; i <= ACCORDION_PANELS; i++) {
    const x = -SCROLL_W / 2 + i * PANEL_W;
    const crease = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.02, PANEL_D + 0.8),
      new THREE.MeshBasicMaterial({ color: 0x7ec8ff, transparent: true, opacity: 0.55 }),
    );
    crease.position.set(x, 0.01, 0);
    g.add(crease);
  }

  for (const [x, z, r] of [
    [-20, 8, 2.4],
    [19, -8, 2.8],
    [0, 0, 7.2],
  ] as [number, number, number][]) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r, r + 0.05, 48),
      new THREE.MeshBasicMaterial({ color: 0x4aa0d0, side: THREE.DoubleSide, transparent: true, opacity: 0.4 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.02, z);
    g.add(ring);
  }
  return g;
}

function buildCeramicPlatter(): THREE.Group {
  const g = new THREE.Group();
  g.name = "stage-ceramic-accordion";

  const table = new THREE.Mesh(
    new THREE.CylinderGeometry(22, 22.6, 0.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.7 }),
  );
  table.scale.set(1.35, 1, 0.78);
  table.position.y = -0.78;
  table.receiveShadow = true;
  g.add(table);

  const porcelain = new THREE.MeshPhysicalMaterial({
    color: 0xefe7d8,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
  });

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.04, 0.28, 64), porcelain);
  plate.scale.set(SCROLL_W * 0.68, 1, PANEL_D * 0.7);
  plate.position.y = -0.16;
  plate.receiveShadow = true;
  g.add(plate);

  const well = new THREE.Mesh(new THREE.CircleGeometry(1, 64), porcelain);
  well.rotation.x = -Math.PI / 2;
  well.scale.set(SCROLL_W * 0.64, PANEL_D * 0.64, 1);
  well.position.y = 0.0;
  well.receiveShadow = true;
  g.add(well);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.035, 12, 80),
    new THREE.MeshPhysicalMaterial({ color: 0x2a4a7a, roughness: 0.25, clearcoat: 0.8 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(SCROLL_W * 0.67, PANEL_D * 0.68, 1);
  rim.position.y = 0.08;
  g.add(rim);

  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.04, 0.28),
      new THREE.MeshPhysicalMaterial({ color: 0x2a4a7a, roughness: 0.3, clearcoat: 0.6 }),
    );
    tick.position.set(Math.cos(a) * SCROLL_W * 0.64, 0.1, Math.sin(a) * PANEL_D * 0.64);
    tick.lookAt(0, 0.1, 0);
    g.add(tick);
  }

  return g;
}

function buildLowpolyHorizon(): THREE.Group {
  const g = new THREE.Group();
  g.name = "stage-lowpoly-accordion";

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
    new THREE.SphereGeometry(56, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide }),
  );
  g.add(sky);

  for (let i = 0; i < 14; i++) {
    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(3.2 + (i % 3), 2.4 + (i % 4) * 0.45, 5),
      new THREE.MeshLambertMaterial({ color: i % 2 ? 0x6a4a48 : 0x5a3e48, flatShading: true }),
    );
    hill.position.set(-24 + i * 3.7, 0.5, -14 - (i % 3));
    g.add(hill);
  }

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(34, 40),
    new THREE.MeshLambertMaterial({ color: 0x6a4a3a, flatShading: true }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.scale.set(1.35, 0.7, 1);
  ground.position.y = -1.45;
  g.add(ground);

  for (let i = 0; i < 5; i++) {
    const mist = new THREE.Mesh(
      new THREE.PlaneGeometry(SCROLL_W + 8, 3.2),
      new THREE.MeshBasicMaterial({
        color: 0xf0c8a0,
        transparent: true,
        opacity: 0.16 + i * 0.03,
        depthWrite: false,
      }),
    );
    mist.position.set(0, 0.55 + i * 0.35, -2.5 - i * 1.4);
    g.add(mist);
  }

  return g;
}

function makeBokeh(): THREE.Points {
  const count = 160;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 48;
    positions[i * 3 + 1] = 1.4 + Math.random() * 9;
    positions[i * 3 + 2] = -8 - Math.random() * 16;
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
    size: 1.45,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Points(geo, mat);
}
