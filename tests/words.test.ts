import { describe, expect, test } from "vitest";
import type { Bitmap } from "../src/lib/font.ts";
import { along, hang, pathOf } from "../src/lib/hang.ts";
import { bus, ROWS, say } from "../src/lib/words.ts";

const lit = (b: Bitmap) => b.on.reduce((n, v) => n + v, 0);

describe("the sign", () => {
  test("a short word gets the big letters, a long one gets more pages", () => {
    const [big, ...none] = say("hi", 148);
    expect(none).toHaveLength(0);
    expect(big.w).toBe(148);
    expect(big.h).toBe(ROWS);
    expect(say("this is a lot of text and it really needs more than one page", 84).length).toBeGreaterThan(1);
  });

  test("weird input doesn't break it", () => {
    for (const s of ["", "   ", "ğüşöçİı", "🚌🚌", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]) {
      for (const cols of [84, 112, 148]) for (const p of say(s, cols)) expect(p.w).toBe(cols);
    }
  });

  test("a wide sign shows the bus in one go, a narrow one takes turns", () => {
    const b = { route: "502", to: "Downtown Brampton Terminal", mins: 4 };
    expect(bus(b, 148)).toHaveLength(1);
    expect(bus(b, 84)).toHaveLength(2);
    for (const p of [...bus(b, 148), ...bus(b, 84)]) expect(lit(p)).toBeGreaterThan(60);
  });

  test("no bus ever leaves in minus one minutes", () => {
    const at = (mins: number) => bus({ route: "4", to: "Bramalea", mins }, 148)[0];
    expect(at(-1)).toEqual(at(0));
    expect(at(1)).not.toEqual(at(0));
  });
});

describe("the cable", () => {
  const a = { x: 10, y: 200, out: -1 };
  const b = { x: 300, y: 80, out: 1 };

  test("goes from one plug to the other", () => {
    const c = hang(a, b, { x: 0, y: 0 });
    expect(along(c, 0)).toEqual({ x: 10, y: 200 });
    expect(along(c, 1).x).toBeCloseTo(300, 6);
    expect(along(c, 1).y).toBeCloseTo(80, 6);
    expect(pathOf(c)).toMatch(/^M10 200C/);
  });

  test("mail travels at the same speed the whole way", () => {
    const c = hang(a, b, { x: 0, y: 0 });
    const steps = Array.from({ length: 11 }, (_, i) => along(c, i / 10));
    const gaps = steps.slice(1).map((p, i) => Math.hypot(p.x - steps[i].x, p.y - steps[i].y));
    expect(Math.max(...gaps) / Math.min(...gaps)).toBeLessThan(1.25);
  });
});
