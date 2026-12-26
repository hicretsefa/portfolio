import { describe, expect, test } from "vitest";
import { write } from "../src/lib/ink.ts";
import { LID } from "../src/lid.ts";
import { ME } from "../src/me.ts";

describe("the lid", () => {
  test("every sticker has its own name", () => {
    expect(new Set(LID.map((s) => s.id)).size).toBe(LID.length);
  });

  test("nothing is stuck next to the laptop", () => {
    for (const { id, wide, tall } of LID) {
      for (const s of [wide, tall]) {
        if (!s) continue;
        expect(s.x - s.w / 2, id).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w / 2, id).toBeLessThanOrEqual(100);
        expect(s.y, id).toBeGreaterThan(5);
        expect(s.y, id).toBeLessThan(95);
      }
    }
  });

  test("links go somewhere real", () => {
    for (const { link } of LID) {
      if (!link) continue;
      expect(link.to).toMatch(/^(#[a-z]+|https:\/\/|mailto:)/);
      expect(link.says.length).toBeGreaterThan(5);
    }
  });

  test("the shape of a sticker doesn't bring its own colors, the back of the paper needs them", () => {
    for (const { id, art } of LID) expect(art.shape, id).not.toMatch(/(fill|stroke)="(?!none)/);
  });

  test("no phone number anywhere", () => {
    const all = JSON.stringify([LID, ME]).replace(/<path[^>]*>/g, "");
    expect(all).not.toMatch(/(\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}/);
  });
});

describe("handwriting", () => {
  test("writes my name in the order a hand would", () => {
    const { strokes, w } = write("Hicret");
    expect(strokes).toHaveLength(3 + 2 + 1 + 2 + 1 + 2);
    expect(strokes.map((s) => s.x)).toEqual(strokes.map((s) => s.x).sort((a, b) => a - b));
    expect(w).toBeGreaterThan(200);
  });

  test("says so when it can't write something", () => {
    expect(() => write("Hq")).toThrow(/never learned/);
  });
});
