import { type Fold, fold, len, loose, mirror, side, spin, type V } from "../lib/fold.ts";
import { rip, slap } from "./sound.ts";

const LETS_GO = 0.52; // when this much of it is in the air the rest comes off too
const calm = matchMedia("(prefers-reduced-motion: reduce)");

type Piece = {
  id: string;
  el: HTMLElement;
  face: SVGElement;
  shade: SVGElement;
  flap: HTMLElement;
  back: SVGElement;
  /** how crooked it is */
  tilt: number;
  /** moved away from home, in % of the lid */
  off: V;
  outline: V[] | null;
};

/** the sticker that is being peeled right now, there can only be one */
type Grip = {
  piece: Piece;
  /** the spot you grabbed, measured on the sticker */
  spot: V;
  start: V;
  hand: V;
  free: boolean;
  /** where the paper bends from. starts as the spot, goes to the edge when its off */
  at: V;
  edge: V;
  /** the spot moved this far over the sticker. thats the fold */
  pull: V;
  /** how far the sticker is behind your hand */
  stay: V;
  dropped: boolean;
  before: V;
};

const lid = document.querySelector<HTMLElement>(".lid");
const putBack = document.querySelector<HTMLButtonElement>("#putback");
const hint = document.querySelector<HTMLElement>("#hint");
const pieces = new Map<HTMLElement, Piece>();
let grip: Grip | null = null;
let top = 100;
let frame = 0;

const num = (el: HTMLElement, name: string) => Number.parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;

/** walk around the shape once and remember some spots of the edge */
function outlineOf(p: Piece): V[] {
  if (p.outline) return p.outline;
  const svg = p.face as SVGSVGElement;
  const k = p.el.offsetWidth / (svg.viewBox.baseVal.width || 1);
  const out: V[] = [];
  for (const g of p.face.querySelectorAll<SVGGeometryElement>(".rim path, .rim rect, .rim ellipse, .rim circle")) {
    const m = g.getCTM();
    const all = g.getTotalLength();
    for (let i = 0; i < 24; i++) {
      const q = g.getPointAtLength((all * i) / 24);
      const at = m ? new DOMPoint(q.x, q.y).matrixTransform(m) : { x: q.x * k, y: q.y * k };
      out.push({ x: at.x, y: at.y });
    }
  }
  p.outline = out;
  return out;
}

function bend(p: Piece, f: Fold | null) {
  p.el.classList.toggle("bent", !!f);
  if (!f) {
    p.face.style.clipPath = p.shade.style.clipPath = p.flap.style.clipPath = "";
    return;
  }
  p.face.style.clipPath = p.shade.style.clipPath = side(f, 1);
  p.flap.style.clipPath = side(f, -1);
  p.flap.style.transform = `matrix(${mirror(f)
    .map((x) => x.toFixed(5))
    .join(",")})`;
  // the paper is darkest right where it bends
  const g = p.back.querySelector("linearGradient");
  const svg = p.back as SVGSVGElement;
  const k = (svg.viewBox.baseVal.width || 1) / p.el.offsetWidth;
  const reach = Math.max(26, len({ x: p.el.offsetWidth, y: p.el.offsetHeight }) * 0.16);
  g?.setAttribute("x1", String(f.n.x * f.c * k));
  g?.setAttribute("y1", String(f.n.y * f.c * k));
  g?.setAttribute("x2", String(f.n.x * (f.c - reach) * k));
  g?.setAttribute("y2", String(f.n.y * (f.c - reach) * k));
}

function place(p: Piece, shift: V = { x: 0, y: 0 }) {
  p.el.style.setProperty("--dx", p.off.x.toFixed(3));
  p.el.style.setProperty("--dy", p.off.y.toFixed(3));
  p.el.style.translate = shift.x || shift.y ? `${shift.x.toFixed(1)}px ${shift.y.toFixed(1)}px` : "";
}

/** a small bend at this spot, always towards the middle of the sticker */
function curl(p: Piece, spot: V, much: number): V {
  const [w, h] = [p.el.offsetWidth, p.el.offsetHeight];
  let way = { x: w / 2 - spot.x, y: h / 2 - spot.y };
  if (len(way) < 8) way = { x: -1, y: -1 };
  const size = Math.min(72, Math.min(w, h) * much);
  return { x: (way.x / len(way)) * size, y: (way.y / len(way)) * size };
}

