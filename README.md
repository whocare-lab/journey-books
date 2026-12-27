# 旅程書架 · JOURNEY BOOKS

三本以程式繪製的 3D 立體旅程地圖書。打開書冊後，兩位旅人會沿著路線自動前行；畫面會在四種風格之間輪流顯影：

1. **紙雕立體書** — 打開的紙本書、立體地標、縫在紙上的紅線
2. **藍圖顯影** — 深藍線框地圖，走到哪裡就填上顏色
3. **陶瓷餐盤** — 釉面小模型放在淺盤上，背景有柔焦燈光
4. **低多邊形暮色** — 黃昏河谷、長影與提燈

書冊內容：

- 《京都・鎌倉紙雕紀行》Kyoto & Kamakura
- 《首爾・釜山星光地圖》Seoul & Busan
- 《雲端浮島・想像秘境》Cloud Isles & Dreamscapes

所有地標、地形、旅人與材質都由 Three.js 程式即時生成，沒有外部模型或圖檔依賴。

## 本機執行

```bash
npm install
npm run dev
```

建置靜態網站：

```bash
npm run build
npm run preview
```

`vite.config.ts` 使用 `base: './'`，因此可直接部署到 GitHub Pages：

`https://whocare-lab.github.io/journey-books/`

推送到 `main` 後，`.github/workflows/deploy.yml` 會自動建置並部署 `dist/`。

## 如何新增第四本、第五本書

書籍採模組化登錄，新增書冊不必改引擎。

1. 在 `src/landmarks/` 為新地標撰寫 `buildXxx(): THREE.Group`（可重用 `helpers.ts` 的幾何工具）。
2. 在 `src/books/` 新增一份自包含模組，例如 `src/books/taipei-hualien.ts`：

```ts
import type { BookDef } from './types';
import { buildExample } from '../landmarks/example';

export const taipeiHualien: BookDef = {
  id: 'taipei-hualien',
  titleZh: '台北・花蓮山海帖',
  titleEn: 'Taipei & Hualien',
  subtitleZh: '……',
  subtitleEn: '...',
  regionZh: '台灣',
  regionEn: 'Taiwan',
  coverTone: '#2f5d50',
  coverAccent: '#f0d7a2',
  coverMotif: 'japan', // 或 'korea' | 'fantasy'，只影響封面插畫
  palette: { /* 紙色、地形、水色、天空 */ },
  landmarks: [
    {
      id: 'example',
      nameZh: '地標名',
      nameEn: 'Landmark',
      poemZh: '一句詩',
      poemEn: 'A short line',
      position: [-8, 0, 3],
      build: buildExample,
    },
    // 建議 5 個地標，position 沿蜿蜒路線排列
  ],
};
```

3. 打開 `src/books/index.ts`，import 新模組並加入 `BOOKS` 陣列：

```ts
import { taipeiHualien } from './taipei-hualien';

export const BOOKS: BookDef[] = [kyotoKamakura, seoulBusan, cloudIsles, taipeiHualien];
```

首頁書架、書冊切換列與 3D 旅程會自動出現新書。`id` 會成為網址 `#/book/<id>`。

## 操作

- 首頁點選封面即可打開書冊，旅程會自動播放。
- 左上可返回書架，或直接切換另一本書。
- 右下角可鎖定四種風格、切回自動輪播，或重播路線。
- 點選地標招牌可跳到該站。

## 技術

- Vite + TypeScript + Three.js
- 無 CDN 圖片／模型
- GitHub Actions：`actions/configure-pages`、`actions/upload-pages-artifact`、`actions/deploy-pages`
