// the cable from cablesalad, without the network behind it

export type P = { x: number; y: number };
/** out = which way the cable leaves the socket, 1 is down */
export type End = P & { out: number };
export type Curve = [P, P, P, P];

/** k = how big everything is drawn right now */
export function hang(a: End, b: End, sway: P, k = 1): Curve {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const reach = 26 * k + Math.min(d, 900) * 0.3;
  const back = (e: End, o: End) => Math.max(0, (e.y - o.y) * e.out) * 0.35;
  const bend = (e: End, o: End): P => ({ x: e.x + sway.x, y: e.y + e.out * (reach + back(e, o)) + 8 * k + sway.y });
  return [a, bend(a, b), bend(b, a), b];
}

export function pointAt([a, b, c, d]: Curve, t: number): P {
  const u = 1 - t;
  const f = (k: "x" | "y") => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
  return { x: f("x"), y: f("y") };
}

const n = (x: number) => Math.round(x * 10) / 10;
export const pathOf = ([a, b, c, d]: Curve) =>
  `M${n(a.x)} ${n(a.y)}C${n(b.x)} ${n(b.y)} ${n(c.x)} ${n(c.y)} ${n(d.x)} ${n(d.y)}`;

/** a point that moves at the same speed everywhere, the bend doesnt make it faster */
export function along(c: Curve, t: number, steps = 24): P {
  const pts = Array.from({ length: steps + 1 }, (_, i) => pointAt(c, i / steps));
  const far = [0];
  for (let i = 1; i <= steps; i++) far.push(far[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const want = Math.min(1, Math.max(0, t)) * far[steps];
  let i = 1;
  while (i < steps && far[i] < want) i++;
  const part = (want - far[i - 1]) / (far[i] - far[i - 1] || 1);
  return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * part, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * part };
}
