import { write } from "../lib/ink.ts";
import { INK, label, PAPER, sticker } from "./kit.ts";

const RED = "#d5322a";

// the real button sits on top of this one, see Lid.astro
const SAY = `<g transform="translate(118 287)"><path d="M0-6v12h8l12 9V-15L8-6zM27-7a10 10 0 0 1 0 14M32-13a18 18 0 0 1 0 26" fill="none" stroke="${PAPER}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${label(50, 8, 'you say it <tspan font-weight="700">hij-ret</tspan>', { size: 23, weight: 500, fill: PAPER, anchor: "start" })}</g>`;

/** the classic badge. some people at the coffee place are more creative than others */
export function hello(name: string, wrong = false) {
  const { w, strokes } = write(name);
  const k = 352 / w;
  const word = strokes
    .map((s, i) => `<path d="${s.d}" transform="translate(${s.x} ${s.y})" pathLength="1" style="--n:${i}"/>`)
    .join("");
  const x = 230 - (w * k) / 2;
  return sticker({
    w: 460,
    h: 320,
    shape: `<rect x="10" y="10" width="440" height="300" rx="30"/>`,
    art: `<rect x="10" y="10" width="440" height="300" rx="30" fill="${RED}"/>
      <rect x="10" y="106" width="440" height="${wrong ? 170 : 158}" fill="${PAPER}"/>
      ${label(230, 63, "HELLO", { size: 54, weight: 700, fill: PAPER, more: 'letter-spacing="6"' })}
      ${label(230, 92, "my name is", { size: 23, weight: 600, fill: PAPER })}
      <g class="pen" transform="translate(${x} ${132 - (k - 1) * 40}) rotate(-2.5) scale(${k.toFixed(3)})" fill="none" stroke="${INK}" stroke-width="12.5" stroke-linecap="round" stroke-linejoin="round">${word}${
        wrong ? `<path class="nope" d="M-14 82C60 60 150 74 ${w + 16} 44" stroke="${RED}" stroke-width="9"/>` : ""
      }</g>${wrong ? "" : SAY}`,
  });
}