const towards = (a: V, b: V, k: number): V => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

/** the last bit of the sticker when you walk this way from the middle */
function edgeOf(p: Piece, way: V): V {
  const middle = { x: p.el.offsetWidth / 2, y: p.el.offsetHeight / 2 };
  const reach = (q: V) => (q.x - middle.x) * way.x + (q.y - middle.y) * way.y;
  return outlineOf(p).reduce((a, b) => (reach(b) > reach(a) ? b : a), middle);
}

const tiltOf = (p: Piece) => num(p.el, "--r") + p.tilt;

function step() {
  frame = 0;
  const g = grip;
  if (!g) return;
  const p = g.piece;
  const turn = tiltOf(p);
  const moved = { x: g.hand.x - g.start.x, y: g.hand.y - g.start.y };
  const want = spin(moved, -turn);
  let settled = false;

  if (g.dropped) {
    // flat again
    const k = calm.matches ? 1 : 0.34;
    g.pull = towards(g.pull, { x: 0, y: 0 }, k);
    g.stay = towards(g.stay, { x: 0, y: 0 }, k);
    if (len(g.pull) < 1.5) {
      g.pull = { x: 0, y: 0 };
      settled = true;
    }
  } else if (!g.free) {
    const f = fold(g.spot, want, outlineOf(p));
    if (f && loose(outlineOf(p), f) > LETS_GO) {
      g.free = true;
      p.el.classList.add("free");
      rip(0);
    } else {
      rip(len({ x: want.x - g.pull.x, y: want.y - g.pull.y }) / 26);
      g.pull = want;
    }
    g.stay = g.pull;
  }
  if (g.free && !g.dropped) {
    // only the bit between your fingers stays bent, and it swings a little when you move fast
    const lag = { x: g.hand.x - g.before.x, y: g.hand.y - g.before.y };
    g.before = { x: g.before.x + lag.x * 0.25, y: g.before.y + lag.y * 0.25 };
    g.at = towards(g.at, g.edge, 0.2);
    g.pull = towards(g.pull, curl(p, g.edge, 0.2 + Math.min(0.12, len(lag) / 900)), 0.2);
    // holding it by the edge means holding the bent part
    const held = len({ x: g.edge.x - g.spot.x, y: g.edge.y - g.spot.y }) < 40;
    g.stay = towards(g.stay, held ? g.pull : { x: 0, y: 0 }, 0.2);
  }

  bend(p, fold(g.at, g.pull, outlineOf(p)));
  const stay = spin(g.stay, turn);
  place(p, g.free ? { x: moved.x - stay.x, y: moved.y - stay.y } : { x: 0, y: 0 });

  if (settled) land(g, moved);
  else if (g.dropped || g.free) again();
}

const again = () => {
  if (!frame) frame = requestAnimationFrame(step);
};

function land(g: Grip, moved: V) {
  const p = g.piece;
  grip = null;
  bend(p, null);
  if (g.free && lid) {
    const box = lid.getBoundingClientRect();
    p.off = { x: p.off.x + (moved.x / box.width) * 100, y: p.off.y + (moved.y / box.height) * 100 };
    // nobody puts a sticker down at exactly the same angle
    p.tilt += (Math.random() - 0.5) * 7;
    p.el.style.setProperty("--tilt", `${p.tilt.toFixed(2)}deg`);
    save();
  }
  place(p);
  p.el.classList.remove("lifted", "free");
  slap(Math.min(1, p.el.offsetWidth / 420));
  if (!calm.matches) {
    p.el.animate([{ scale: 1.045 }, { scale: 0.985 }, { scale: 1 }], { duration: 170, easing: "ease-out" });
  }
}

// ---- your mess is still here when you come back ----

const KEY = () => (matchMedia("(max-aspect-ratio: 1/1)").matches ? "stickers-tall" : "stickers-wide");
type Saved = Record<string, [x: number, y: number, tilt: number, z: number]>;
const round = (x: number) => Math.round(x * 100) / 100;

