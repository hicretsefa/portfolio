/**
 * a sticker is a shape and a drawing. the shape is only the silhouette: it gets a fat white outline for
 * the vinyl around the drawing, and its the same shape you see from behind when you peel it
 */
export type Sticker = {
  w: number;
  h: number;
  shape: string;
  /** how much white there is around the shape */
  rim: number;
  art: string;
};

export const INK = "#1a2130";
export const PAPER = "#fffdf8";

export const sticker = (s: Omit<Sticker, "rim"> & { rim?: number }): Sticker => ({ rim: 9, ...s });

export type Type = { size: number; weight?: number; stretch?: number; fill?: string; anchor?: string; more?: string };

export const label = (x: number, y: number, words: string, t: Type) =>
  `<text x="${x}" y="${y}" font-size="${t.size}" font-weight="${t.weight ?? 700}" fill="${t.fill ?? INK}" text-anchor="${
    t.anchor ?? "middle"
  }" style="font-stretch:${t.stretch ?? 100}%"${t.more ? ` ${t.more}` : ""}>${words}</text>`;
