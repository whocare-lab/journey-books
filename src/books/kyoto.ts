import type { BookDef } from "../types";
import { PANEL_W, panelCenterX } from "../geometry/accordion-layout";

const zWave = [1.15, -0.35, 0.85, -0.55, 2.05];

function panelPath(index: number): [number, number, number][] {
  const left = panelCenterX(index) - PANEL_W / 2;
  const z0 = zWave[index];
  const z1 = zWave[Math.min(index + 1, zWave.length - 1)];
  return [
    [left + 0.35, 0.26, z0],
    [left + PANEL_W * 0.38, 0.28, z0 * 0.35 + 0.55],
    [left + PANEL_W * 0.72, 0.27, z1 * 0.4 - 0.15],
    [left + PANEL_W - 0.28, 0.26, z1],
  ];
}

export const kyotoBook: BookDef = {
  id: "kyoto",
  title: "京都・鎌倉秋色紀行",
  titleShort: "秋色紀行",
  subtitle: "一封由貓郵差送往紅葉深處的信",
  region: "日本秋日海岸與古寺",
  protagonist: "旅貓郵差",
  protagonistRole: "摺紙貓，紅郵袋與飄巾",
  coverTone: "#8c2f2a",
  coverAccent: "#e8b86d",
  coverInk: "#f6efe2",
  blurb: "從清水的木舞台走到河口湖的倒影，秋風把信一站一站蓋上朱印。",
  layout: "accordion",
  pathClosed: false,
  pathPoints: [0, 1, 2, 3, 4].flatMap((index) => panelPath(index)),
  landmarks: [
    {
      id: "kiyomizu",
      name: "清水寺舞台與朱紅三重塔",
      placeTag: "京都・東山",
      pathT: 0.08,
      position: [panelCenterX(0), 0, 0.2],
      caption: "木舞台懸在秋色上，三重塔把晚霞一層層疊高。",
      camera: { offset: [4.8, 4.2, 6.4], lookAt: [0, 1.6, 0] },
    },
    {
      id: "fushimi",
      name: "伏見稻荷千本鳥居",
      placeTag: "京都・伏見",
      pathT: 0.28,
      position: [panelCenterX(1), 0, -0.1],
      caption: "朱門一座接一座，像把願望摺成可以走進去的長廊。",
      camera: { offset: [3.6, 3.4, 5.8], lookAt: [0, 1.2, -1.2] },
    },
    {
      id: "arashiyama",
      name: "嵐山竹林小徑",
      placeTag: "京都・嵐山",
      pathT: 0.48,
      position: [panelCenterX(2), 0, 0.15],
      caption: "竹影把日光切成細條，郵差的鈴鐺在綠蔭裡輕輕響。",
      camera: { offset: [4.2, 3.8, 5.6], lookAt: [0, 1.8, 0] },
    },
    {
      id: "enoden",
      name: "江之電海岸平交道與列車",
      placeTag: "鎌倉・海岸",
      pathT: 0.68,
      position: [panelCenterX(3), 0, 0.1],
      caption: "平交道落下，奶油色列車貼著海走，浪聲替它報站。",
      camera: { offset: [5.2, 3.6, 6.2], lookAt: [0, 1.0, 0] },
    },
    {
      id: "fuji",
      name: "富士山與河口湖倒影",
      placeTag: "河口湖・湖畔",
      pathT: 0.88,
      position: [panelCenterX(4) - 0.55, 0, 2.05],
      caption: "湖面把富士山摺成另一座山，紅葉在倒影邊緣慢慢燃燒。",
      camera: { offset: [6.4, 4.8, 7.2], lookAt: [0, 2.2, -1.4] },
    },
  ],
  styleCaptions: [
    { style: "popup", line: "卡紙立起秋山，貓郵差把紅線縫進每一站。" },
    { style: "blueprint", line: "藍圖先畫出路，貓走過的地方才肯長出顏色。" },
    { style: "ceramic", line: "釉藥把寺院與海岸燒進同一只淺盤。" },
    { style: "lowpoly", line: "暮光把湖面倒影拉長，郵袋在風裡輕輕晃。" },
  ],
};
