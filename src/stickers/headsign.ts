import { type Bitmap, text } from "../lib/font.ts";
import { INK, label, sticker } from "./kit.ts";

/** flip dots, but the kind that doesnt flip */
export function dots(b: Bitmap, x: number, y: number, size: number, on: string, off: string, pad = 1) {
  let a = "";
  let z = "";
  const r = (size * 0.42).toFixed(2);
  for (let j = -pad; j < b.h + pad; j++) {
    for (let i = -pad; i < b.w + pad; i++) {
      const lit = i >= 0 && j >= 0 && i < b.w && j < b.h && b.on[j * b.w + i];
      const d = `M${(x + (i + pad) * size).toFixed(1)} ${(y + (j + pad) * size).toFixed(1)}h0`;
      if (lit) a += d;
      else z += d;
    }
  }
  return `<g stroke-linecap="round" stroke-width="${Number(r) * 2}" fill="none"><path d="${z}" stroke="${off}"/><path d="${a}" stroke="${on}"/></g>`;
}

const word = text("HEADSIGN");
const DOT = 254 / (word.w + 2);

export const headsign = sticker({
  w: 340,
  h: 320,
  shape: `<path d="M70 14h200c34 0 52 20 54 54l6 214c0 8-6 12-14 12H24c-8 0-14-4-14-12L16 68c2-34 20-54 54-54z"/><rect x="44" y="280" width="54" height="30" rx="8"/><rect x="242" y="280" width="54" height="30" rx="8"/>`,
  art: `<rect x="44" y="270" width="54" height="40" rx="8" fill="#23262b"/><rect x="242" y="270" width="54" height="40" rx="8" fill="#23262b"/>
    <path d="M70 14h200c34 0 52 20 54 54l6 214c0 8-6 12-14 12H24c-8 0-14-4-14-12L16 68c2-34 20-54 54-54z" fill="#d2352b"/>
    <path d="M13 214h314l2 34H12z" fill="#f3efe6"/>
    <path d="M72 26h196c24 0 40 12 42 40l5 118c0 10-6 16-16 16H41c-10 0-16-6-16-16l5-118c2-28 18-40 42-40z" fill="#0b0d0c"/>
    ${dots(word, 43 + DOT / 2, 38, DOT, "#e6ef3a", "#23261f")}
    <path d="M42 98h122v88H45c-6 0-9-3-9-9z" fill="#8cc3e6"/><path d="M176 98h122l6 79c0 6-3 9-9 9H176z" fill="#8cc3e6"/>
    <path d="M60 98h40l-34 88H45c-6 0-9-3-9-9l1-16zM206 98h22l-34 88h-18v-10z" fill="#b9dcf1"/>
    <path d="M84 188l52-46M214 188l52-46" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="140" cy="164" r="9" fill="${INK}" opacity=".0"/>
    <g fill="#fff6d2" stroke="#8e1f18" stroke-width="4"><rect x="28" y="254" width="50" height="24" rx="12"/><rect x="262" y="254" width="50" height="24" rx="12"/></g>
    <rect x="120" y="222" width="100" height="42" rx="6" fill="#fffdf8" stroke="${INK}" stroke-width="3.5"/>
    ${label(170, 252, "HIJ RET", { size: 25, stretch: 75, more: 'letter-spacing="1.5"' })}`,
});
