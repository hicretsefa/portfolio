import { INK, PAPER, sticker } from "./kit.ts";

const noodle = [
  "M10 13.5c5-4 23-4 28 0",
  "M38 13.5c3 2-1 4-28 6",
  "M9.5 19.5c6-4.5 23-4.5 29 0",
  "M38.5 19.5c2 5-9 6.5-14.5 6.5-9 0-13 4-13 9v3",
];
const all = noodle.join("");

export const cablesalad = sticker({
  w: 470,
  h: 176,
  shape: `<rect x="86" y="52" width="374" height="88" rx="16"/><g transform="translate(6 6) scale(3.35)"><path d="M24 26v19M15 3v11M33 3v11M21 3v12M27 3v12" fill="none" stroke-width="10.8"/><path d="${all}" fill="none" stroke-width="12"/><rect x="7" y="37.5" width="8" height="8.5" stroke-width="7"/></g>`,
  art: `<rect x="86" y="52" width="374" height="88" rx="16" fill="${PAPER}"/>
    <g transform="translate(6 6) scale(3.35)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M24 26v19" stroke="${INK}" stroke-width="5.4"/>
      <path d="M15 3v11c0 6 3 9 9 9s9-3 9-9V3M21 3v12M27 3v12" stroke="${INK}" stroke-width="3.4"/>
      <path d="${noodle[0]}${noodle[2]}${noodle[1]}${noodle[3]}" stroke="#97470d" stroke-width="6.6"/>
      <path d="${all}" stroke="#f5822e" stroke-width="4.2"/>
      <path d="M7 37.5h8v8.5H7z" fill="#e9f1ef" stroke="${INK}" stroke-width="1.8"/>
      <path d="M9.3 41.8v2.4M11 41.8v2.4M12.7 41.8v2.4" stroke="#c9971f"/>
    </g>
    <text class="wordmark" x="166" y="111" fill="${INK}">cablesalad</text>`,
});
