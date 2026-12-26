// the cablesalad sticker needs 7 letters of a big font. so it gets 7 letters:  node scripts/fonts.ts
import { readFileSync, writeFileSync } from "node:fs";
// @ts-expect-error it has no types
import subset from "subset-font";

const from =
  process.argv[2] ?? "../cablesalad/node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2";
const out = await subset(readFileSync(from), "cablesalad", {
  targetFormat: "woff2",
  variationAxes: { wght: 850, wdth: 118 },
});
writeFileSync("src/fonts/wordmark.woff2", out);
console.log("wordmark.woff2", out.length, "bytes");
