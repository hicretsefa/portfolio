import { describe, expect, test } from "vitest";
import { dot, fold, len, loose, mirror, side, spin, type V } from "../src/lib/fold.ts";

const box: V[] = [
  { x: 0, y: 0 },
  { x: 100, y: 0 },
  { x: 100, y: 60 },
  { x: 0, y: 60 },
];
const through = ([a, b, c, d, e, f]: number[], p: V): V => ({ x: a * p.x + c * p.y + e, y: b * p.x + d * p.y + f });

describe("folding a sticker", () => {
  test("nothing happens before you pull", () => {
    expect(fold({ x: 100, y: 60 }, { x: 0, y: 0 })).toBeNull();
    expect(fold({ x: 100, y: 60 }, { x: 0.3, y: 0.1 })).toBeNull();
  });

  test("the corner you hold ends up in your hand", () => {
    for (const pull of [
      { x: -40, y: -20 },
      { x: -3, y: 9 },
      { x: -120, y: 4 },
    ]) {
      const grab = { x: 100, y: 60 };
      const f = fold(grab, pull);
      if (!f) throw new Error("no fold");
      const at = through(mirror(f), grab);
      expect(at.x).toBeCloseTo(grab.x + pull.x, 6);
      expect(at.y).toBeCloseTo(grab.y + pull.y, 6);
    }
  });

  test("the paper doesn't move on the fold itself", () => {
    const f = fold({ x: 100, y: 60 }, { x: -50, y: -30 });
    if (!f) throw new Error("no fold");
    const on = { x: f.n.x * f.c - f.n.y * 17, y: f.n.y * f.c + f.n.x * 17 };
    const at = through(mirror(f), on);
    expect(at.x).toBeCloseTo(on.x, 6);
    expect(at.y).toBeCloseTo(on.y, 6);
  });

  test("the further you pull the more comes off, and at some point all of it", () => {
    const grab = { x: 100, y: 60 };
    const parts = [10, 40, 90, 160, 260].map((d) => {
      const f = fold(grab, { x: -d, y: -d * 0.6 });
      return f ? loose(box, f) : 0;
    });
    expect(parts).toEqual([...parts].sort((a, b) => a - b));
    expect(parts[0]).toBeLessThan(0.3);
    expect(parts.at(-1)).toBe(1);
  });

  test("grab it in the middle and it still starts at the edge", () => {
    const middle = { x: 50, y: 30 };
    const f = fold(middle, { x: -1, y: 0 }, box);
    if (!f) throw new Error("no fold");
    // the right edge, seen in the direction you pull
    expect(f.c).toBeLessThan(-98);
    // without the outline half of it would be in the air at once
    expect(fold(middle, { x: -1, y: 0 })?.c).toBeCloseTo(-49.5, 6);
    // and later your hand and the fold agree again
    const far = { x: -80, y: 0 };
    expect(fold(middle, far, box)).toEqual(fold(middle, far));
  });

  test("both halves together are the whole sticker", () => {
    const f = fold({ x: 100, y: 60 }, { x: -50, y: -10 });
    if (!f) throw new Error("no fold");
    const inside = (poly: string, p: V) => {
      const q = [...poly.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map((m) => ({ x: +m[1], y: +m[2] }));
      let hit = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if (q[i].y > p.y !== q[j].y > p.y && p.x < ((q[j].x - q[i].x) * (p.y - q[i].y)) / (q[j].y - q[i].y) + q[i].x)
          hit = !hit;
      }
      return hit;
    };
    for (let x = 1; x < 100; x += 7)
      for (let y = 1; y < 60; y += 7) expect(inside(side(f, 1), { x, y })).not.toBe(inside(side(f, -1), { x, y }));
  });

  test("turning and turning back", () => {
    const v = { x: 12, y: -7 };
    const w = spin(spin(v, 33), -33);
    expect(w.x).toBeCloseTo(12, 9);
    expect(w.y).toBeCloseTo(-7, 9);
    expect(len(spin(v, 33))).toBeCloseTo(len(v), 9);
    expect(dot(v, spin(v, 90))).toBeCloseTo(0, 9);
  });
});
