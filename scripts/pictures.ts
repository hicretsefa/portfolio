// makes the touch icon, the link preview and the pictures in the readme, from the real page.
// needs the page running (npm run dev), then:  npm run pictures  or only one of them:  npm run pictures gif
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3103";
const what = process.argv.slice(2);
const want = (n: string) => !what.length || what.includes(n);
const browser = await chromium.launch({ channel: "chrome" });
mkdirSync("docs", { recursive: true });

if (want("icon")) {
  const svg = readFileSync("public/icon.svg", "utf8").replace(/ rx="13"/, "");
  const page = await browser.newPage({ viewport: { width: 180, height: 180 } });
  await page.setContent(`<body style="margin:0">${svg.replace("<svg ", '<svg width="180" height="180" ')}`);
  await page.screenshot({ path: "public/apple-icon.png" });
  await page.close();
}

if (want("og")) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(base);
  await page.addStyleTag({
    content: ".desk{display:none!important}.lid{height:570px!important;max-height:none!important}",
  });
  await page.waitForTimeout(5200);
  await page.screenshot({ path: "public/og.png" });
  await page.close();
}

if (want("stills")) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  await page.goto(base);
  await page.waitForTimeout(5200);
  await page.locator("#mini").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.locator("#mini").screenshot({ path: "docs/minilab.jpg", type: "jpeg", quality: 88 });
  await page.close();
}

if (want("gif")) {
  const page = await browser.newPage({ viewport: { width: 1120, height: 660 } });
  // time stands still between frames, so it never stutters
  await page.clock.install();
  await page.goto(base);
  await page.waitForTimeout(3200);
  await page.clock.runFor(200);
  await page.addStyleTag({
    content: "#fake{position:fixed;z-index:9999;width:26px;pointer-events:none;filter:drop-shadow(1px 2px 1px #0008)}",
  });
  await page.evaluate(() => {
    const el = document.createElement("div");
    el.id = "fake";
    el.innerHTML =
      '<svg viewBox="0 0 20 24"><path d="M2 1v18l4.5-4 3 7 3.5-1.5-3-6.8H16z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.body.append(el);
    addEventListener(
      "pointermove",
      (e) => {
        el.style.left = `${e.clientX - 2}px`;
        el.style.top = `${e.clientY - 1}px`;
      },
      true,
    );
  });
  const frames: Buffer[] = [];
  const MS = 70;
  const film = async (n: number, each?: (part: number) => Promise<void>) => {
    for (let i = 1; i <= n; i++) {
      await each?.(i / n);
      await page.clock.runFor(MS);
      frames.push(await page.screenshot());
    }
  };
  const ease = (t: number) => t * t * (3 - 2 * t);
  let at = { x: 560, y: 470 };
  const go = async (x: number, y: number, n: number) => {
    const from = at;
    await film(n, (t) => page.mouse.move(from.x + (x - from.x) * ease(t), from.y + (y - from.y) * ease(t)));
    at = { x, y };
  };
  const spot = async (id: string, x: number, y: number) => {
    const b = await page.locator(`[data-sticker="${id}"]`).boundingBox();
    if (!b) throw new Error(`where is ${id}`);
    return [b.x + b.width * x, b.y + b.height * y] as const;
  };
  await page.mouse.move(at.x, at.y);
  await film(6);
  await go(...(await spot("hello", 0.95, 0.8)), 8);
  await film(5);
  await page.mouse.down();
  const [hx, hy] = at.x ? [at.x, at.y] : [0, 0];
  await go(hx - 90, hy - 60, 8);
  await go(hx - 175, hy - 110, 7);
  await go(hx + 70, hy + 150, 11);
  await film(3);
  await page.mouse.up();
  await film(6);
  await go(...(await spot("pigeon", 0.9, 0.25)), 9);
  await film(3);
  await page.mouse.down();
  await go(at.x - 110, at.y + 80, 8);
  await go(at.x + 20, at.y + 190, 9);
  await film(2);
  await page.mouse.up();
  await film(8);
  console.log(frames.length, "frames");

  // the gif gets put together in a browser too, so i dont need a png decoder
  const maker = await browser.newPage();
  await maker.goto(base);
  const lib = `data:text/javascript;base64,${readFileSync("node_modules/gifenc/dist/gifenc.esm.js").toString("base64")}`;
  const samples = [0, 24, 40, frames.length - 1].map((i) => frames[i].toString("base64"));
  await maker.evaluate(
    async ([lib, samples, MS]) => {
      const { GIFEncoder, quantize, applyPalette } = await import(lib as string);
      const pixels = async (png: string) => {
        const bytes = Uint8Array.from(atob(png), (c) => c.charCodeAt(0));
        const img = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
        const c = new OffscreenCanvas(img.width, img.height).getContext("2d");
        if (!c) throw new Error("no canvas");
        c.drawImage(img, 0, 0);
        return c.getImageData(0, 0, img.width, img.height);
      };
      const some = await Promise.all((samples as string[]).map(pixels));
      const all = new Uint8ClampedArray(some.reduce((n, s) => n + s.data.length, 0));
      some.reduce((n, s) => {
        all.set(s.data, n);
        return n + s.data.length;
      }, 0);
      // 255 colors, and the last one means: same as the frame before
      const palette = [...quantize(all, 255), [0, 0, 0]];
      const gif = GIFEncoder();
      let old: Uint8Array | null = null;
      Object.assign(window, {
        add: async (png: string, hold: number) => {
          const { data, width, height } = await pixels(png);
          const now: Uint8Array = applyPalette(data, palette.slice(0, 255));
          const out = old ? now.map((v, i) => (v === old?.[i] ? 255 : v)) : now;
          gif.writeFrame(out, width, height, {
            palette: old ? undefined : palette,
            delay: (MS as number) + hold,
            transparent: old !== null,
            transparentIndex: 255,
            dispose: 1,
          });
          old = now;
        },
        done: () => {
          gif.finish();
          let s = "";
          for (const b of gif.bytes() as Uint8Array) s += String.fromCharCode(b);
          return btoa(s);
        },
      });
    },
    [lib, samples, MS],
  );
  type Maker = { add: (png: string, hold: number) => Promise<void>; done: () => string };
  for (const [i, f] of frames.entries()) {
    await maker.evaluate(
      ([png, hold]) => (window as unknown as Maker).add(png as string, hold as number),
      [f.toString("base64"), i === frames.length - 1 ? 2200 : 0],
    );
  }
  const out = Buffer.from(await maker.evaluate(() => (window as unknown as Maker).done()), "base64");
  writeFileSync("docs/peel.gif", out);
  console.log("saved docs/peel.gif", Math.round(out.length / 1024), "kB");
}
await browser.close();
