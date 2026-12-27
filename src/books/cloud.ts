import type { BookDef } from "../types";
import { PANEL_W, panelCenterX } from "../geometry/accordion-layout";

const PATH_Z = [2.15, 2.05, 2.25, 2.15, 2.05];
const WALK_Y = 1.05;

function panelPath(index: number): [number, number, number][] {
  const left = panelCenterX(index) - PANEL_W / 2;
  const z = PATH_Z[index];
  return [
    [left + 0.32, WALK_Y, z],
    [left + PANEL_W * 0.38, WALK_Y + 0.04, z + 0.1],
    [left + PANEL_W * 0.72, WALK_Y + 0.02, z - 0.05],
    [left + PANEL_W - 0.28, WALK_Y, z],
  ];
}

export const cloudBook: BookDef = {
  id: "cloud",
  title: "雲端浮島・星海夢遊",
  titleShort: "星海夢遊",
  subtitle: "雲遊紙狸貓戴著斗笠，提著星光葫蘆走過浮島",
  region: "想像中的雲上群島",
  protagonist: "雲遊紙狸貓",
  protagonistRole: "戴斗笠與星光葫蘆的摺紙狸貓",
  coverTone: "#16343a",
  coverAccent: "#9ad7d0",
  coverInk: "#f3f7f2",
  blurb: "燈塔、星砂車站、書頁瀑布與雲上天文台，都在同一條會發光的路上。",
  layout: "accordion",
  pathClosed: false,
  pathPoints: [0, 1, 2, 3, 4].flatMap((index) => panelPath(index)),
  landmarks: [
    {
      id: "lighthouse",
      name: "浮空燈塔",
      placeTag: "雲海・燈塔",
      pathT: 0.08,
      position: [panelCenterX(0), 0.6, -0.35],
      caption: "燈塔不靠岸，只靠雲。光束轉一圈，夜就讓出一條路。",
      camera: { offset: [5.0, 4.4, 6.4], lookAt: [0, 2.4, 0] },
    },
    {
      id: "station",
      name: "星砂車站",
      placeTag: "雲海・星砂",
      pathT: 0.28,
      position: [panelCenterX(1), 0.8, -0.25],
      caption: "月台鋪著會發光的砂，列車不進站，星子自己排隊。",
      camera: { offset: [4.6, 3.8, 5.8], lookAt: [0, 1.6, 0] },
    },
    {
      id: "waterfall",
      name: "書頁瀑布",
      placeTag: "雲海・書頁",
      pathT: 0.48,
      position: [panelCenterX(2), 0.9, -0.35],
      caption: "未讀完的句子從崖上落下，濺成一池會發亮的標點。",
      camera: { offset: [5.2, 4.6, 6.2], lookAt: [0, 2.2, 0] },
    },
    {
      id: "windmill",
      name: "琉璃花田風車",
      placeTag: "雲海・花田",
      pathT: 0.68,
      position: [panelCenterX(3), 0.7, -0.3],
      caption: "琉璃花在風裡輕輕碰響，風車把星光磨成細粉。",
      camera: { offset: [5.0, 4.0, 6.0], lookAt: [0, 1.8, 0] },
    },
    {
      id: "observatory",
      name: "雲海天文台與行星環",
      placeTag: "雲海・終站",
      pathT: 0.88,
      position: [panelCenterX(4), 1.0, -0.45],
      caption: "圓頂打開時，行星環剛好停在望遠鏡的視線上。",
      camera: { offset: [6.2, 5.0, 7.0], lookAt: [0, 2.8, -0.8] },
    },
  ],
  styleCaptions: [
    { style: "popup", line: "浮島從書頁升起，狸貓把星光縫成腳印。" },
    { style: "blueprint", line: "星圖先描出島嶼輪廓，狸貓走過之後雲才有顏色。" },
    { style: "ceramic", line: "盤中盛著一整片星海，釉光停在狸貓的斗笠上。" },
    { style: "lowpoly", line: "暮色鋪過雲海，紙狸貓自己帶著一小圈星光。" },
  ],
};
