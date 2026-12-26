// 7 dots tall, drawn by hand on graph paper energy. rows are separated by spaces.
// only caps because real bus signs dont do lowercase either

const G: Record<string, string> = {
  A: ".###. #...# #...# ##### #...# #...# #...#",
  B: "####. #...# #...# ####. #...# #...# ####.",
  C: ".###. #...# #.... #.... #.... #...# .###.",
  D: "####. #...# #...# #...# #...# #...# ####.",
  E: "##### #.... #.... ####. #.... #.... #####",
  F: "##### #.... #.... ####. #.... #.... #....",
  G: ".###. #...# #.... #.### #...# #...# .###.",
  H: "#...# #...# #...# ##### #...# #...# #...#",
  I: "### .#. .#. .#. .#. .#. ###",
  J: "..### ...#. ...#. ...#. ...#. #..#. .##..",
  K: "#...# #..#. #.#.. ##... #.#.. #..#. #...#",
  L: "#.... #.... #.... #.... #.... #.... #####",
  M: "#...# ##.## #.#.# #.#.# #...# #...# #...#",
  N: "#...# ##..# ##..# #.#.# #..## #..## #...#",
  O: ".###. #...# #...# #...# #...# #...# .###.",
  P: "####. #...# #...# ####. #.... #.... #....",
  Q: ".###. #...# #...# #...# #.#.# #..#. .##.#",
  R: "####. #...# #...# ####. #.#.. #..#. #...#",
  S: ".###. #...# #.... .###. ....# #...# .###.",
  T: "##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..",
  U: "#...# #...# #...# #...# #...# #...# .###.",
  V: "#...# #...# #...# #...# .#.#. .#.#. ..#..",
  W: "#...# #...# #...# #.#.# #.#.# ##.## #...#",
  X: "#...# #...# .#.#. ..#.. .#.#. #...# #...#",
  Y: "#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..",
  Z: "##### ....# ...#. ..#.. .#... #.... #####",
  "0": ".###. #...# #...# #...# #...# #...# .###.",
  "1": ".#. ##. .#. .#. .#. .#. ###",
  "2": ".###. #...# ....# ...#. ..#.. .#... #####",
  "3": ".###. #...# ....# ..##. ....# #...# .###.",
  "4": "...#. ..##. .#.#. #..#. ##### ...#. ...#.",
  "5": "##### #.... ####. ....# ....# #...# .###.",
  "6": "..##. .#... #.... ####. #...# #...# .###.",
  "7": "##### ....# ...#. ..#.. ..#.. .#... .#...",
  "8": ".###. #...# #...# .###. #...# #...# .###.",
  "9": ".###. #...# #...# .#### ....# ...#. .##..",
  Ü: "#...# ..... #...# #...# #...# #...# .###.",
  Ö: "#...# ..... .###. #...# #...# #...# .###.",
  É: "...#. ..#.. ##### #.... ####. #.... #####",
  Ä: "#...# ..... .###. #...# ##### #...# #...#",
  Ç: ".###. #...# #.... #...# .###. ..#.. .##..",
  Ş: ".#### #.... .###. ....# ####. ..#.. .##..",
  Ğ: ".###. ..... .#### #.... #..## #...# .###.",
  İ: ".#. ... ### .#. .#. .#. ###",
  " ": "... ... ... ... ... ... ...",
  ".": ". . . . . . #",
  ",": ".. .. .. .. .. .# #.",
  ":": ". . # . # . .",
  "-": "... ... ... ### ... ... ...",
  "'": "# # . . . . .",
  "/": "...# ...# ..#. ..#. .#.. .#.. #...",
  "&": ".##.. #..#. #.#.. .#... #.#.# #..#. .##.#",
  "+": "..... ..#.. ..#.. ##### ..#.. ..#.. .....",
  "!": "# # # # # . #",
  "?": ".###. #...# ....# ...#. ..#.. ..... ..#..",
  "(": ".# #. #. #. #. #. .#",
  ")": "#. .# .# .# .# .# #.",
  ">": "#... .#.. ..#. ...# ..#. .#.. #...",
  "°": "### #.# ### ... ... ... ...",
  "<": "...# ..#. .#.. #... .#.. ..#. ...#",
  "=": "... ... ### ... ### ... ...",
  "*": "..... #.#.# .###. ##### .###. #.#.# .....",
  "#": ".#.#. .#.#. ##### .#.#. ##### .#.#. .#.#.",
  $: "..#.. .#### #.#.. .###. ..#.# ####. ..#..",
  "%": "##..# ##..# ...#. ..#.. .#... #..## #..##",
  "@": ".###. #...# #.### #.#.# #.### #.... .###.",
  '"': "#.# #.# ... ... ... ... ...",
  "♥": ".#.#. ##### ##### ##### .###. ..#.. .....",
};

