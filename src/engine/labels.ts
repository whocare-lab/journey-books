import * as THREE from "three";
import { CSS2DObject, CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import type { LandmarkDef, StyleId } from "../types";

export function createLabelRenderer(container: HTMLElement): CSS2DRenderer {
  const renderer = new CSS2DRenderer();
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.domElement.className = "label-layer";
  container.appendChild(renderer.domElement);
  return renderer;
}

export function makeLandmarkLabel(landmark: LandmarkDef): CSS2DObject {
  const el = document.createElement("div");
  el.className = "landmark-label";
  el.innerHTML = `<span class="lm-name">${landmark.name}</span><span class="lm-en">${landmark.placeTag}</span>`;
  const obj = new CSS2DObject(el);
  obj.position.set(0, 3.4, 0);
  obj.userData.landmarkId = landmark.id;
  return obj;
}

export function styleLabel(el: HTMLElement, style: StyleId, active: boolean): void {
  el.dataset.style = style;
  el.classList.toggle("is-active", active);
}

export function resizeLabelRenderer(renderer: CSS2DRenderer, width: number, height: number): void {
  renderer.setSize(width, height);
}

export function attachLabel(landmarkRoot: THREE.Object3D, label: CSS2DObject): void {
  landmarkRoot.add(label);
}
