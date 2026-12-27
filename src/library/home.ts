import { BOOKS } from "../books/registry";
import type { BookDef } from "../types";

export function mountLibrary(root: HTMLElement, onOpen: (id: string) => void): void {
  const page = document.createElement("main");
  page.className = "library";
  page.innerHTML = `
    <div class="library-grain"></div>
    <header class="library-hero">
      <p class="library-kicker">三冊可以走進的立體書 · <a href="https://whocare-lab.github.io/animation-lab/works/book-shelf/" style="color:inherit">看全部六本</a></p>
      <h1>紙上遠行</h1>
      <p class="library-lead">翻開封面，鏡頭會跟著原創旅人走完一圈。紙雕、藍圖、釉彩與暮光會輪流把同一段路重新照亮。</p>
    </header>
    <section class="library-shelf">
      ${BOOKS.map((book, index) => coverCard(book, index)).join("")}
    </section>
    <footer class="library-foot">點選封面即可啟程 · 旅程會自行播放</footer>
  `;
  root.appendChild(page);
  page.querySelectorAll<HTMLElement>("[data-open]").forEach((card) => {
    card.addEventListener("click", () => onOpen(card.dataset.open!));
  });
}

function coverCard(book: BookDef, index: number): string {
  return `
    <button class="cover-card" data-open="${book.id}" style="--tone:${book.coverTone}; --accent:${book.coverAccent}; --ink:${book.coverInk}; --delay:${index * 80}ms">
      <div class="cover-spine"></div>
      <div class="cover-art cover-art-${book.id}">
        ${coverArt(book.id)}
      </div>
      <div class="cover-copy">
        <p class="cover-region">${book.region}</p>
        <h2>${book.title}</h2>
        <p class="cover-sub">${book.subtitle}</p>
        <p class="cover-hero">${book.protagonist}</p>
        <p class="cover-blurb">${book.blurb}</p>
        <span class="cover-cta">翻開此書</span>
      </div>
    </button>
  `;
}

function coverArt(id: string): string {
  if (id === "kyoto") {
    return `
      <svg viewBox="0 0 280 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="280" height="180" fill="#8c2f2a"/>
        <circle cx="220" cy="42" r="22" fill="#e8b86d" opacity="0.9"/>
        <path d="M0 138 L58 92 L108 124 L156 78 L214 118 L280 96 L280 180 L0 180 Z" fill="#6d2a28"/>
        <path d="M168 124 L188 52 L208 124 Z" fill="#c23b2e"/>
        <rect x="184" y="78" width="8" height="46" fill="#f0e6d2"/>
        <path d="M176 86 h24 l-4 -10 h-16 z" fill="#3d3a42"/>
        <path d="M176 68 h24 l-4 -10 h-16 z" fill="#3d3a42"/>
        <path d="M28 132 h86 v-34 h-86 z" fill="#f0e6d2"/>
        <path d="M22 98 h98 l-12 -18 h-74 z" fill="#3d3a42"/>
        <rect x="58" y="112" width="18" height="20" fill="#8a4b2f"/>
        <path d="M48 156 q22 -26 44 0" fill="none" stroke="#e8b86d" stroke-width="3"/>
        <circle cx="78" cy="142" r="9" fill="#f0c27a"/>
        <path d="M70 136 l8 -12 l8 12" fill="#e8b86d"/>
        <path d="M118 150 h18 v-22 h6 v22 h6 v-28 h6 v28 h6 v-18 h6 v18" fill="none" stroke="#c23b2e" stroke-width="3"/>
      </svg>`;
  }
  if (id === "korea") {
    return `
      <svg viewBox="0 0 280 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="280" height="180" fill="#1c2d4a"/>
        <circle cx="48" cy="40" r="16" fill="#f0b45a" opacity="0.85"/>
        <path d="M0 120 L90 86 L150 112 L210 74 L280 118 L280 180 L0 180 Z" fill="#243656"/>
        <rect x="96" y="86" width="88" height="42" fill="#e8dcc4"/>
        <path d="M86 86 h108 l-14 -20 h-80 z" fill="#3a3a42"/>
        <path d="M104 66 h72 l-10 -14 h-52 z" fill="#2f3138"/>
        <rect x="128" y="100" width="22" height="28" fill="#8f2d2a"/>
        <rect x="78" y="128" width="18" height="16" fill="#9a938c"/>
        <rect x="184" y="128" width="18" height="16" fill="#9a938c"/>
        <path d="M36 154 h208" stroke="#f0b45a" stroke-width="2" opacity="0.7"/>
        <path d="M196 62 q20 -18 38 2 q-12 4 -20 16 q-8 -8 -18 -18" fill="#f4ead8"/>
        <circle cx="226" cy="88" r="7" fill="#f0b45a"/>
        <path d="M40 118 h28 v-16 h-28 z" fill="#c4452d" opacity="0.8"/>
      </svg>`;
  }
  return `
    <svg viewBox="0 0 280 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="280" height="180" fill="#16343a"/>
      <circle cx="210" cy="48" r="18" fill="#d9a06a"/>
      <ellipse cx="210" cy="48" rx="30" ry="8" fill="none" stroke="#f0d48a" stroke-width="2"/>
      <ellipse cx="70" cy="128" rx="46" ry="14" fill="#6f9a62"/>
      <path d="M70 128 l-18 28 h36 z" fill="#5a4a3c"/>
      <rect x="64" y="78" width="12" height="40" fill="#f4efe6"/>
      <circle cx="70" cy="74" r="8" fill="#f0d48a"/>
      <ellipse cx="168" cy="142" rx="16" ry="12" fill="#b56a3a"/>
      <ellipse cx="168" cy="146" rx="8" ry="7" fill="#f0d7b0"/>
      <circle cx="168" cy="128" r="9" fill="#c47a45"/>
      <ellipse cx="164" cy="128" rx="3.2" ry="2.6" fill="#3a2a22"/>
      <ellipse cx="172" cy="128" rx="3.2" ry="2.6" fill="#3a2a22"/>
      <path d="M154 124 h28 l-6 -8 h-16 z" fill="#d8b56a"/>
      <circle cx="184" cy="146" r="4.5" fill="#f0d48a"/>
      <circle cx="40" cy="50" r="2" fill="#f0d48a"/>
      <circle cx="90" cy="36" r="1.6" fill="#f0d48a"/>
      <circle cx="130" cy="58" r="1.4" fill="#f0d48a"/>
    </svg>`;
}
