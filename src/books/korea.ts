import type { BookDef } from "../types";
import { PANEL_W, panelCenterX } from "../geometry/accordion-layout";

const PATH_Z = [2.35, 2.15, 2.45, 2.55, 2.35];
const FLIGHT_Y = 6.55;

function panelPath(index: number): [number, number, number][] {
  const left = panelCenterX(index) - PANEL_W / 2;
  const z = PATH_Z[index];
  const y = FLIGHT_Y + (index === 2 || index === 4 ? 0.35 : 0);
  return [
    [left + 0.32, y, z],
    [left + PANEL_W * 0.38, y + 0.12, z + 0.15],
    [left + PANEL_W * 0.72, y + 0.08, z - 0.05],
    [left + PANEL_W - 0.28, y, z],
  ];
}

export const koreaBook: BookDef = {
  id: "korea",
  title: "半島燈火・首爾至釜山",
  titleShort: "半島燈火",
  subtitle: "紙喜鵲提燈，把黃昏一盞盞點到海邊",
  region: "韓國秋暮至夜",
  protagonist: "提燈紙喜鵲",
  protagonistRole: "摺紙喜鵲，喙下懸一盞琥珀燈",
  coverTone: "#1c2d4a",
  coverAccent: "#f0b45a",
  coverInk: "#f4ead8",
  blurb: "從宮門石獅飛到廣安大橋的夜燈，喜鵲每停一次，巷弄就亮一寸。",
  layout: "accordion",
  pathClosed: false,
  pathPoints: [0, 1, 2, 3, 4].flatMap((index) => panelPath(index)),
  landmarks: [
    {
      id: "gwanghwamun",
      name: "光化門宮門與石獅",
      placeTag: "首爾・光化門",
      pathT: 0.08,
      position: [panelCenterX(0), 0, -0.35],
      caption: "宮門在暮色裡打開，石獅守著第一盞被點亮的燈。",
      camera: { offset: [5.0, 4.0, 6.6], lookAt: [0, 1.8, 0] },
    },
    {
      id: "bukchon",
      name: "北村韓屋楓紅巷弄",
      placeTag: "首爾・北村",
      pathT: 0.28,
      position: [panelCenterX(1), 0, -0.25],
      caption: "韓屋屋脊像一排安靜的船，楓葉把石牆染成暖紅。",
      camera: { offset: [4.4, 3.6, 5.8], lookAt: [0, 1.3, 0] },
    },
    {
      id: "namsan",
      name: "南山高塔與空中纜車",
      placeTag: "首爾・南山",
      pathT: 0.48,
      position: [panelCenterX(2), 0, -0.45],
      caption: "纜車慢慢爬上山脊，高塔把整座城的燈一顆顆數清楚。",
      camera: { offset: [5.6, 5.2, 6.8], lookAt: [0, 3.2, 0] },
    },
    {
      id: "gamcheon",
      name: "釜山甘川洞海邊彩色山城",
      placeTag: "釜山・甘川洞",
      pathT: 0.68,
      position: [panelCenterX(3), 0, -0.35],
      caption: "彩色小屋疊到海邊，像有人把顏料盒倒在山坡上。",
      camera: { offset: [5.4, 4.4, 6.4], lookAt: [0, 1.8, -0.6] },
    },
    {
      id: "gwangan",
      name: "廣安大橋與璀璨夜燈",
      placeTag: "釜山・廣安",
      pathT: 0.88,
      position: [panelCenterX(4), 0, -0.55],
      caption: "大橋在夜裡拉成一串金線，喜鵲的燈與橋燈互相認得。",
      camera: { offset: [6.8, 4.2, 7.0], lookAt: [0, 1.6, 0] },
    },
  ],
  styleCaptions: [
    { style: "popup", line: "紙雕的宮門立起來，喜鵲把燈火縫進巷弄。" },
    { style: "blueprint", line: "藍圖上的半島還是線，飛過之處才變成夜色。" },
    { style: "ceramic", line: "盤心盛著首爾到釜山，釉面映出一盞盞小燈。" },
    { style: "lowpoly", line: "黃昏沉進海裡，紙喜鵲提著燈替橋點名。" },
  ],
};
