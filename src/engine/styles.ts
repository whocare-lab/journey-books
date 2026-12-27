import type { StyleId } from '../books/types';

export interface StyleLook {
  id: StyleId;
  nameZh: string;
  nameEn: string;
  captionZh: string;
  captionEn: string;
  background: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  ambient: number;
  sun: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
  flatShading: boolean;
  wireframe: number;
  book: number;
  plate: number;
  terrain: number;
  blueprint: number;
  lantern: number;
  path: string;
  pathGlow: number;
  cameraHeight: number;
  cameraDistance: number;
}

export const STYLE_ORDER: StyleId[] = ['popup', 'blueprint', 'ceramic', 'lowpoly'];

export const STYLES: Record<StyleId, StyleLook> = {
  popup: {
    id: 'popup',
    nameZh: '紙雕立體書',
    nameEn: 'Paper Pop-Up',
    captionZh: '紙雕立體書，走過的路縫上紅線',
    captionEn: 'A paper pop-up, sewn as they walk',
    background: '#1b2430',
    fog: '#243140',
    fogNear: 28,
    fogFar: 62,
    ambient: 0.72,
    sun: '#ffe6c2',
    sunIntensity: 1.15,
    hemiSky: '#f4ead6',
    hemiGround: '#8a6a48',
    roughness: 0.86,
    metalness: 0.02,
    clearcoat: 0.04,
    flatShading: true,
    wireframe: 0,
    book: 1,
    plate: 0,
    terrain: 0,
    blueprint: 0,
    lantern: 0,
    path: '#c4332a',
    pathGlow: 0.05,
    cameraHeight: 9.4,
    cameraDistance: 11.2,
  },
  blueprint: {
    id: 'blueprint',
    nameZh: '藍圖顯影',
    nameEn: 'Digital Blueprint',
    captionZh: '藍圖走到哪裡，就變成真的',
    captionEn: 'The plan turns real where they walk',
    background: '#071428',
    fog: '#0a1c38',
    fogNear: 22,
    fogFar: 58,
    ambient: 0.38,
    sun: '#7ec8ff',
    sunIntensity: 0.55,
    hemiSky: '#1b4d88',
    hemiGround: '#04101f',
    roughness: 0.35,
    metalness: 0.15,
    clearcoat: 0.2,
    flatShading: true,
    wireframe: 1,
    book: 0,
    plate: 0,
    terrain: 0,
    blueprint: 1,
    lantern: 0.15,
    path: '#7af0ff',
    pathGlow: 1,
    cameraHeight: 12.4,
    cameraDistance: 9.4,
  },
  ceramic: {
    id: 'ceramic',
    nameZh: '陶瓷餐盤',
    nameEn: 'Ceramic Diorama',
    captionZh: '餐盤上的陶瓷小模型',
    captionEn: 'A ceramic miniature on a dinner plate',
    background: '#2a211c',
    fog: '#3a2c24',
    fogNear: 24,
    fogFar: 55,
    ambient: 0.58,
    sun: '#ffd7a8',
    sunIntensity: 1.35,
    hemiSky: '#ffe8cc',
    hemiGround: '#6a4a38',
    roughness: 0.18,
    metalness: 0.06,
    clearcoat: 1,
    flatShading: false,
    wireframe: 0,
    book: 0,
    plate: 1,
    terrain: 0,
    blueprint: 0,
    lantern: 0,
    path: '#d46a4a',
    pathGlow: 0.2,
    cameraHeight: 8.6,
    cameraDistance: 10.6,
  },
  lowpoly: {
    id: 'lowpoly',
    nameZh: '低多邊形暮色',
    nameEn: 'Low-Poly Twilight',
    captionZh: '黃昏的河谷，提燈照亮前路',
    captionEn: 'A river valley at dusk, lit by their lantern',
    background: '#c9845a',
    fog: '#d9a07a',
    fogNear: 16,
    fogFar: 48,
    ambient: 0.42,
    sun: '#ffb36a',
    sunIntensity: 1.45,
    hemiSky: '#f0b27a',
    hemiGround: '#5a3a48',
    roughness: 0.7,
    metalness: 0.04,
    clearcoat: 0.08,
    flatShading: true,
    wireframe: 0,
    book: 0,
    plate: 0,
    terrain: 1,
    blueprint: 0,
    lantern: 1,
    path: '#f0d2a0',
    pathGlow: 0.35,
    cameraHeight: 5.6,
    cameraDistance: 9.4,
  },
};

export function lerpLook(a: StyleLook, b: StyleLook, t: number): StyleLook {
  const mix = (x: number, y: number) => x + (y - x) * t;
  return {
    ...b,
    fogNear: mix(a.fogNear, b.fogNear),
    fogFar: mix(a.fogFar, b.fogFar),
    ambient: mix(a.ambient, b.ambient),
    sunIntensity: mix(a.sunIntensity, b.sunIntensity),
    roughness: mix(a.roughness, b.roughness),
    metalness: mix(a.metalness, b.metalness),
    clearcoat: mix(a.clearcoat, b.clearcoat),
    wireframe: mix(a.wireframe, b.wireframe),
    book: mix(a.book, b.book),
    plate: mix(a.plate, b.plate),
    terrain: mix(a.terrain, b.terrain),
    blueprint: mix(a.blueprint, b.blueprint),
    lantern: mix(a.lantern, b.lantern),
    pathGlow: mix(a.pathGlow, b.pathGlow),
    cameraHeight: mix(a.cameraHeight, b.cameraHeight),
    cameraDistance: mix(a.cameraDistance, b.cameraDistance),
    flatShading: t < 0.5 ? a.flatShading : b.flatShading,
  };
}
