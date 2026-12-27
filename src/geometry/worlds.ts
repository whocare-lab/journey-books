import type { BookDef } from "../types";
import { buildKyotoAccordionWorld } from "./accordion-kyoto";
import { buildKoreaAccordionWorld } from "./accordion-korea";
import { buildCloudAccordionWorld } from "./accordion-cloud";
import type { AccordionRig } from "../engine/accordion";
import type { CatmullRomCurve3, Group, Mesh } from "three";

export interface WorldBuild {
  root: Group;
  landmarks: Map<string, Group>;
  curve: CatmullRomCurve3;
  trail: Group;
  path: Mesh;
  accordion?: AccordionRig;
}

export function buildWorld(book: BookDef): WorldBuild {
  if (book.layout === "accordion") {
    if (book.id === "korea") return buildKoreaAccordionWorld(book);
    if (book.id === "cloud") return buildCloudAccordionWorld(book);
    return buildKyotoAccordionWorld(book);
  }
  throw new Error(`Unsupported book layout: ${book.id}`);
}
