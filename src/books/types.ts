import type { Group } from 'three';

export type StyleId = 'popup' | 'blueprint' | 'ceramic' | 'lowpoly';

export interface LandmarkDef {
  id: string;
  nameZh: string;
  nameEn: string;
  poemZh: string;
  poemEn: string;
  position: [number, number, number];
  build: () => Group;
}

export interface BookPalette {
  paper: string;
  ink: string;
  accent: string;
  terrain: string;
  water: string;
  skyDay: string;
  skyDusk: string;
  hill: string;
}

export interface BookDef {
  id: string;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  regionZh: string;
  regionEn: string;
  coverTone: string;
  coverAccent: string;
  coverMotif: 'japan' | 'korea' | 'fantasy';
  palette: BookPalette;
  landmarks: LandmarkDef[];
}
