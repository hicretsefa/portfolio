import { ME } from "./me.ts";
import { cablesalad } from "./stickers/cablesalad.ts";
import { headsign } from "./stickers/headsign.ts";
import { hello } from "./stickers/hello.ts";
import type { Sticker } from "./stickers/kit.ts";
import { birthday, bumper, fruit, github, linkedin, pigeon, port, seal, tag, tea } from "./stickers/small.ts";

/** middle of the sticker in % of the lid, width in lid units (see .lid), and how crooked it is */
type Spot = { x: number; y: number; w: number; r: number };
export type Placed = {
  id: string;
  art: Sticker;
  wide: Spot;
  tall: Spot | null;
  link?: { to: string; says: string };
};

/** the css gets both, a wide window uses the first 4 and a tall one the other 4 */
export const spots = (wide: Spot, tall: Spot | null) => {
  const t = tall ?? wide;
  return {
    "--x": wide.x,
    "--y": wide.y,
    "--w": wide.w,
    "--r": wide.r,
    "--tx": t.x,
    "--ty": t.y,
    "--tw": t.w,
    "--tr": t.r,
  };
};

/** the order is the order i "stuck" them, later ones are on top */
export const LID: Placed[] = [
  {
    id: "port",
    art: port,
    wide: { x: 95.4, y: 55, w: 6.2, r: 0 },
    tall: null,
  },
  {
    id: "pigeon",
    art: pigeon,
    wide: { x: 89, y: 24, w: 17, r: 5 },
    tall: { x: 82, y: 70.5, w: 31, r: 6 },
  },
  {
    id: "seal",
    art: seal,
    wide: { x: 46.8, y: 47, w: 11.5, r: -12 },
    tall: null,
  },
  {
    id: "bumper",
    art: bumper,
    wide: { x: 66, y: 88, w: 25, r: 2.5 },
    tall: null,
  },
  {
    id: "secret",
    art: hello("Secret", true),
    wide: { x: 20.6, y: 33.2, w: 32, r: -1 },
    tall: { x: 45, y: 20.5, w: 78, r: 1 },
  },
  {
    id: "hikret",
    art: hello("Hikret", true),
    wide: { x: 19.4, y: 33.8, w: 32, r: -9 },
    tall: { x: 45, y: 20.5, w: 78, r: -8 },
  },
  {
    id: "hello",
    art: hello("Hicret"),
    wide: { x: 20, y: 32.5, w: 33, r: -5 },
    tall: { x: 45, y: 20, w: 80, r: -4 },
  },
  {
    id: "birthday",
    art: birthday,
    wide: { x: 42.4, y: 17, w: 13, r: 10 },
    tall: { x: 87, y: 8.5, w: 26, r: 12 },
  },
  {
    id: "headsign",
    art: headsign,
    wide: { x: 61, y: 29, w: 22.5, r: 4 },
    tall: { x: 72, y: 50.5, w: 46, r: 5 },
    link: { to: "#headsign", says: "Headsign, a bus sign for Sheridan. The plate says HIJ RET" },
  },
  {
    id: "tea",
    art: tea,
    wide: { x: 76, y: 33, w: 11, r: -8 },
    tall: { x: 15, y: 47, w: 26, r: -10 },
  },
  {
    id: "cablesalad",
    art: cablesalad,
    wide: { x: 80.8, y: 62.5, w: 31, r: -7 },
    tall: { x: 38, y: 66, w: 64, r: -7 },
    link: { to: "#cablesalad", says: "Cablesalad, a network lab in a browser tab" },
  },
  {
    id: "github",
    art: github,
    wide: { x: 57.6, y: 60, w: 8.4, r: -10 },
    tall: null,
    link: { to: ME.github, says: "My GitHub" },
  },
  {
    id: "linkedin",
    art: linkedin,
    wide: { x: 62.6, y: 70, w: 7, r: 7 },
    tall: null,
    link: { to: ME.linkedin, says: "My LinkedIn" },
  },
  {
    id: "tag",
    art: tag(ME.mail),
    wide: { x: 88.4, y: 89, w: 20.5, r: -1.5 },
    tall: null,
    link: { to: `mailto:${ME.mail}`, says: `Property of Hicret Sefa. If found, or if you're hiring: ${ME.mail}` },
  },
  {
    id: "fruit",
    art: fruit,
    wide: { x: 36.4, y: 55.5, w: 7, r: -14 },
    tall: null,
  },
];
