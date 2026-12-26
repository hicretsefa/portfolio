import { INK, label, PAPER, sticker } from "./kit.ts";

const round = (n: number) => Math.round(n * 10) / 10;

/** points around a circle, in and out. few points = sun, many points = bottle cap */
const star = (n: number, cx: number, cy: number, far: number, near: number) =>
  `M${Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI) / n;
    const r = i % 2 ? near : far;
    return `${round(cx + Math.sin(a) * r)} ${round(cy - Math.cos(a) * r)}`;
  }).join("L")}Z`;

/** like the ones you got when you turned 4 */
export const birthday = sticker({
  w: 210,
  h: 210,
  shape: `<circle cx="105" cy="105" r="94"/>`,
  art: `<circle cx="105" cy="105" r="94" fill="#2f7be0"/>
    <path d="${star(28, 105, 105, 90, 80)}" fill="#ffcb37"/>
    <circle cx="105" cy="105" r="72" fill="${PAPER}"/>
    ${label(105, 74, "I am", { size: 24, stretch: 90 })}
    ${label(105, 131, "3½", { size: 68, weight: 700, fill: "#d5322a" })}
    ${label(105, 154, "semesters old", { size: 17.5, stretch: 80 })}`,
});

const bird = `M52 172C44 128 90 96 136 100C150 82 158 64 160 48C164 25 182 14 201 18C220 22 229 38 225 54C222 66 219 74 217 86C215 130 196 172 150 187C110 199 62 196 52 172Z`;
const tail = `M12 182L62 146L84 176L26 204Z`;

/** RFC 1149 is a real standard, look it up */
export const pigeon = sticker({
  w: 270,
  h: 268,
  shape: `<path d="${bird}"/><path d="${tail}"/><path d="M222 42L250 52L222 62z"/><rect x="52" y="66" width="74" height="52" rx="3" transform="rotate(-13 89 92)"/><path d="M118 180h50v44h-50z"/><rect x="48" y="216" width="170" height="38" rx="6"/>`,
  art: `<path d="M129 184l-3 34M156 182l3 36" stroke="#d4566a" stroke-width="7" stroke-linecap="round"/>
    <path d="${tail}" fill="#6d7f96"/><path d="M20 187l50-31M28 201l54-25" stroke="#3a4556" stroke-width="7"/>
    <path d="${bird}" fill="#a9b8cb"/>
    <path d="M159 54C158 78 146 96 128 100C150 132 200 130 216 98C217 80 221 70 224 58C204 74 178 72 159 54Z" fill="#3f9c7f"/>
    <path d="M136 100C156 124 200 124 217 88C217 108 212 126 204 142C176 142 150 128 136 100Z" fill="#8c5aa8"/>
    <path d="M62 162C74 124 124 112 164 134C152 172 110 188 62 162Z" fill="#8294ab"/>
    <path d="M94 174L114 122M116 176L138 124" stroke="#3a4556" stroke-width="9"/>
    <path d="M222 44l27 8-27 9z" fill="#3b3f46"/><ellipse cx="223" cy="46" rx="6" ry="5" fill="${PAPER}"/>
    <circle cx="200" cy="42" r="8" fill="#f0642c"/><circle cx="200" cy="42" r="3.8" fill="${INK}"/>
    <path d="M84 116C104 134 140 142 160 122" fill="none" stroke="#7a4a1e" stroke-width="4"/>
    <g transform="rotate(-13 89 92)"><rect x="52" y="66" width="74" height="52" rx="3" fill="#ffe9a8" stroke="${INK}" stroke-width="3.2"/><path d="M53 68l36 27 36-27" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/></g>
    <rect x="48" y="216" width="170" height="38" rx="6" fill="${INK}"/>
    ${label(133, 243, "RFC 1149 READY", { size: 19, stretch: 80, fill: "#ffcb37" })}`,
});

const glass =
  "M50 34C50 66 69 78 66 98C64 113 54 122 55 138C56 150 62 156 69 158H103C110 156 116 150 117 138C118 122 108 113 106 98C103 78 122 66 122 34Z";

