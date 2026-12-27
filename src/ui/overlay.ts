import { BOOKS } from '../books';
import type { BookDef, StyleId } from '../books/types';
import { STYLE_ORDER, STYLES } from '../engine/styles';

export interface OverlayHandles {
  root: HTMLElement;
  setBook: (book: BookDef) => void;
  setProgress: (index: number, total: number, landmarkZh: string, landmarkEn: string) => void;
  setCaption: (zh: string, en: string) => void;
  setStyle: (id: StyleId, locked: boolean) => void;
  setLocation: (book: BookDef, index: number) => void;
}

export function createOverlay(
  host: HTMLElement,
  handlers: {
    onHome: () => void;
    onBook: (id: string) => void;
    onStyle: (id: StyleId | 'auto') => void;
    onReplay: () => void;
  },
): OverlayHandles {
  const root = document.createElement('div');
  root.className = 'journey-ui hidden';
  root.innerHTML = `
    <header class="journey-bar">
      <button class="ghost-btn" data-home>← 書架 Shelf</button>
      <div class="journey-brand">
        <span class="brand-zh">旅程地圖</span>
        <span class="brand-en">JOURNEY MAP</span>
      </div>
      <div class="book-switch" data-books></div>
    </header>
    <div class="status-chip">
      <div class="status-kicker">旅程地圖 JOURNEY MAP</div>
      <div class="status-loc" data-loc></div>
      <div class="status-style" data-style-name></div>
    </div>
    <div class="caption">
      <p class="caption-en" data-cap-en></p>
      <p class="caption-zh" data-cap-zh></p>
    </div>
    <div class="corner-controls">
      <div class="style-pills" data-pills></div>
      <button class="ghost-btn" data-replay>重播 Replay</button>
    </div>
    <div class="hint">點選地點・或靜靜看完這趟路 · Click a place, or simply watch</div>
  `;
  host.appendChild(root);

  const booksEl = root.querySelector('[data-books]') as HTMLElement;
  BOOKS.forEach((book) => {
    const btn = document.createElement('button');
    btn.className = 'book-chip';
    btn.dataset.book = book.id;
    btn.textContent = book.titleZh;
    btn.addEventListener('click', () => handlers.onBook(book.id));
    booksEl.appendChild(btn);
  });

  const pills = root.querySelector('[data-pills]') as HTMLElement;
  const auto = document.createElement('button');
  auto.className = 'pill active';
  auto.dataset.style = 'auto';
  auto.textContent = '自動 Auto';
  auto.addEventListener('click', () => handlers.onStyle('auto'));
  pills.appendChild(auto);
  STYLE_ORDER.forEach((id) => {
    const btn = document.createElement('button');
    btn.className = 'pill';
    btn.dataset.style = id;
    btn.textContent = STYLES[id].nameZh;
    btn.addEventListener('click', () => handlers.onStyle(id));
    pills.appendChild(btn);
  });

  root.querySelector('[data-home]')?.addEventListener('click', handlers.onHome);
  root.querySelector('[data-replay]')?.addEventListener('click', handlers.onReplay);

  return {
    root,
    setBook: (book) => {
      booksEl.querySelectorAll('.book-chip').forEach((el) => {
        el.classList.toggle('active', (el as HTMLElement).dataset.book === book.id);
      });
    },
    setProgress: (index, total, landmarkZh, landmarkEn) => {
      const loc = root.querySelector('[data-loc]');
      if (loc) loc.textContent = `${index + 1} / ${total}  ${landmarkZh} · ${landmarkEn}`;
    },
    setCaption: (zh, en) => {
      const zhEl = root.querySelector('[data-cap-zh]');
      const enEl = root.querySelector('[data-cap-en]');
      if (zhEl) zhEl.textContent = zh;
      if (enEl) enEl.textContent = en;
    },
    setStyle: (id, locked) => {
      pills.querySelectorAll('.pill').forEach((el) => {
        const key = (el as HTMLElement).dataset.style;
        el.classList.toggle('active', locked ? key === id : key === 'auto');
      });
      const name = root.querySelector('[data-style-name]');
      if (name) name.textContent = `${STYLES[id].nameZh} · ${STYLES[id].nameEn}`;
    },
    setLocation: (book, index) => {
      const lm = book.landmarks[index];
      if (!lm) return;
      const loc = root.querySelector('[data-loc]');
      if (loc) loc.textContent = `Location ${index + 1} · ${lm.nameEn}  ${lm.nameZh}`;
    },
  };
}
