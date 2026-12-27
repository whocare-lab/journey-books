import type { BookDef, BookId } from "../types";
import { cloudBook } from "./cloud";
import { koreaBook } from "./korea";
import { kyotoBook } from "./kyoto";

export const BOOKS: BookDef[] = [kyotoBook, koreaBook, cloudBook];

export const BOOK_MAP: Record<BookId, BookDef> = {
  kyoto: kyotoBook,
  korea: koreaBook,
  cloud: cloudBook,
};

export function getBook(id: string | null | undefined): BookDef | undefined {
  if (!id) return undefined;
  return BOOKS.find((book) => book.id === id);
}

export function isBookId(id: string): id is BookId {
  return id === "kyoto" || id === "korea" || id === "cloud";
}
