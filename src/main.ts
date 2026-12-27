import './style.css';
import { getBook } from './books';
import type { StyleId } from './books/types';
import { JourneyEngine } from './engine/journey';
import { renderHome } from './ui/home';
import { createOverlay } from './ui/overlay';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) throw new Error('Missing #app');
const app: HTMLDivElement = root;

const canvas = document.createElement('canvas');
canvas.className = 'stage';
const labels = document.createElement('div');
labels.className = 'label-host';
app.append(canvas, labels);

let home: HTMLElement | null = null;
let engine: JourneyEngine | null = null;
let currentBookId: string | null = null;
let currentBook = getBook('kyoto-kamakura');

const overlay = createOverlay(app, {
  onHome: () => {
    location.hash = '#/';
  },
  onBook: (id) => {
    location.hash = `#/book/${id}`;
  },
  onStyle: (id) => {
    engine?.setLockedStyle(id === 'auto' ? null : id);
  },
  onReplay: () => engine?.replay(),
});

function showHome(): void {
  currentBookId = null;
  engine?.stop();
  canvas.classList.remove('active');
  labels.classList.remove('active');
  overlay.root.classList.add('hidden');
  if (!home) {
    home = renderHome(app, (id) => {
      location.hash = `#/book/${id}`;
    });
  }
  home.classList.remove('hidden');
}

function showBook(id: string): void {
  const book = getBook(id);
  if (!book) {
    location.hash = '#/';
    return;
  }
  home?.classList.add('hidden');
  canvas.classList.add('active');
  labels.classList.add('active');
  overlay.root.classList.remove('hidden');
  currentBook = book;
  overlay.setBook(book);
  if (!engine) {
    engine = new JourneyEngine(canvas, labels, {
      onCaption: (zh, en) => overlay.setCaption(zh, en),
      onProgress: (index, total, zh, en) => {
        overlay.setProgress(index, total, zh, en);
        if (currentBook) overlay.setLocation(currentBook, index);
      },
      onStyle: (style: StyleId, locked: boolean) => overlay.setStyle(style, locked),
    });
  }
  if (currentBookId !== id) {
    engine.loadBook(book);
    currentBookId = id;
  }
  engine.start();
}

function route(): void {
  const hash = location.hash.replace(/^#/, '') || '/';
  const match = hash.match(/^\/book\/([a-z0-9-]+)/);
  if (match) showBook(match[1]);
  else showHome();
}

window.addEventListener('hashchange', route);
route();
