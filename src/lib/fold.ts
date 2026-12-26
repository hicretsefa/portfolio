// folding paper, but in math. you grab the sticker at one spot and pull that spot somewhere else.
// the paper folds on the line right in the middle between those two, and everything behind
// that line gets mirrored. thats all a peeling sticker is

export type V = { x: number; y: number };
/** the fold is every spot where n * spot = c. whatever is smaller than c is off the lid */
export type Fold = { n: V; c: number };

export const len = (v: V) => Math.hypot(v.x, v.y);
export const dot = (a: V, b: V) => a.x * b.x + a.y * b.y;

export function spin(v: V, degrees: number): V {
  const a = (degrees * Math.PI) / 180;
  const [s, c] = [Math.sin(a), Math.cos(a)];
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
}

/**
 * null when nothing moved yet. if you grab it far from the edge the paper still has to come off at the
 * edge first, so with an outline the fold starts there and catches up with your hand
 */
export function fold(grab: V, pull: V, outline: V[] = []): Fold | null {
  const l = len(pull);
  if (l < 0.5) return null;
  const n = { x: pull.x / l, y: pull.y / l };
  const c = dot(n, grab) + l / 2;
  if (!outline.length) return { n, c };
  const edge = Math.min(...outline.map((p) => dot(n, p)));
  const behind = Math.max(1, dot(n, grab) - edge);
  const t = Math.min(1, l / Math.min(110, behind));
  return { n, c: edge + (c - edge) * t };
}

/** the mirror as numbers for css matrix() */
export function mirror({ n, c }: Fold): [number, number, number, number, number, number] {
  const xy = -2 * n.x * n.y;
  return [1 - 2 * n.x * n.x, xy, xy, 1 - 2 * n.y * n.y, 2 * c * n.x, 2 * c * n.y];
}

const FAR = 4000;

/** everything on one side of the fold, as a clip-path. side 1 = still sticks, side -1 = already off */
export function side({ n, c }: Fold, which: 1 | -1): string {
  const m = { x: n.x * c, y: n.y * c };
  const t = { x: -n.y * FAR, y: n.x * FAR };
  const o = { x: n.x * FAR * which, y: n.y * FAR * which };
  const spots = [
    [m.x + t.x, m.y + t.y],
    [m.x - t.x, m.y - t.y],
    [m.x - t.x + o.x, m.y - t.y + o.y],
    [m.x + t.x + o.x, m.y + t.y + o.y],
  ];
  return `polygon(${spots.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
}

/** how much of the outline is off the lid, 0 to 1 */
export function loose(outline: V[], { n, c }: Fold): number {
  if (!outline.length) return 0;
  return outline.filter((p) => dot(p, n) < c).length / outline.length;
}
