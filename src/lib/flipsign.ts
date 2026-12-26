import type { Bitmap } from "./font.ts";

export type SignOptions = {
  cols: number;
  rows: number;
  on?: string;
  off?: string;
  back?: string;
  /** called with how many dots started turning this frame, thats what the sound is made of */
  onFlip?: (count: number) => void;
};

const FLIP = 130; // ms for one disc to turn over
const COLUMN = 3.1; // ms between columns. real signs write left to right like this

/**
 * draws a flip-dot panel. every dot is a disc thats yellow on one side and black on the other,
 * spinning around its diagonal. only moving dots get redrawn so a big sign idles at 0% cpu
 */
export class FlipSign {
  private ctx: CanvasRenderingContext2D;
  private state: Uint8Array;
  private due: Float64Array;
  private turning = new Set<number>();
  private frame = 0;
  private cell = 0;
  private dpr = 1;
  private sprites: [HTMLCanvasElement, HTMLCanvasElement] | null = null;
  private canvas: HTMLCanvasElement;
  private opt: Required<Omit<SignOptions, "onFlip">> & Pick<SignOptions, "onFlip">;
  instant = false;

  constructor(canvas: HTMLCanvasElement, opt: SignOptions) {
    this.canvas = canvas;
    this.opt = { on: "#e6ef3a", off: "#1c1e1b", back: "#0a0b0a", ...opt };
    this.ctx = canvas.getContext("2d", { alpha: false }) as CanvasRenderingContext2D;
    this.state = new Uint8Array(opt.cols * opt.rows);
    this.due = new Float64Array(opt.cols * opt.rows).fill(-1);
  }

  /** css pixels */
  resize(width: number) {
    const { cols, rows } = this.opt;
    this.dpr = Math.min(3, window.devicePixelRatio || 1);
    this.cell = Math.max(2, Math.round((width * this.dpr) / cols));
    this.canvas.width = this.cell * cols;
    this.canvas.height = this.cell * rows;
    this.sprites = [this.sprite(false), this.sprite(true)];
    this.paintAll();
  }

  show(b: Bitmap) {
    const { cols, rows } = this.opt;
    const now = performance.now();
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const want = x < b.w && y < b.h ? b.on[y * b.w + x] : 0;
        if (want === this.state[i]) continue;
        this.state[i] = want;
        if (this.instant) continue;
        this.due[i] = now + x * COLUMN + Math.random() * 28;
        this.turning.add(i);
      }
    }
    if (this.instant) this.paintAll();
    else if (!this.frame) this.frame = requestAnimationFrame(this.tick);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.turning.clear();
  }

  private sprite(on: boolean): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = c.height = this.cell;
    const g = c.getContext("2d") as CanvasRenderingContext2D;
    const m = this.cell / 2;
    const r = this.cell * 0.43;
    g.fillStyle = this.opt.back;
    g.fillRect(0, 0, this.cell, this.cell);
    g.fillStyle = on ? this.opt.on : this.opt.off;
    g.beginPath();
    g.arc(m, m, r, 0, 7);
    g.fill();
    if (this.cell >= 7) {
      // tiny bit of light from the top left so it reads as a physical thing
      g.strokeStyle = on ? "rgba(255,255,255,.45)" : "rgba(255,255,255,.07)";
      g.lineWidth = Math.max(1, this.cell * 0.07);
      g.beginPath();
      g.arc(m, m, r - g.lineWidth / 2, Math.PI * 0.95, Math.PI * 1.6);
      g.stroke();
    }
    return c;
  }

  private paintAll() {
    if (!this.sprites) return;
    const { cols } = this.opt;
    this.ctx.fillStyle = this.opt.back;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    for (let i = 0; i < this.state.length; i++) {
      this.ctx.drawImage(this.sprites[this.state[i]], (i % cols) * this.cell, Math.floor(i / cols) * this.cell);
    }
    this.turning.clear();
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (!this.sprites) return;
    const { cols } = this.opt;
    const c = this.cell;
    const g = this.ctx;
    let started = 0;
    for (const i of this.turning) {
      const t = (now - this.due[i]) / FLIP;
      if (t < 0) continue;
      const x = (i % cols) * c;
      const y = Math.floor(i / cols) * c;
      if (t >= 1) {
        g.drawImage(this.sprites[this.state[i]], x, y);
        this.turning.delete(i);
        continue;
      }
      if (t < 0.14) started++;
      const spin = Math.cos(t * Math.PI);
      const showing = spin > 0 ? 1 - this.state[i] : this.state[i];
      g.fillStyle = this.opt.back;
      g.fillRect(x, y, c, c);
      g.fillStyle = showing ? this.opt.on : this.opt.off;
      g.beginPath();
      g.ellipse(x + c / 2, y + c / 2, c * 0.43, Math.max(0.4, c * 0.43 * Math.abs(spin)), -Math.PI / 4, 0, 7);
      g.fill();
    }
    if (started) this.opt.onFlip?.(started);
    if (this.turning.size) this.frame = requestAnimationFrame(this.tick);
  };
}
