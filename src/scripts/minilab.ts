import { along, type Curve, type End, hang, type P, pathOf } from "../lib/hang.ts";
import { click } from "./sound.ts";

// one ticket out of cablesalad, small enough for this page. the big one has a real network in it,
// this one only knows how it ends

const NS = "http://www.w3.org/2000/svg";
const PLUG = 30; // socket to the end of the rubber boot, in switch pixels
const HOP = 620; // ms per cable
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const COLOR = {
  blue: { skin: "#2f7be0", rim: "#174c96", shine: "#8dbcf7" },
  orange: { skin: "#f5822e", rim: "#97470d", shine: "#ffc08d" },
};
type Mail = { say: string; paper: string; back?: boolean };
const FIRST: Mail[] = [
  { say: "who has?", paper: "#ffd84a" },
  { say: "that's me", paper: "#ffd84a", back: true },
  { say: "get /", paper: "#6db3ff" },
  { say: "200", paper: "#6db3ff", back: true },
];
const LATER: Mail[] = [
  { say: "get /", paper: "#6db3ff" },
  { say: "200", paper: "#6db3ff", back: true },
];

const mat = document.querySelector<HTMLElement>("#mini");
const plug = document.querySelector<HTMLButtonElement>("#plug");
if (mat && plug) run(mat, plug);

