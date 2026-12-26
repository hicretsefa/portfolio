import { type Bitmap, big, blank, blit, measure, text, wrap } from "./font.ts";

export const ROWS = 18;

/** your words on the sign. one short word gets the big letters */
export function say(words: string, cols: number): Bitmap[] {
  const s = words.replace(/\s+/g, " ").trim().toUpperCase();
  const room = cols - 4;
  if (s && big(s).w <= room) {
    const b = blank(cols, ROWS);
    const t = big(s);
    blit(b, t, Math.floor((cols - t.w) / 2), 2);
    return [b];
  }
  const lines = wrap(s, room, 8);
  const pages: Bitmap[] = [];
  for (let i = 0; i < Math.max(1, lines.length); i += 2) {
    const two = lines.slice(i, i + 2);
    const b = blank(cols, ROWS);
    two.forEach((l, k) => {
      blit(b, text(l), Math.floor((cols - measure(l)) / 2), two.length === 1 ? 6 : 1 + k * 9);
    });
    pages.push(b);
  }
  return pages;
}

const short = (s: string) =>
  s
    .replace(/ (Terminal|Station|Town Centre|Carpool)$/, "")
    .replace(/ (near|at) .*$/, "")
    .toUpperCase();

export type Bus = { route: string; to: string; mins: number };

/** 502 | downtown | 4 min. on narrow signs the minutes get their own page */
export function bus({ route, to, mins }: Bus, cols: number): Bitmap[] {
  const num = big(route);
  const m = mins > 0 ? big(String(mins)) : big("DUE");
  const unit = mins > 0 ? text("MIN") : null;
  const right = blank(m.w + (unit ? unit.w + 3 : 0), ROWS);
  blit(right, m, 0, 2);
  if (unit) blit(right, unit, m.w + 3, 9);

  const x = num.w + 8;
  const page = (room: number, words: boolean, side: boolean) => {
    const b = blank(cols, ROWS);
    blit(b, num, 2, 2);
    if (words) {
      const lines = wrap(short(to), room, 2);
      lines.forEach((l, i) => {
        blit(b, text(l), x, lines.length === 1 ? 6 : 1 + i * 9);
      });
    }
    if (side) blit(b, right, cols - right.w - 2, 0);
    return b;
  };
  const room = cols - x - right.w - 7;
  return room >= 58 ? [page(room, true, true)] : [page(cols - x - 2, true, false), page(0, false, true)];
}