function save() {
  if (lid?.dataset.forget) return;
  const all: Saved = {};
  for (const p of pieces.values()) {
    if (p.off.x || p.off.y) all[p.id] = [round(p.off.x), round(p.off.y), round(p.tilt), Number(p.el.style.zIndex)];
  }
  const moved = Object.keys(all).length > 0;
  if (putBack) putBack.hidden = !moved;
  if (hint) hint.hidden = moved;
  try {
    if (moved) localStorage.setItem(KEY(), JSON.stringify(all));
    else localStorage.removeItem(KEY());
  } catch {}
}

function load() {
  if (lid?.dataset.forget) return;
  let all: Saved = {};
  try {
    all = JSON.parse(localStorage.getItem(KEY()) ?? "{}");
  } catch {}
  for (const p of pieces.values()) {
    const [x, y, tilt, z] = all[p.id] ?? [];
    if (![x, y, tilt, z].every(Number.isFinite)) continue;
    p.off = { x, y };
    p.tilt = tilt;
    p.el.style.setProperty("--tilt", `${tilt}deg`);
    p.el.style.zIndex = String(z);
    top = Math.max(top, z);
    place(p);
  }
  save();
}

function grab(p: Piece, at: V) {
  const box = p.el.getBoundingClientRect();
  const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  const local = spin({ x: at.x - middle.x, y: at.y - middle.y }, -tiltOf(p));
  const spot = { x: local.x + p.el.offsetWidth / 2, y: local.y + p.el.offsetHeight / 2 };
  p.outline = null;
  p.el.style.zIndex = String(++top);
  p.el.classList.add("lifted");
  const edge = edgeOf(p, local);
  const zero = { x: 0, y: 0 };
  grip = {
    piece: p,
    spot,
    at: spot,
    edge,
    start: at,
    hand: at,
    free: false,
    pull: zero,
    stay: zero,
    dropped: false,
    before: at,
  };
}

function drop() {
  if (!grip || grip.dropped) return;
  rip(0);
  const box = lid?.getBoundingClientRect();
  if (grip.free && box) {
    // stay on the laptop please
    const el = grip.piece.el.getBoundingClientRect();
    const mid = { x: el.left + el.width / 2, y: el.top + el.height / 2 };
    const pad = { x: el.width * 0.42, y: el.height * 0.42 };
    const dx = Math.max(box.left + pad.x - mid.x, 0) + Math.min(box.right - pad.x - mid.x, 0);
    const dy = Math.max(box.top + pad.y - mid.y, 0) + Math.min(box.bottom - pad.y - mid.y, 0);
    grip.hand = { x: grip.hand.x + dx, y: grip.hand.y + dy };
  }
  grip.dropped = true;
  again();
}

// ---- a corner comes up when the mouse is over it, so you want to pull it ----

let peek: { piece: Piece; spot: V; up: boolean; much: number } | null = null;
let peekFrame = 0;

function peekStep() {
  peekFrame = 0;
  if (!peek) return;
  const { piece: p, spot, up } = peek;
  if (grip) {
    if (grip.piece !== p) bend(p, null);
    peek = null;
    return;
  }
  peek.much += ((up ? 1 : 0) - peek.much) * 0.2;
  if (!up && peek.much < 0.05) {
    bend(p, null);
    peek = null;
    return;
  }
  const v = curl(p, spot, 0.3 * peek.much);
  bend(p, fold(spot, v, outlineOf(p)));
  if (!up || peek.much < 0.98) peekFrame = requestAnimationFrame(peekStep);
}

/** lifts the corner that is closest to this point */
function peekAt(p: Piece, at: V) {
  if (grip || calm.matches) return;
  if (peek && peek.piece !== p) bend(peek.piece, null);
  const box = p.el.getBoundingClientRect();
  const way = spin({ x: at.x - box.left - box.width / 2, y: at.y - box.top - box.height / 2 }, -tiltOf(p));
  p.outline = null;
  const spot = edgeOf(p, way);
  peek = { piece: p, spot, up: true, much: peek?.piece === p ? peek.much : 0 };
  if (!peekFrame) peekFrame = requestAnimationFrame(peekStep);
}

