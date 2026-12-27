export type StyleId = "popup" | "blueprint" | "ceramic" | "lowpoly";

export type BookId = "kyoto" | "korea" | "cloud";

export type BookLayout = "spread" | "accordion";

export interface LandmarkDef {
  id: string;
  name: string;
  placeTag: string;
  pathT: number;
  position: [number, number, number];
  caption: string;
  camera: {
    offset: [number, number, number];
    lookAt: [number, number, number];
  };
}

export interface StyleCaption {
  style: StyleId;
  line: string;
}

export interface BookDef {
  id: BookId;
  title: string;
  titleShort: string;
  subtitle: string;
  region: string;
  protagonist: string;
  protagonistRole: string;
  coverTone: string;
  coverAccent: string;
  coverInk: string;
  blurb: string;
  landmarks: LandmarkDef[];
  styleCaptions: StyleCaption[];
  pathPoints: [number, number, number][];
  /** 預設為左右對開；accordion 為五折長卷，方便之後套到其他書。 */
  layout?: BookLayout;
  pathClosed?: boolean;
}

export const STYLE_ORDER: StyleId[] = ["popup", "blueprint", "ceramic", "lowpoly"];

export const STYLE_META: Record<
  StyleId,
  { name: string; hint: string }
> = {
  popup: { name: "紙雕立體書", hint: "打開的精裝書與層疊卡紙" },
  blueprint: { name: "星圖藍圖", hint: "普魯士藍圖紙，走過之處上色" },
  ceramic: { name: "釉彩盤景", hint: "石瓷餐盤上的手繪微縮" },
  lowpoly: { name: "暮光秘境", hint: "低多邊形黃昏山谷" },
};
