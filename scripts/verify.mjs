import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";

const ARTIFACTS = "/opt/cursor/artifacts";
mkdirSync(ARTIFACTS, { recursive: true });

const BASE = process.env.JOURNEY_URL ?? "http://127.0.0.1:4173";

const CJK_SAMPLE =
  "紙上遠行京都鎌倉秋色紀行旅貓郵差清水寺舞台與朱紅三重塔伏見稻荷千本鳥居嵐山竹林小徑江之電海岸平交道與列車富士山與河口湖倒影半島燈火首爾至釜山提燈紙喜鵲光化門宮門與石獅北村韓屋楓紅巷弄南山高塔與空中纜車釜山甘川洞海邊彩色山城廣安大橋與璀璨夜燈雲端浮島星海夢遊雲遊紙狸貓戴斗笠與星光葫蘆的摺紙狸貓浮空燈塔星砂車站書頁瀑布琉璃花田風車雲海天文台與行星環紙雕立體書星圖藍圖釉彩盤景暮光秘境京都東山伏見嵐山鎌倉海岸河口湖湖畔首爾光化門北村南山釜山甘川洞廣安雲海燈塔星砂書頁花田終站打開地圖收起五折長卷全景";

function startPreview() {
  return spawn("npm", ["run", "preview"], {
    cwd: new URL("..", import.meta.url).pathname,
    stdio: "pipe",
  });
}

async function waitForServer(url, tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server not reachable: ${url}`);
}

async function checkCjk(page) {
  return page.evaluate(async (sample) => {
    await document.fonts.ready;
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    const missing = [];
    for (const ch of sample) {
      ctx.clearRect(0, 0, 64, 64);
      ctx.fillStyle = "#000";
      ctx.font = '48px "Noto Serif TC", "Noto Sans TC", sans-serif';
      ctx.fillText(ch, 8, 50);
      const data = ctx.getImageData(0, 0, 64, 64).data;
      let ink = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 20) ink++;
      const tofu = ink < 18;
      const fontOk = document.fonts.check('48px "Noto Serif TC"', ch);
      if (tofu || !fontOk) missing.push({ ch, ink, fontOk });
    }
    const bodyText = document.body.innerText;
    const tofuInDom = /[\uFFFD\u25A1]/.test(bodyText);
    return { missing, tofuInDom, fonts: [...document.fonts].map((f) => `${f.family}:${f.status}`) };
  }, CJK_SAMPLE);
}

async function capture(page, url, path, waitMs = 1800) {
  const errors = [];
  const onConsole = (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  };
  const onPageError = (err) => errors.push(String(err));
  page.on("console", onConsole);
  page.on("pageerror", onPageError);

  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__JOURNEY__?.ready === true, null, { timeout: 15000 });
  await page.waitForTimeout(waitMs);

  const webgl = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return { needed: false, ok: true };
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    return { needed: true, ok: Boolean(gl), width: canvas.width, height: canvas.height };
  });

  const cjk = await checkCjk(page);
  await page.screenshot({ path, type: "png" });

  page.off("console", onConsole);
  page.off("pageerror", onPageError);

  return { errors, webgl, cjk, url, path };
}

async function main() {
  let preview;
  if (!process.env.JOURNEY_URL) {
    preview = startPreview();
    await waitForServer(BASE);
  }

  const browser = await chromium.launch({
    headless: true,
    args: [
      "--use-gl=angle",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--enable-unsafe-swiftshader",
      "--disable-web-security",
    ],
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });

  const shots = [
    {
      url: `${BASE}/#/book/kyoto?style=popup&lock=1&t=0.35&paused=1`,
      path: `${ARTIFACTS}/flatmap-desktop-expanding.png`,
      wait: 2400,
      viewport: { width: 1600, height: 900 },
    },
    {
      url: `${BASE}/#/book/kyoto?style=popup&lock=1&panorama=1&paused=1`,
      path: `${ARTIFACTS}/flatmap-desktop-panorama.png`,
      wait: 2400,
      viewport: { width: 1600, height: 900 },
    },
    {
      url: `${BASE}/#/book/kyoto?style=ceramic&lock=1&panorama=1&paused=1`,
      path: `${ARTIFACTS}/flatmap-desktop-altstyle.png`,
      wait: 2400,
      viewport: { width: 1600, height: 900 },
    },
    {
      url: `${BASE}/#/book/kyoto?style=popup&lock=1&t=0.35&paused=1`,
      path: `${ARTIFACTS}/flatmap-mobile-portrait.png`,
      wait: 2400,
      viewport: { width: 390, height: 844 },
    },
    {
      url: `${BASE}/#/book/korea?style=popup&lock=1&t=0.48&paused=1`,
      path: `${ARTIFACTS}/book2-flying-magpie-closeup.png`,
      wait: 2400,
      viewport: { width: 1600, height: 900 },
    },
    {
      url: `${BASE}/#/book/korea?style=popup&lock=1&panorama=1&paused=1`,
      path: `${ARTIFACTS}/book2-panorama.png`,
      wait: 2400,
      viewport: { width: 1600, height: 900 },
    },
    {
      url: `${BASE}/#/book/cloud?style=popup&lock=1&t=0.35&paused=1`,
      path: `${ARTIFACTS}/book3-tanuki-closeup.png`,
      wait: 2400,
      viewport: { width: 1600, height: 900 },
    },
    {
      url: `${BASE}/#/book/cloud?style=popup&lock=1&panorama=1&paused=1`,
      path: `${ARTIFACTS}/book3-panorama.png`,
      wait: 2400,
      viewport: { width: 1600, height: 900 },
    },
    {
      url: `${BASE}/#/book/cloud?style=popup&lock=1&t=0.35&paused=1`,
      path: `${ARTIFACTS}/trilogy-mobile-book3.png`,
      wait: 2400,
      viewport: { width: 390, height: 844 },
    },
    {
      url: `${BASE}/#/`,
      path: `${ARTIFACTS}/home-library.png`,
      wait: 1400,
      viewport: { width: 1600, height: 900 },
    },
  ];

  const results = [];
  for (const shot of shots) {
    await page.setViewportSize(shot.viewport);
    results.push(await capture(page, shot.url, shot.path, shot.wait));
  }

  await browser.close();
  if (preview) preview.kill("SIGKILL");

  const report = {
    results: results.map((r) => ({
      url: r.url,
      path: r.path,
      errors: r.errors,
      webgl: r.webgl,
      missingCjk: r.cjk.missing,
      tofuInDom: r.cjk.tofuInDom,
    })),
  };
  writeFileSync(`${ARTIFACTS}/verify-report.json`, JSON.stringify(report, null, 2));

  const failed = report.results.filter(
    (r) => r.errors.length || r.missingCjk.length || r.tofuInDom || (r.webgl.needed && !r.webgl.ok),
  );
  if (failed.length) {
    console.error(JSON.stringify(report, null, 2));
    process.exit(1);
  }
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