export const tea = sticker({
  w: 172,
  h: 206,
  shape: `<path d="${glass}"/><ellipse cx="86" cy="34" rx="36" ry="7"/><ellipse cx="86" cy="164" rx="74" ry="26"/>`,
  art: `<ellipse cx="86" cy="166" rx="74" ry="25" fill="#c9d3d8"/><ellipse cx="86" cy="162" rx="74" ry="25" fill="${PAPER}"/>
    <ellipse cx="86" cy="162" rx="64" ry="20" fill="none" stroke="#d5322a" stroke-width="7" stroke-dasharray="9 7"/>
    <ellipse cx="86" cy="160" rx="42" ry="12" fill="#dfe6e8"/>
    <path d="${glass}" fill="#e4eff1"/>
    <path d="M52 52C56 72 69 80 66 98C64 113 55 122 57 137C58 147 63 152 70 153H102C109 152 114 147 115 137C117 122 108 113 106 98C103 80 116 72 120 52C100 58 72 58 52 52Z" fill="#b5381a"/>
    <path d="M61 62C64 76 77 84 74 101C72 114 63 124 66 140" fill="none" stroke="#e9783f" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="86" cy="52" rx="34" ry="5.5" fill="#cf4a24"/>
    <path d="M112 44C110 66 98 76 99 92" fill="none" stroke="${PAPER}" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="86" cy="34" rx="36" ry="7" fill="#f3f9fa" stroke="#b9c8cd" stroke-width="2.4"/>
    <g stroke="#b9c8cd" stroke-width="1.6" stroke-linejoin="round"><path d="M122 150l12-5 13 5-1 14-12 6-12-6z" fill="${PAPER}"/><path d="M122 150l12 6 13-6M134 156v14" fill="none"/></g>`,
});

export const bumper = sticker({
  w: 424,
  h: 118,
  shape: `<rect x="10" y="10" width="404" height="98" rx="12"/>`,
  art: `<rect x="10" y="10" width="404" height="98" rx="12" fill="#f3e6c4"/><rect x="10" y="84" width="404" height="8" fill="#1c7a5a"/><rect x="10" y="95" width="404" height="4" fill="#1c7a5a"/>
    ${label(30, 38, "MY OTHER BUG IS", { size: 22, anchor: "start", stretch: 88, more: 'letter-spacing=".8"' })}
    ${label(29, 79, "ALSO DNS", { size: 47, anchor: "start", stretch: 96, fill: "#d5322a" })}
    <g transform="translate(352 51) rotate(24) scale(.86)"><path d="M-20-24l-10-12M20-24l10-12M-24-8h-16M24-8h16M-24 6h-16M24 6h16M-20 18l-12 9M20 18l12 9" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><circle cy="-22" r="13" fill="${INK}"/><ellipse rx="25" ry="28" fill="#d5322a"/><path d="M0-28V28" stroke="${INK}" stroke-width="4"/><g fill="${INK}"><circle cx="-12" cy="-9" r="5.4"/><circle cx="12" cy="-9" r="5.4"/><circle cx="-11" cy="10" r="5"/><circle cx="11" cy="10" r="5"/></g></g>`,
});

export const seal = sticker({
  w: 200,
  h: 200,
  shape: `<path d="${star(26, 100, 100, 90, 78)}"/>`,
  rim: 5,
  art: `<path d="${star(26, 100, 100, 90, 78)}" fill="#dfa93a"/><path d="${star(26, 100, 100, 79, 69)}" fill="#f6d67c"/>
    <circle cx="100" cy="100" r="66" fill="#f3cd6a" stroke="#a8771c" stroke-width="3"/><circle cx="100" cy="100" r="59" fill="none" stroke="#a8771c" stroke-width="1.6" stroke-dasharray="2 4"/>
    ${label(100, 81, "certified", { size: 17, weight: 600, fill: "#6b480c" })}
    ${label(100, 106, "WORKS ON", { size: 23, stretch: 78, fill: "#4a3108" })}
    ${label(100, 128, "THIS MACHINE", { size: 17, stretch: 76, fill: "#4a3108" })}`,
});