function run(mat: HTMLElement, plug: HTMLButtonElement) {
  const wires = mat.querySelector(".wires") as SVGSVGElement;
  const mails = mat.querySelector(".mails") as HTMLElement;
  const tip = mat.querySelector("#minitip") as HTMLElement;
  const state = mat.querySelector("#ministate") as HTMLElement;
  const kit = (name: string) => mat.querySelector(`[data-kit=${name}]`) as HTMLElement;
  const [till, box, orders] = [kit("till"), kit("switch"), kit("orders")];
  const socket = (el: HTMLElement, n: number) => el.querySelector(`[data-port="${n}"]`) as SVGGElement;
  const led = (el: HTMLElement, n: number, on: string) =>
    el.querySelector(`[data-led="${n}"]`)?.setAttribute("data-l", on);

  const cable = (color: keyof typeof COLOR) => {
    const c = COLOR[color];
    const g = document.createElementNS(NS, "g");
    const boot = `<rect x="-9.5" y="-8" width="19" height="17" rx="1.5" fill="#dfe9ea" opacity=".9"/><path d="M-6-7v7M-3.6-7v7M-1.2-7v7M1.2-7v7M3.6-7v7M6-7v7" stroke="#d9ad3c"/><path d="M-9.5 8h19l-2.6 16a5 5 0 0 1-5 4.6H-1.9a5 5 0 0 1-5-4.6z" fill="${c.skin}" stroke="${c.rim}" stroke-width="1.4"/><path d="M-6.6 13.5H6.6M-6 18H6M-5.3 22.5H5.3" stroke="${c.rim}" stroke-width="1.5" opacity=".7"/>`;
    g.innerHTML = `<path class="w0"/><path class="w1" stroke="${c.rim}"/><path class="w2" stroke="${c.skin}"/><path class="w3" stroke="${c.shine}"/><g>${boot}</g><g>${boot}</g>`;
    wires.append(g);
    return {
      lines: [...g.querySelectorAll<SVGPathElement>(":scope > path")],
      ends: [...g.querySelectorAll<SVGGElement>(":scope > g")],
    };
  };
  const back = cable("blue");
  const loose = cable("orange");

  let k = 1;
  let hand: P | null = null; // where the loose plug is when you hold it
  let rest: P = { x: 0, y: 0 }; // where it lies on the mat
  let done = false;
  let near = false;
  const sway: P = { x: 0, y: 0 };
  const speed: P = { x: 0, y: 0 };
  let last: P | null = null;
  let frame = 0;
  let before = 0;

  /** middle of a socket, measured on the mat */
  const spot = (el: HTMLElement, n: number): P => {
    const [m, r] = [mat.getBoundingClientRect(), socket(el, n).getBoundingClientRect()];
    return { x: r.left + r.width / 2 - m.left, y: r.top + r.height / 2 - m.top };
  };
  const behind = (p: P, out: number): End => ({ x: p.x, y: p.y + PLUG * k * out, out });

  function measure() {
    k = box.getBoundingClientRect().width / 344;
    mat.style.setProperty("--k", k.toFixed(3));
    const a = spot(till, 0);
    const b = spot(box, 0);
    // lying around somewhere between the till and the switch
    const wide = mat.clientWidth > 720;
    rest = wide ? { x: a.x + (b.x - a.x) * 0.52, y: a.y + 34 * k } : { x: a.x + 92 * k, y: a.y - 34 * k };
    again();
  }

  let one: Curve | null = null;
  let two: Curve | null = null;

  function draw(c: ReturnType<typeof cable>, a: P, aOut: number, b: P, bOut: number, s: P): Curve {
    const curve = hang(behind(a, aOut), behind(b, bOut), s, k);
    const d = pathOf(curve);
    c.lines.forEach((l, i) => {
      l.setAttribute("d", d);
      l.style.strokeWidth = `${[11, 9.6, 6.6, 1.6][i] * k}px`;
    });
    [a, b].forEach((p, i) => {
      c.ends[i].setAttribute(
        "transform",
        `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${k} ${k * [aOut, bOut][i]})`,
      );
    });
    return curve;
  }

  function step(now: number) {
    frame = 0;
    const dt = Math.min(40, now - (before || now - 16)) / 1000;
    before = now;
    const target = spot(box, 0);
    near = !!hand && Math.hypot(hand.x - target.x, hand.y - target.y) < 58 * Math.max(k, 0.75);
    const end = done || near ? target : (hand ?? rest);
    if (last && !calm.matches) {
      sway.x -= (end.x - last.x) * 0.35;
      sway.y -= (end.y - last.y) * 0.35;
    }
    last = end;
    let moving = false;
    for (const q of ["x", "y"] as const) {
      speed[q] += (-170 * sway[q] - 9 * speed[q]) * dt;
      sway[q] += speed[q] * dt;
      if (Math.abs(sway[q]) + Math.abs(speed[q]) * 0.02 > 0.2) moving = true;
      else sway[q] = speed[q] = 0;
    }
    one = draw(loose, spot(till, 0), -1, end, 1, sway);
    two = draw(back, spot(box, 7), 1, spot(orders, 0), -1, { x: 0, y: 0 });
    plug.style.translate = `${end.x.toFixed(1)}px ${(end.y + 6 * k).toFixed(1)}px`;
    mat.classList.toggle("near", near);
    if (moving || hand) again();
    else before = 0;
  }
  const again = () => {
    if (!frame) frame = requestAnimationFrame(step);
  };

  // ---- the mail ----

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  function glide(el: HTMLElement, get: () => Curve | null, backwards: boolean) {
    if (calm.matches) return wait(HOP / 2);
    return new Promise<void>((ok) => {
      const t0 = performance.now();
      const go = (now: number) => {
        const t = Math.min(1, (now - t0) / HOP);
        const c = get();
        if (c) {
          const p = along(c, backwards ? 1 - t : t);
          el.style.translate = `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`;
        }
        if (t < 1) requestAnimationFrame(go);
        else ok();
      };
      requestAnimationFrame(go);
    });
  }

  async function send({ say, paper, back }: Mail) {
    const el = document.createElement("div");
    el.className = "mailing";
    el.innerHTML = `<svg viewBox="0 0 34 24"><rect x="1.2" y="1.2" width="31.6" height="21.6" rx="1.6" fill="${paper}" stroke="#0b1512" stroke-width="1.8"/><path d="M2 3l15 11L32 3" fill="none" stroke="#0b1512" stroke-width="1.8" stroke-linejoin="round"/></svg><span>${say}</span>`;
    mails.append(el);
    const way = back ? [() => two, () => one] : [() => one, () => two];
    for (const w of way) await glide(el, w, !!back);
    el.remove();
  }

  const screen = till.querySelector(".scr");
  function show(words: string, color: string) {
    if (!screen) return;
    screen.textContent = words;
    screen.setAttribute("fill", color);
  }

  let visible = false;
  async function plugIn() {
    if (done) return;
    done = true;
    hand = null;
    click();
    led(box, 0, "on");
    led(till, 0, "on");
    mat.classList.add("done");
    mat.classList.remove("holding", "near");
    plug.disabled = true;
    again();
    show("one sec", "#ffd84a");
    for (const m of FIRST) await send(m);
    show("OPEN :)", "#8df5b0");
    mat.classList.add("fixed");
    tip.innerHTML = `<a href="https://cablesalad.vercel.app/#ticket=gateway">that was ticket 1 of 11, ticket 2 is in the real lab</a>`;
    state.textContent = "Fixed. The till is back online.";
    // people keep buying baklava
    while (!calm.matches) {
      await wait(3800);
      if (visible && !document.hidden) for (const m of LATER) await send(m);
    }
  }

  let from: P | null = null;
  plug.addEventListener("pointerdown", (e) => {
    if (done || e.button) return;
    const m = mat.getBoundingClientRect();
    from = { x: e.clientX, y: e.clientY };
    hand = { x: e.clientX - m.left, y: e.clientY - m.top - 6 * k };
    plug.setPointerCapture(e.pointerId);
    mat.classList.add("holding");
    again();
  });
  plug.addEventListener("pointermove", (e) => {
    if (!hand || done) return;
    const m = mat.getBoundingClientRect();
    const pad = 12;
    hand = {
      x: Math.min(m.width - pad, Math.max(pad, e.clientX - m.left)),
      y: Math.min(m.height - pad, Math.max(pad, e.clientY - m.top - 6 * k)),
    };
    again();
  });
  const letGo = () => {
    if (!hand || done) return;
    mat.classList.remove("holding");
    if (near) {
      plugIn();
      return;
    }
    // it stays where you left it
    rest = hand;
    hand = null;
    again();
  };
  plug.addEventListener("pointerup", letGo);
  plug.addEventListener("pointercancel", letGo);
  // enter, space, a screen reader, or somebody who just taps it
  plug.addEventListener("click", (e) => {
    const far = from && e.detail ? Math.hypot(e.clientX - from.x, e.clientY - from.y) : 0;
    if (far < 6) plugIn();
  });

  show("NO NETWORK", "#ff8f80");
  new ResizeObserver(measure).observe(mat);
  document.fonts?.ready.then(measure);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
  }).observe(mat);
}
