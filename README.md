# 紙上遠行

三冊原創立體旅程書，以 Three.js 繪製。每本書都有自己的旅人、五座地標，以及四種會輪替的視覺風格：紙雕立體書、星圖藍圖、釉彩盤景、暮光秘境。

## 書目

- 《京都・鎌倉秋色紀行》— 旅貓郵差（五折平鋪長卷試玩）
- 《半島燈火・首爾至釜山》— 提燈紙喜鵲
- 《雲端浮島・星海夢遊》— 星光摺紙小船

新書可加在 `src/books/`，並於 `src/books/registry.ts` 註冊。京都冊以 `layout: "accordion"` 啟用五折平鋪長卷，地圖沿桌面往右展開；其餘書冊維持左右對開。

## 本機執行

```bash
npm install
npm run dev
```

建置：

```bash
npm run build
npm run preview
```

開啟後會先看到書庫。點封面進入旅程，畫面會自行播放；右上可鎖定風格、跳到地標、重播或換書。

## 上線

試玩版網址：<https://whocare-lab.github.io/journey-books/>（由 `gh-pages` 分支提供）

```bash
npm run build          # 產生 dist/
# 把 dist/ 的內容推送到 gh-pages 分支
```

字型只保留專案用到的字（每個檔案不到 100 KB）。修改文案後要重做：
`python scripts/subset-fonts.py <Noto Sans TC 與 Noto Serif TC 的 .ttf 資料夾>`
