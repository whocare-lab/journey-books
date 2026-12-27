import type { BookDef } from './types';
import { cloudIsles } from './cloud-isles';
import { kyotoKamakura } from './kyoto-kamakura';
import { seoulBusan } from './seoul-busan';

/**
 * 書籍登錄表。新增第四本、第五本時：
 * 1. 在 `src/books/` 新增一份自包含的書冊模組（設定 + 地標引用）
 * 2. 在此陣列 import 並加入即可，首頁與 3D 旅程會自動出現新書。
 */
export const BOOKS: BookDef[] = [kyotoKamakura, seoulBusan, cloudIsles];

export function getBook(id: string): BookDef | undefined {
  return BOOKS.find((book) => book.id === id);
}

export type { BookDef, LandmarkDef, StyleId } from './types';
