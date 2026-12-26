import { FlipSign } from "../lib/flipsign.ts";
import type { Bitmap } from "../lib/font.ts";
import { bus, ROWS, say } from "../lib/words.ts";
import { clack } from "./sound.ts";

const FROM = import.meta.env.PUBLIC_HEADSIGN ?? "https://headsign.vercel.app";
const TURN = 4200;
const calm = matchMedia("(prefers-reduced-motion: reduce)");

type Departure = { route: string; to: string; est: number; status: string; walk: number };

const canvas = document.querySelector<HTMLCanvasElement>("#sign");
const input = document.querySelector<HTMLInputElement>("#words");
const state = document.querySelector<HTMLElement>("#signstate");

if (canvas && input && state) {
  const box = canvas.parentElement as HTMLElement;
  let sign: FlipSign | null = null;
  let cols = 0;
  let pages: Bitmap[] = [];
  let page = 0;
  let next: Departure | null = null;
  let seen = false;
  let timer = 0;

  const colsFor = (w: number) => (w > 900 ? 148 : w > 560 ? 112 : 84);

  const setUp = () => {
    const width = canvas.clientWidth;
    const want = colsFor(width);
    if (want !== cols) {
      sign?.destroy();
      cols = want;
      canvas.style.aspectRatio = `${cols} / ${ROWS}`;
      sign = new FlipSign(canvas, { cols, rows: ROWS, onFlip: clack });
      sign.instant = calm.matches;
      sign.resize(width);
      refresh();
    } else sign?.resize(width);
  };

  const minutes = (d: Departure) => Math.floor((d.est - Date.now() / 1000) / 60);

  /** what should be on the sign right now */
  function refresh() {
    const words = input?.value.trim() ?? "";
    if (words) pages = say(words, cols);
    else if (next)
      pages = [
        ...bus({ route: next.route, to: next.to, mins: minutes(next) }, cols),
        ...say("or type something", cols),
      ];
    else pages = [...say("software you can poke at", cols), ...say("type something", cols)];
    page = 0;
    turn();
  }

  function turn() {
    clearTimeout(timer);
    if (!seen || !pages.length) return;
    sign?.show(pages[page % pages.length]);
    page++;
    if (pages.length > 1) timer = window.setTimeout(turn, TURN);
  }

  function tell() {
    if (!state || !input) return;
    if (input.value.trim()) state.textContent = "";
    else if (next) {
      const m = minutes(next);
      const when = m > 0 ? `leaves in ${m} min` : "is leaving now";
      state.textContent = `Right now: the ${next.route} to ${next.to} ${when}, from Davis campus.`;
    }
  }

  async function ask() {
    try {
      const r = await fetch(`${FROM}/api/board/davis`, { signal: AbortSignal.timeout(6000) });
      if (!r.ok) throw new Error(String(r.status));
      const { departures } = (await r.json()) as { departures: Departure[] };
      const now = Date.now() / 1000;
      const bus = departures.find((d) => d.status !== "cancelled" && d.est - d.walk * 60 > now) ?? null;
      const changed = bus?.route !== next?.route || bus?.est !== next?.est;
      next = bus;
      if (changed && !input?.value.trim()) refresh();
      tell();
    } catch {
      // then it just shows words, thats fine too
    }
  }

  input.addEventListener("input", () => {
    refresh();
    tell();
  });
  input.form?.addEventListener("submit", (e) => e.preventDefault());

  new ResizeObserver(setUp).observe(box);
  let asked = 0;
  // a sign nobody looks at doesnt need to flip, or to ask for buses
  new IntersectionObserver(
    ([e]) => {
      seen = e.isIntersecting;
      if (!seen) {
        clearTimeout(timer);
        return;
      }
      if (Date.now() - asked > 30_000) {
        asked = Date.now();
        ask();
      }
      turn();
    },
    { rootMargin: "120px" },
  ).observe(box);
  setInterval(() => {
    if (!seen || document.hidden) return;
    asked = Date.now();
    ask();
  }, 30_000);
}
