import type { BookDef, StyleId } from "../types";
import { STYLE_META, STYLE_ORDER } from "../types";
import { BOOKS } from "../books/registry";

export interface OverlayHandlers {
  onHome: () => void;
  onStyle: (style: StyleId) => void;
  onLock: (locked: boolean) => void;
  onLandmark: (id: string) => void;
  onReplay: () => void;
  onBook: (id: string) => void;
  onPause: () => void;
  onPanorama?: () => void;
}

export function mountOverlay(root: HTMLElement, book: BookDef, handlers: OverlayHandlers): HTMLElement {
  const overlay = document.createElement("div");
  overlay.className = "journey-overlay";
  overlay.innerHTML = `
    <header class="journey-top">
      <button class="ghost-btn" data-action="home">紙上遠行</button>
      <div class="journey-titleblock">
        <p class="eyebrow">${book.region}</p>
        <h1>${book.title}</h1>
        <p class="protagonist">${book.protagonist} · ${book.protagonistRole}</p>
      </div>
      <div class="book-switch">
        ${BOOKS.map(
          (item) =>
            `<button class="chip ${item.id === book.id ? "is-on" : ""}" data-book="${item.id}">${item.titleShort}</button>`,
        ).join("")}
      </div>
    </header>
    <button class="ghost-btn ctrl-toggle" data-action="panel" aria-expanded="false" aria-controls="journey-controls">風格與地標</button>
    ${book.layout === "accordion" ? `<button class="ghost-btn panorama-btn" data-action="panorama">打開地圖</button>` : ""}
    <aside class="journey-controls" id="journey-controls">
      <p class="ctrl-label">風格</p>
      <div class="style-row">
        ${STYLE_ORDER.map(
          (id) => `<button class="style-btn" data-style="${id}" title="${STYLE_META[id].hint}">${STYLE_META[id].name}</button>`,
        ).join("")}
      </div>
      <button class="ghost-btn" data-action="lock">鎖定風格</button>
      <p class="ctrl-label">地標</p>
      <div class="lm-row">
        ${book.landmarks.map((lm, i) => `<button class="lm-btn" data-landmark="${lm.id}">${i + 1}</button>`).join("")}
      </div>
      <div class="ctrl-actions">
        <button class="ghost-btn" data-action="pause">暫停</button>
        <button class="ghost-btn" data-action="replay">重播</button>
        ${book.layout === "accordion" ? `<button class="ghost-btn" data-action="panorama">打開地圖</button>` : ""}
      </div>
    </aside>
    <footer class="journey-caption">
      <p class="caption-kicker" data-role="kicker"></p>
      <h2 data-role="caption-title"></h2>
      <p data-role="caption-line"></p>
    </footer>
  `;
  root.appendChild(overlay);

  overlay.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const action = target.closest("[data-action]") as HTMLElement | null;
    const styleBtn = target.closest("[data-style]") as HTMLElement | null;
    const lmBtn = target.closest("[data-landmark]") as HTMLElement | null;
    const bookBtn = target.closest("[data-book]") as HTMLElement | null;
    if (action?.dataset.action === "home") handlers.onHome();
    if (action?.dataset.action === "panel") {
      const open = overlay.classList.toggle("show-panel");
      action.setAttribute("aria-expanded", String(open));
      action.textContent = open ? "收起" : "風格與地標";
    }
    if (action?.dataset.action === "replay") handlers.onReplay();
    if (action?.dataset.action === "pause") handlers.onPause();
    if (action?.dataset.action === "panorama") handlers.onPanorama?.();
    if (action?.dataset.action === "lock") {
      const locked = action.classList.toggle("is-on");
      action.textContent = locked ? "風格已鎖定" : "鎖定風格";
      handlers.onLock(locked);
    }
    if (styleBtn?.dataset.style) handlers.onStyle(styleBtn.dataset.style as StyleId);
    if (lmBtn?.dataset.landmark) handlers.onLandmark(lmBtn.dataset.landmark);
    if (bookBtn?.dataset.book) handlers.onBook(bookBtn.dataset.book);
  });

  return overlay;
}

export function updateOverlay(
  overlay: HTMLElement,
  state: { style: StyleId; locked: boolean; paused: boolean; title: string; line: string; kicker: string; panorama?: boolean },
): void {
  overlay.querySelectorAll<HTMLElement>("[data-style]").forEach((btn) => {
    btn.classList.toggle("is-on", btn.dataset.style === state.style);
  });
  const lock = overlay.querySelector<HTMLElement>("[data-action='lock']");
  if (lock) {
    lock.classList.toggle("is-on", state.locked);
    lock.textContent = state.locked ? "風格已鎖定" : "鎖定風格";
  }
  const pause = overlay.querySelector<HTMLElement>("[data-action='pause']");
  if (pause) pause.textContent = state.paused ? "繼續" : "暫停";
  overlay.querySelectorAll<HTMLElement>("[data-action='panorama']").forEach((btn) => {
    btn.classList.toggle("is-on", Boolean(state.panorama));
    btn.textContent = state.panorama ? "收起地圖" : "打開地圖";
  });
  const title = overlay.querySelector("[data-role='caption-title']");
  const line = overlay.querySelector("[data-role='caption-line']");
  const kicker = overlay.querySelector("[data-role='kicker']");
  if (title) title.textContent = state.title;
  if (line) line.textContent = state.line;
  if (kicker) kicker.textContent = state.kicker;
}
