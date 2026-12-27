import * as THREE from "three";
import { box, cone, cyl, group, sph, tag } from "./kit";

export function buildCatCourier(): THREE.Group {
  const g = group("cat-courier");
  // origami body
  const body = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({ color: 0xf0c27a, roughness: 0.7, flatShading: true }),
  );
  body.scale.set(1.15, 0.85, 1.35);
  body.position.y = 0.32;
  body.castShadow = true;
  tag(body, { role: "paper", color: 0xf0c27a });
  g.add(body);

  const head = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.2, 0),
    new THREE.MeshStandardMaterial({ color: 0xf3d19a, roughness: 0.68, flatShading: true }),
  );
  head.position.set(0, 0.52, 0.28);
  head.castShadow = true;
  tag(head, { role: "paper", color: 0xf3d19a });
  g.add(head);

  const earL = cone(g, 0.07, 0.16, 0xe8b86d, "paper", [-0.1, 0.7, 0.26], 4);
  const earR = cone(g, 0.07, 0.16, 0xe8b86d, "paper", [0.1, 0.7, 0.26], 4);
  earL.rotation.z = 0.2;
  earR.rotation.z = -0.2;

  sph(g, 0.025, 0x2a2420, "solid", [-0.06, 0.54, 0.44], {}, 8);
  sph(g, 0.025, 0x2a2420, "solid", [0.06, 0.54, 0.44], {}, 8);
  sph(g, 0.02, 0xc47a6a, "accent", [0, 0.48, 0.46], {}, 8);

  // satchel
  box(g, [0.18, 0.16, 0.1], 0xc23b2e, "accent", [0.22, 0.3, 0.02]);
  box(g, [0.04, 0.22, 0.03], 0x8a2a22, "accent", [0.12, 0.4, 0.08]).rotation.z = 0.5;

  // scarf
  const scarf = box(g, [0.08, 0.06, 0.34], 0xc23b2e, "accent", [0, 0.42, 0.02]);
  scarf.userData.flutter = true;
  const tail = box(g, [0.06, 0.05, 0.28], 0xc23b2e, "accent", [0.08, 0.38, -0.18]);
  tail.userData.flutter = true;
  tail.name = "scarf-tail";

  // tail
  const catTail = cone(g, 0.05, 0.32, 0xe8b86d, "paper", [0, 0.34, -0.38], 5);
  catTail.rotation.x = 1.1;

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.34, 20),
    new THREE.MeshBasicMaterial({ color: 0xc23b2e, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.03;
  g.add(halo);
  g.userData.kind = "cat";
  return g;
}

export function buildPaperMagpie(): THREE.Group {
  const g = group("paper-magpie");
  const body = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({ color: 0x1f2430, roughness: 0.65, flatShading: true }),
  );
  body.scale.set(0.9, 0.7, 1.5);
  body.position.y = 0.1;
  body.castShadow = true;
  tag(body, { role: "paper", color: 0x1f2430 });
  g.add(body);

  sph(g, 0.12, 0xf4efe6, "paper", [0, 0.16, 0.22], { flatShading: true }, 8);
  cone(g, 0.04, 0.16, 0xd4b06a, "accent", [0, 0.14, 0.36], 5).rotation.x = Math.PI / 2;

  const wingL = box(g, [0.42, 0.03, 0.18], 0x2a3344, "paper", [-0.28, 0.12, 0]);
  const wingR = box(g, [0.42, 0.03, 0.18], 0x2a3344, "paper", [0.28, 0.12, 0]);
  wingL.userData.wing = -1;
  wingR.userData.wing = 1;
  box(g, [0.16, 0.02, 0.1], 0x3d6d9a, "accent", [-0.22, 0.14, 0.02]);
  box(g, [0.16, 0.02, 0.1], 0x3d6d9a, "accent", [0.22, 0.14, 0.02]);

  const tail = box(g, [0.08, 0.02, 0.32], 0x1f2430, "paper", [0, 0.08, -0.32]);
  tail.rotation.x = 0.2;

  // lantern
  cyl(g, 0.01, 0.01, 0.18, 0x5a3a22, "wood", [0, -0.02, 0.28], 6);
  sph(g, 0.1, 0xf0b45a, "glow", [0, -0.16, 0.28], {
    emissive: 0xf0b45a,
    emissiveIntensity: 1.2,
    roughness: 0.35,
  });

  const light = new THREE.PointLight(0xf0b45a, 1.4, 4.5, 2);
  light.position.set(0, -0.16, 0.28);
  g.add(light);
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.32, 20),
    new THREE.MeshBasicMaterial({ color: 0xf0b45a, transparent: true, opacity: 0.6, side: THREE.DoubleSide }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = -0.28;
  g.add(halo);
  g.userData.kind = "magpie";
  g.userData.lanternLight = light;
  return g;
}

export function buildPaperBoat(): THREE.Group {
  const g = group("paper-boat");
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.38, 0);
  hullShape.lineTo(0.38, 0);
  hullShape.lineTo(0.22, 0.16);
  hullShape.lineTo(-0.22, 0.16);
  hullShape.closePath();
  const hull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hullShape, { depth: 0.28, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({
      color: 0xf4efe6,
      roughness: 0.45,
      emissive: 0x9ad7d0,
      emissiveIntensity: 0.35,
      flatShading: true,
    }),
  );
  hull.rotation.x = -Math.PI / 2;
  hull.position.set(0, 0.02, 0.14);
  hull.castShadow = true;
  tag(hull, { role: "paper", color: 0xf4efe6, emissive: 0x9ad7d0, emissiveIntensity: 0.35 });
  g.add(hull);

  const sail = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 0.42, 3),
    new THREE.MeshStandardMaterial({
      color: 0xe8f6f4,
      roughness: 0.4,
      emissive: 0x9ad7d0,
      emissiveIntensity: 0.45,
      flatShading: true,
      side: THREE.DoubleSide,
    }),
  );
  sail.position.set(0, 0.32, 0);
  sail.castShadow = true;
  tag(sail, { role: "paper", color: 0xe8f6f4, emissive: 0x9ad7d0, emissiveIntensity: 0.45 });
  g.add(sail);

  const light = new THREE.PointLight(0x9ad7d0, 1.6, 5, 2);
  light.position.set(0, 0.2, 0);
  g.add(light);
  g.userData.kind = "boat";
  g.userData.lanternLight = light;
  return g;
}

export function animateProtagonist(root: THREE.Group, time: number): void {
  const kind = root.userData.kind as string;
  if (kind === "cat") {
    root.position.y += Math.sin(time * 8) * 0.004;
    const tail = root.getObjectByName("scarf-tail");
    if (tail) tail.rotation.z = Math.sin(time * 6) * 0.35;
    root.traverse((obj) => {
      if (obj.userData.flutter) obj.rotation.y = Math.sin(time * 7) * 0.25;
    });
  } else if (kind === "magpie") {
    root.traverse((obj) => {
      if (obj.userData.wing) {
        obj.rotation.z = obj.userData.wing * (0.25 + Math.sin(time * 10) * 0.45);
      }
    });
    root.position.y += Math.sin(time * 3) * 0.01;
  } else if (kind === "boat") {
    root.rotation.z = Math.sin(time * 2.2) * 0.08;
    root.position.y += Math.sin(time * 2.6) * 0.008;
  }
}
