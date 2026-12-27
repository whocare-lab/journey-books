import { BOOKS } from '../books';
import type { BookDef } from '../books/types';

function motif(book: BookDef): string {
  if (book.coverMotif === 'japan') {
    return `
      <svg viewBox="0 0 220 280" class="cover-art" aria-hidden="true">
        <rect width="220" height="280" fill="${book.coverTone}"/>
        <circle cx="168" cy="52" r="22" fill="${book.coverAccent}" opacity="0.85"/>
        <path d="M0 190 C50 160 90 210 140 170 C170 148 200 176 220 160 L220 280 L0 280 Z" fill="#5d7a4a"/>
        <rect x="96" y="78" width="18" height="92" fill="#f3ead7"/>
        <polygon points="105,48 128,86 82,86" fill="#c23b22"/>
        <rect x="78" y="118" width="54" height="10" fill="#3a332c"/>
        <rect x="84" y="132" width="42" height="10" fill="#3a332c"/>
        <path d="M28 214 C70 198 120 230 190 206" stroke="#c4332a" stroke-width="3" stroke-dasharray="6 5" fill="none"/>
      </svg>`;
  }
  if (book.coverMotif === 'korea') {
    return `
      <svg viewBox="0 0 220 280" class="cover-art" aria-hidden="true">
        <rect width="220" height="280" fill="${book.coverTone}"/>
        <circle cx="46" cy="48" r="16" fill="${book.coverAccent}"/>
        <path d="M30 150 Q110 108 190 150 L190 168 Q110 132 30 168 Z" fill="#2b3330"/>
        <rect x="48" y="168" width="124" height="52" fill="#cfc3a8"/>
        <rect x="96" y="182" width="28" height="38" fill="#b23a2e"/>
        <path d="M24 230 C80 210 140 246 200 220" stroke="#e8c36a" stroke-width="3" stroke-dasharray="5 5" fill="none"/>
      </svg>`;
  }
  return `
    <svg viewBox="0 0 220 280" class="cover-art" aria-hidden="true">
      <rect width="220" height="280" fill="${book.coverTone}"/>
      <circle cx="160" cy="58" r="20" fill="#f0d7a2"/>
      <ellipse cx="110" cy="168" rx="70" ry="22" fill="#d9d0ea" opacity="0.7"/>
      <rect x="98" y="92" width="24" height="70" fill="#f2efe6"/>
      <polygon points="110,70 132,96 88,96" fill="#c23b22"/>
      <circle cx="110" cy="108" r="7" fill="#ffe08a"/>
      <path d="M30 214 C80 190 140 236 196 208" stroke="#9fe0d4" stroke-width="3" stroke-dasharray="6 5" fill="none"/>
    </svg>`;
}

export function renderHome(host: HTMLElement, onOpen: (id: string) => void): HTMLElement {
  const page = document.createElement('section');
  page.className = 'home';
  page.innerHTML = `
    <div class="home-glow"></div>
    <header class="home-hero">
      <p class="eyebrow">A shelf of walking maps · 可以走進的地圖</p>
      <h1>旅程書架 <span>JOURNEY BOOKS</span></h1>
      <p class="lede">三本以程式繪製的立體旅程書。打開之後，兩位旅人會自己上路；紙雕、藍圖、陶瓷與暮色會輪流顯影。</p>
    </header>
    <div class="shelf" data-shelf></div>
    <footer class="home-foot">點選封面打開書冊 · Open a cover to begin the walk</footer>
  `;
  const shelf = page.querySelector('[data-shelf]') as HTMLElement;
  BOOKS.forEach((book, i) => {
    const card = document.createElement('button');
    card.className = 'book-card';
    card.style.setProperty('--tone', book.coverTone);
    card.style.setProperty('--accent', book.coverAccent);
    card.innerHTML = `
      <div class="book-3d">
        <div class="book-spine"></div>
        <div class="book-cover">
          ${motif(book)}
          <div class="cover-label">
            <small>${book.regionZh} · ${book.regionEn}</small>
            <strong>${book.titleZh}</strong>
            <em>${book.titleEn}</em>
          </div>
        </div>
      </div>
      <div class="book-meta">
        <span>0${i + 1}</span>
        <p>${book.subtitleZh}</p>
      </div>
    `;
    card.addEventListener('click', () => onOpen(book.id));
    shelf.appendChild(card);
  });
  host.appendChild(page);
  return page;
}