/** barcode of a word. not a real format, but every letter really decides its own lines */
export function bars(words: string, x: number, y: number, w: number, h: number) {
  const bits = [...words].flatMap((c) => {
    const n = c.charCodeAt(0);
    return [1 + (n & 3), 1 + ((n >> 2) & 1), 1 + ((n >> 3) & 3), 1 + ((n >> 1) & 1)];
  });
  const k = w / bits.reduce((a, b) => a + b, 0);
  let at = x;
  let d = "";
  bits.forEach((b, i) => {
    if (i % 2 === 0) d += `M${at.toFixed(1)} ${y}h${(b * k).toFixed(1)}v${h}h${(-b * k).toFixed(1)}z`;
    at += b * k;
  });
  return `<path d="${d}" fill="${INK}"/>`;
}

export const tag = (mail: string) =>
  sticker({
    w: 356,
    h: 150,
    rim: 0,
    shape: `<rect x="4" y="4" width="348" height="142" rx="12"/>`,
    art: `<rect x="4" y="4" width="348" height="142" rx="12" fill="#cfd6da"/><path d="M4 16A12 12 0 0 1 16 4H210L120 146H16A12 12 0 0 1 4 134Z" fill="#e6ebed"/>
      <rect x="11" y="11" width="334" height="128" rx="7" fill="none" stroke="${INK}" stroke-width="2.2"/>
      ${label(24, 37, "PROPERTY OF", { size: 15.5, anchor: "start", weight: 600, stretch: 85, more: 'letter-spacing="1"' })}
      ${label(23, 65, "HICRET SEFA", { size: 30, anchor: "start", stretch: 90 })}
      ${bars("hicret", 218, 25, 112, 40)}
      <path d="M11 78H345" stroke="${INK}" stroke-width="2.2"/>
      ${label(24, 101, "If found, or if you're hiring:", { size: 17, anchor: "start", weight: 600 })}
      ${label(24, 126, mail, { size: 21.5, anchor: "start", stretch: 84 })}`,
  });

export const port = sticker({
  w: 104,
  h: 104,
  rim: 6,
  shape: `<rect x="8" y="8" width="88" height="88" rx="9"/>`,
  art: `<rect x="8" y="8" width="88" height="88" rx="9" fill="#b9c2c6"/><rect x="14" y="14" width="76" height="76" rx="5" fill="#20282c"/>
    <path d="M21 24H83V62H70V71H61V80H43V71H34V62H21Z" fill="#07090a"/>
    <path d="M29 25v15M35.5 25v15M42 25v15M48.5 25v15M55 25v15M61.5 25v15M68 25v15M74.5 25v15" stroke="#d9ad3c" stroke-width="3"/>
    <rect x="18" y="82" width="13" height="5" rx="1.5" fill="#38e07b"/><rect x="73" y="82" width="13" height="5" rx="1.5" fill="#4b565b"/>`,
});

export const fruit = sticker({
  w: 124,
  h: 100,
  rim: 5,
  shape: `<ellipse cx="62" cy="50" rx="54" ry="42"/>`,
  art: `<ellipse cx="62" cy="50" rx="54" ry="42" fill="#1c7a5a"/><ellipse cx="62" cy="50" rx="46" ry="34" fill="#ffcb37"/>
    ${label(62, 40, "ORGANIC", { size: 13, stretch: 88, more: 'letter-spacing="1"' })}
    ${label(62, 63, "#8080", { size: 26, stretch: 90 })}
    ${label(62, 76, "localhost", { size: 12.5, weight: 600 })}`,
});

/** both marks belong to github and linkedin, they are only here because they link there */
export const github = sticker({
  w: 132,
  h: 132,
  shape: `<circle cx="66" cy="66" r="55"/>`,
  art: `<circle cx="66" cy="66" r="55" fill="${INK}"/><path transform="translate(26 25) scale(5)" fill="${PAPER}" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>`,
});

export const linkedin = sticker({
  w: 116,
  h: 116,
  shape: `<rect x="10" y="10" width="96" height="96" rx="14"/>`,
  art: `<rect x="10" y="10" width="96" height="96" rx="14" fill="#0a66c2"/><path transform="translate(8 8) scale(4.17)" fill="${PAPER}" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z"/>`,
});