export type Bitmap = { w: number; h: number; on: Uint8Array };

const cache = new Map<string, Bitmap>();

function glyph(ch: string): Bitmap {
  const key = ch.toLocaleUpperCase("en");
  let g = cache.get(key);
  if (!g) {
    // é ñ â and friends that i didnt draw just lose the hat
    const rows = (G[key] ?? G[key.normalize("NFD")[0]] ?? G["?"]).split(" ");
    const w = rows[0].length;
    g = { w, h: 7, on: new Uint8Array(w * 7) };
    rows.forEach((r, y) => {
      for (let x = 0; x < w; x++) if (r[x] === "#") (g as Bitmap).on[y * w + x] = 1;
    });
    cache.set(key, g);
  }
  return g;
}

export function measure(text: string): number {
  let w = 0;
  for (const ch of text) w += glyph(ch).w + 1;
  return Math.max(0, w - 1);
}

export function blank(w: number, h: number): Bitmap {
  return { w, h, on: new Uint8Array(w * h) };
}

export function blit(to: Bitmap, from: Bitmap, x: number, y: number) {
  for (let j = 0; j < from.h; j++) {
    for (let i = 0; i < from.w; i++) {
      const tx = x + i;
      const ty = y + j;
      if (from.on[j * from.w + i] && tx >= 0 && ty >= 0 && tx < to.w && ty < to.h) to.on[ty * to.w + tx] = 1;
    }
  }
}

export function text(s: string): Bitmap {
  const out = blank(Math.max(1, measure(s)), 7);
  let x = 0;
  for (const ch of s) {
    const g = glyph(ch);
    blit(out, g, x, 0);
    x += g.w + 1;
  }
  return out;
}

/**
 * EPX / scale2x, the old arcade emulator trick. doubles the size but rounds the corners,
 * so i only had to draw one font and still get a chunky one for route numbers
 */
export function double(b: Bitmap): Bitmap {
  const out = blank(b.w * 2, b.h * 2);
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= b.w || y >= b.h ? 0 : b.on[y * b.w + x]);
  for (let y = 0; y < b.h; y++) {
    for (let x = 0; x < b.w; x++) {
      const p = at(x, y);
      const up = at(x, y - 1);
      const right = at(x + 1, y);
      const left = at(x - 1, y);
      const down = at(x, y + 1);
      const i = y * 2 * out.w + x * 2;
      out.on[i] = left === up && left !== down && up !== right ? up : p;
      out.on[i + 1] = up === right && up !== left && right !== down ? right : p;
      out.on[i + out.w] = down === left && down !== right && left !== up ? left : p;
      out.on[i + out.w + 1] = right === down && right !== up && down !== left ? down : p;
    }
  }
  return out;
}

export const big = (s: string) => double(text(s));

/** break into lines that fit. words that are too long on their own get cut, thats life */
export function wrap(s: string, width: number, lines: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const word of s.split(" ")) {
    const next = cur ? `${cur} ${word}` : word;
    if (measure(next) <= width) cur = next;
    else {
      if (cur) out.push(cur);
      cur = word;
      while (measure(cur) > width) cur = cur.slice(0, -1);
    }
  }
  if (cur) out.push(cur);
  return out.slice(0, lines);
}
