// my own handwriting, sort of. one stroke per line, drawn with a fat marker in my head.
// every letter sits on y=100, big ones start at 10, small ones at 48

const LETTERS: Record<string, { w: number; d: string[] }> = {
  H: { w: 66, d: ["M9 12C7 40 6 70 9 101", "M56 7C53 38 54 72 58 99", "M8 60C22 55 40 52 57 53"] },
  S: { w: 58, d: ["M51 22C40 5 12 8 12 30C12 53 52 50 51 77C50 103 15 105 6 86"] },
  c: { w: 46, d: ["M42 57C33 44 12 50 9 73C7 96 30 106 45 91"] },
  e: { w: 48, d: ["M9 76C24 78 42 71 41 60C39 47 14 47 8 72C4 96 30 107 46 90"] },
  i: { w: 18, d: ["M9 50C8 66 8 84 11 99", "M9 27l2 2.5"] },
  k: { w: 46, d: ["M9 9C8 40 8 74 9 100", "M42 49C33 60 21 68 9 75", "M18 70C26 82 36 92 46 100"] },
  r: { w: 38, d: ["M8 50C9 66 9 84 9 100", "M9 72C13 55 26 46 38 53"] },
  t: { w: 40, d: ["M17 20C16 48 14 78 19 91C23 102 34 100 41 92", "M3 50C15 46 27 45 39 46"] },
};

export type Stroke = { d: string; x: number; y: number };

/** a word as strokes, in the order you would write them */
export function write(word: string, gap = 11): { w: number; strokes: Stroke[] } {
  const strokes: Stroke[] = [];
  let x = 0;
  [...word].forEach((ch, i) => {
    const l = LETTERS[ch];
    if (!l) throw new Error(`i never learned to write "${ch}"`);
    // nobody writes in a perfectly straight line
    const y = ((i * 7) % 5) - 2;
    for (const d of l.d) strokes.push({ d, x, y });
    x += l.w + gap;
  });
  return { w: x - gap, strokes };
}
