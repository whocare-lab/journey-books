import "./style.css";
import { getBook } from "./books/registry";
import { mountLibrary } from "./library/home";
import {
  createJourney,
  currentCaption,
  disposeJourney,
  jumpToLandmark,
  lockJourneyStyle,
  resizeJourney,
  setJourneyPanorama,
  setJourneyStyle,
  updateJourney,
  type JourneyRuntime,
} from "./engine/scene";
import { mountOverlay, updateOverlay } from "./ui/overlay";
import type { StyleId } from "./types";
import { STYLE_META, STYLE_ORDER } from "./types";

const app = document.querySelector<HTMLDivElement>("#app")!;

interface RouteState {
  bookId?: string;
  style?: StyleId;
  lock: boolean;
  landmark?: string;
  paused: boolean;
  t?: number;
  panorama: boolean;
}

let runtime: JourneyRuntime | null = null;
let raf = 0;
let overlay: HTMLElement | null = null;

function parseRoute(): RouteState {
  const hash = location.hash.replace(/^#\/?/, "");
  const [path, query = ""] = hash.split("?");
  const params = new URLSearchParams(query || location.search);
  const parts = path.split("/").filter(Boolean);
  const styleParam = params.get("style");
  const style = STYLE_ORDER.includes(styleParam as StyleId) ? (styleParam as StyleId) : undefined;
  return {
    bookId: parts[0] === "book" ? parts[1] : undefined,
    style,
    lock: params.get("lock") === "1" || Boolean(style),
    landmark: params.get("landmark") ?? undefined,
    paused: params.get("paused") === "1",
    t: params.get("t") ? Number(params.get("t")) : undefined,
    panorama: params.get("panorama") === "1",
  };
}

function setRoute(bookId?: string, extra?: Record<string, string>): void {
  if (!bookId) {
    location.hash = "#/";
    return;
  }
  const params = new URLSearchParams(extra);
  const q = params.toString();
  location.hash = `#/book/${bookId}${q ? `?${q}` : ""}`;
}

async function waitForFonts(): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load('16px "Noto Serif TC"'),
      document.fonts.load('16px "Noto Sans TC"'),
      document.fonts.load('700 16px "Noto Serif TC"'),
    ]);
    await document.fonts.ready;
  } catch {
    // fallback fonts still render CJK via system faces
  }
}

function clearApp(): void {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  if (runtime) {
    disposeJourney(runtime);
    runtime = null;
  }
  overlay = null;
  app.innerHTML = "";
}

function showLibrary(): void {
  clearApp();
  document.title = "紙上遠行";
  mountLibrary(app, (id) => setRoute(id));
  exposeDebug({ page: "library" });
}

function showBook(route: RouteState): void {
  const book = getBook(route.bookId);
  if (!book) {
    showLibrary();
    return;
  }
  clearApp();
  document.title = `${book.title} · 紙上遠行`;

  const stage = document.createElement("div");
  stage.className = "journey-stage";
  app.appendChild(stage);

  const startStyle = route.style ?? "popup";
  try {
    runtime = createJourney({
      book,
      container: stage,
      startStyle,
      lockedStyle: route.lock ? startStyle : null,
      startT: route.panorama ? Math.max(route.t ?? 0, 0.94) : route.t,
      paused: route.paused,
      panorama: route.panorama,
    });
  } catch (error) {
    console.error(error);
    app.innerHTML = `<main class="library"><h1>${book.title}</h1><p>這個瀏覽器目前無法顯示立體畫面。請改用 Safari 或 Chrome，或更新瀏覽器後再試。</p><p><a href="#/">回到書架</a></p></main>`;
    app.querySelectorAll("a").forEach((a) => (a.style.color = "inherit"));
    return;
  }
  runtime.styleLocked = route.lock;
  if (route.landmark) jumpToLandmark(runtime, route.landmark);

  overlay = mountOverlay(app, book, {
    onHome: () => setRoute(),
    onStyle: (style) => {
      if (!runtime) return;
      setJourneyStyle(runtime, style, runtime.styleLocked);
    },
    onLock: (locked) => {
      if (runtime) lockJourneyStyle(runtime, locked);
    },
    onLandmark: (id) => {
      if (runtime) jumpToLandmark(runtime, id);
    },
    onReplay: () => {
      if (!runtime) return;
      runtime.progress = 0;
      runtime.paused = false;
      runtime.panorama = false;
    },
    onBook: (id) => setRoute(id),
    onPause: () => {
      if (runtime) runtime.paused = !runtime.paused;
    },
    onPanorama: () => {
      if (!runtime) return;
      setJourneyPanorama(runtime, !runtime.panorama);
    },
  });

  const onResize = () => {
    if (!runtime) return;
    resizeJourney(runtime, stage.clientWidth, stage.clientHeight);
  };
  window.addEventListener("resize", onResize);

  const tick = () => {
    if (!runtime || !overlay) return;
    const dt = Math.min(runtime.clock.getDelta(), 0.05);
    updateJourney(runtime, dt);
    const cap = currentCaption(runtime);
    const style = runtime.morph < 1 ? runtime.nextStyle : runtime.style;
    updateOverlay(overlay, {
      style,
      locked: runtime.styleLocked,
      paused: runtime.paused,
      title: cap.title,
      line: cap.line,
      kicker: `${STYLE_META[style].name} · ${book.protagonist}`,
      panorama: runtime.panorama,
    });
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  exposeDebug({ page: "book", book: book.id });
}

function exposeDebug(extra: Record<string, unknown>): void {
  (window as unknown as { __JOURNEY__: unknown }).__JOURNEY__ = {
    ...extra,
    ready: true,
    getRuntime: () => runtime,
    setStyle: (style: StyleId, lock = true) => runtime && setJourneyStyle(runtime, style, lock),
    jump: (id: string) => runtime && jumpToLandmark(runtime, id),
    setPanorama: (on: boolean) => runtime && setJourneyPanorama(runtime, on),
  };
}

async function boot(): Promise<void> {
  await waitForFonts();
  const route = parseRoute();
  if (route.bookId) showBook(route);
  else showLibrary();
}

window.addEventListener("hashchange", () => {
  const route = parseRoute();
  if (route.bookId) showBook(route);
  else showLibrary();
});

void boot();