function peekOff(p: Piece) {
  if (peek?.piece !== p) return;
  peek.up = false;
  if (!peekFrame) peekFrame = requestAnimationFrame(peekStep);
}

function listen(p: Piece) {
  p.el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && peekAt(p, { x: e.clientX, y: e.clientY }));
  p.el.addEventListener("pointerleave", () => peekOff(p));

  let down: V | null = null;
  let hold = 0;
  let dragged = false;

  const go = (at: V) => {
    dragged = true;
    grab(p, at);
  };

  p.el.addEventListener("pointerdown", (e) => {
    if (e.button || grip || (e.target as Element).closest("button")) return;
    dragged = false;
    down = { x: e.clientX, y: e.clientY };
    if (e.pointerType === "mouse") return;
    // on a phone the finger might only want to scroll. so: hold it for a moment
    clearTimeout(hold);
    const at = down;
    hold = window.setTimeout(() => {
      if (!down) return;
      navigator.vibrate?.(8);
      go(at);
      p.el.setPointerCapture(e.pointerId);
    }, 190);
  });
  p.el.addEventListener("pointermove", (e) => {
    if (!down) return;
    const at = { x: e.clientX, y: e.clientY };
    const far = Math.hypot(at.x - down.x, at.y - down.y);
    if (!dragged) {
      if (e.pointerType !== "mouse") {
        if (far > 9) clearTimeout(hold);
        return;
      }
      if (far < 5) return;
      go(down);
      p.el.setPointerCapture(e.pointerId);
    }
    if (grip?.piece === p && !grip.dropped) {
      grip.hand = at;
      again();
    }
  });
  const up = () => {
    clearTimeout(hold);
    down = null;
    if (grip?.piece === p) drop();
  };
  p.el.addEventListener("pointerup", up);
  p.el.addEventListener("pointercancel", up);
  // while peeling, the page has to hold still
  p.el.addEventListener("touchmove", (e) => dragged && down && e.preventDefault(), { passive: false });
  p.el.addEventListener("contextmenu", (e) => dragged && e.preventDefault());
  p.el.addEventListener("dragstart", (e) => e.preventDefault());
  // you moved it, you didnt mean to follow the link
  p.el.addEventListener(
    "click",
    (e) => {
      if (!dragged) return;
      e.preventDefault();
      e.stopPropagation();
      dragged = false;
    },
    true,
  );
}

for (const el of document.querySelectorAll<HTMLElement>("[data-sticker]")) {
  const get = <T extends Element>(s: string) => el.querySelector(s) as T;
  const p: Piece = {
    id: el.dataset.sticker ?? "",
    el,
    face: get(".face"),
    shade: get(".shade"),
    flap: get(".flap"),
    back: get(".back"),
    tilt: 0,
    off: { x: 0, y: 0 },
    outline: null,
  };
  pieces.set(el, p);
  listen(p);
}

load();

// once, a bit after everything got stuck: look, this one is already coming off
setTimeout(() => {
  const p = [...pieces.values()].find((x) => x.id === "hello");
  if (!p || grip || peek || scrollY > 100) return;
  const b = p.el.getBoundingClientRect();
  peekAt(p, { x: b.right, y: b.bottom });
  setTimeout(() => peekOff(p), 1500);
}, 2900);

putBack?.addEventListener("click", () => {
  let i = 0;
  for (const p of pieces.values()) {
    if (!p.off.x && !p.off.y) continue;
    const from = p.el.getBoundingClientRect();
    p.off = { x: 0, y: 0 };
    p.tilt = 0;
    p.el.style.setProperty("--tilt", "0deg");
    p.el.style.zIndex = "";
    place(p);
    const to = p.el.getBoundingClientRect();
    const wait = i++ * 70;
    if (calm.matches) continue;
    p.el.animate([{ translate: `${from.left - to.left}px ${from.top - to.top}px` }, { translate: "0 0" }], {
      duration: 320,
      delay: wait,
      easing: "cubic-bezier(.3,.8,.3,1)",
      fill: "backwards",
    });
    setTimeout(() => slap(0.4), wait + 300);
  }
  save();
});
