import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const isPhone = () => test.info().project.name === "phone";

/** the sign asks headsign for the next bus. the tests bring their own bus */
async function withBus(page: Page, mins = 7) {
  await page.route("**/api/board/davis", (r) =>
    r.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      json: {
        departures: [
          { route: "9", to: "Nowhere", est: Date.now() / 1000 + 60, walk: 3, status: "live" },
          { route: "11", to: "Steeles", est: Date.now() / 1000 + 400, walk: 3, status: "cancelled" },
          { route: "502", to: "Downtown Brampton", est: Date.now() / 1000 + mins * 60 + 20, walk: 3, status: "live" },
        ],
      },
    }),
  );
}

/** everything is on the lid and the first sticker is done showing off */
async function ready(page: Page, path = "/") {
  await page.goto(path);
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Number.POSITIVE_INFINITY),
  );
  await page.waitForTimeout(3600);
}

const sticker = (page: Page, id: string) => page.locator(`[data-sticker="${id}"]`);
const middle = async (page: Page, id: string) => {
  const b = await sticker(page, id).boundingBox();
  if (!b) throw new Error(`where is ${id}`);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height };
};

test("opens without complaining", async ({ page }) => {
  const bad: string[] = [];
  page.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  page.on("pageerror", (e) => bad.push(String(e)));
  await withBus(page);
  await page.goto("/");
  await expect(page).toHaveTitle(/Hicret Sefa/);
  await expect(page.getByRole("heading", { level: 1, name: "Hicret Sefa" })).toBeVisible();
  for (const id of ["headsign", "cablesalad", "receipts", "about", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(bad).toEqual([]);
});

test("every link inside the page has something to jump to", async ({ page }) => {
  await page.goto("/");
  const lost = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
      .map((a) => a.getAttribute("href") ?? "")
      .filter((h) => !document.querySelector(h)),
  );
  expect(lost).toEqual([]);
  for (const name of ["Open it", "Open the whole lab"]) {
    await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
  }
});

test("a sticker peels, stays where you put it, and goes home again", async ({ page }) => {
  test.skip(isPhone(), "phones have their own test");
  await ready(page);
  const from = await middle(page, "hello");
  const grab = { x: from.x + from.w * 0.4, y: from.y + from.h * 0.3 };
  await page.mouse.move(grab.x, grab.y);
  await page.mouse.down();
  await page.mouse.move(grab.x - 60, grab.y - 40, { steps: 5 });
  await expect(sticker(page, "hello")).toHaveClass(/bent/);
  await page.mouse.move(grab.x + 60, grab.y + 130, { steps: 12 });
  await expect(sticker(page, "hello")).toHaveClass(/free/);
  await page.mouse.up();
  await expect(sticker(page, "hello")).not.toHaveClass(/lifted|bent/);
  const now = await middle(page, "hello");
  expect(Math.hypot(now.x - from.x, now.y - from.y)).toBeGreaterThan(60);

  await ready(page);
  const later = await middle(page, "hello");
  expect(Math.hypot(later.x - now.x, later.y - now.y)).toBeLessThan(12);

  await page.getByRole("button", { name: "Put the stickers back" }).click();
  await expect(page.getByRole("button", { name: "Put the stickers back" })).toBeHidden();
  await expect
    .poll(async () => {
      const back = await middle(page, "hello");
      return Math.hypot(back.x - from.x, back.y - from.y);
    })
    .toBeLessThan(4);
});

test("a tiny pull lets the sticker snap back", async ({ page }) => {
  test.skip(isPhone());
  await ready(page);
  const from = await middle(page, "tea");
  await page.mouse.move(from.x + from.w * 0.3, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + from.w * 0.1, from.y, { steps: 4 });
  await page.mouse.up();
  await expect(sticker(page, "tea")).not.toHaveClass(/lifted|bent/);
  const now = await middle(page, "tea");
  expect(Math.hypot(now.x - from.x, now.y - from.y)).toBeLessThan(4);
  await expect(page.getByRole("button", { name: "Put the stickers back" })).toBeHidden();
});

test("clicking a sticker opens its link, dragging it doesn't", async ({ page }) => {
  test.skip(isPhone());
  await ready(page);
  const at = await middle(page, "cablesalad");
  await page.mouse.move(at.x + at.w * 0.3, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x, at.y - 30, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  expect(new URL(page.url()).hash).toBe("");
  await sticker(page, "headsign").click();
  await expect(page).toHaveURL(/#headsign$/);
});

test("on a phone you hold a sticker to peel it, a swipe still scrolls", async ({ page }) => {
  test.skip(!isPhone());
  await ready(page);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x = 0, y = 0) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const from = await middle(page, "tea");
  const [x, y] = [from.x + from.w * 0.3, from.y];
  await touch("touchStart", x, y);
  await page.waitForTimeout(320);
  for (let i = 1; i <= 12; i++) await touch("touchMove", x + i * 4, y + i * 9);
  await expect(sticker(page, "tea")).toHaveClass(/lifted/);
  await touch("touchEnd");
  await expect(sticker(page, "tea")).not.toHaveClass(/lifted|bent/);
  const now = await middle(page, "tea");
  expect(Math.hypot(now.x - from.x, now.y - from.y)).toBeGreaterThan(40);
  expect(await page.evaluate(() => scrollY)).toBe(0);

  const bus = await middle(page, "headsign");
  await touch("touchStart", bus.x, bus.y);
  for (let i = 1; i <= 10; i++) await touch("touchMove", bus.x, bus.y - i * 24);
  await touch("touchEnd");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(60);
});

test("the sign knows the next bus you can still catch, and takes your words", async ({ page }) => {
  await withBus(page);
  await page.goto("/");
  await page.locator("#sign").scrollIntoViewIfNeeded();
  await expect(page.locator("#signstate")).toHaveText(
    "Right now: the 502 to Downtown Brampton leaves in 7 min, from Davis campus.",
  );
  const shot = () => page.locator("#sign").evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const before = await shot();
  await page.getByLabel("Put your own words on it").fill("hello there");
  await expect(page.locator("#signstate")).toBeEmpty();
  await expect.poll(shot).not.toBe(before);
});

test("no bus data, no problem", async ({ page }) => {
  await page.route("**/api/board/davis", (r) => r.abort());
  await page.goto("/");
  await page.locator("#sign").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await expect(page.locator("#signstate")).toBeEmpty();
  const lit = await page.locator("#sign").evaluate((c: HTMLCanvasElement) => {
    const d = c.getContext("2d")?.getImageData(0, 0, c.width, c.height).data ?? [];
    let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 200) n++;
    return n;
  });
  expect(lit).toBeGreaterThan(300);
});

test("dragging the plug into the switch fixes the till", async ({ page }) => {
  test.skip(isPhone());
  await page.goto("/");
  await page.locator("#mini").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  const plug = await page.locator("#plug").boundingBox();
  const port = await page.locator('.switch [data-port="0"]').boundingBox();
  if (!plug || !port) throw new Error("no plug");
  await page.mouse.move(plug.x + plug.width / 2, plug.y + plug.height / 2);
  await page.mouse.down();
  // the wrong place first. it stays there and nothing is fixed
  await page.mouse.move(plug.x - 60, plug.y + 60, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator("#mini")).not.toHaveClass(/done/);
  const again = await page.locator("#plug").boundingBox();
  if (!again) throw new Error("no plug");
  await page.mouse.move(again.x + again.width / 2, again.y + again.height / 2);
  await page.mouse.down();
  await page.mouse.move(port.x + port.width / 2, port.y + port.height / 2 + 6, { steps: 10 });
  await page.mouse.up();
  await expect(page.locator("#mini")).toHaveClass(/fixed/, { timeout: 12_000 });
  await expect(page.locator(".till .scr")).toHaveText("OPEN :)");
  await expect(page.getByRole("link", { name: /ticket 1 of 11/ })).toHaveAttribute("href", /ticket=gateway/);
});

test("it also works without a mouse", async ({ page }) => {
  await page.goto("/");
  await page.locator("#plug").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#mini")).toHaveClass(/fixed/, { timeout: 12_000 });
  await expect(page.locator("#ministate")).toHaveText(/back online/);
});

test("axe has nothing to say", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await withBus(page);
  for (const path of ["/", "/this-page-fell-off"]) {
    await page.goto(path);
    await page.waitForTimeout(400);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
  }
});

test("a page that doesn't exist says so", async ({ page }) => {
  const r = await page.goto("/this-page-fell-off");
  expect(r?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "No page here" })).toBeVisible();
  await page.getByRole("link", { name: "go to the start page" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hicret Sefa" })).toBeVisible();
});

test("prints as a resume on exactly one sheet", async ({ page }) => {
  test.skip(isPhone(), "nobody prints from there");
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".resume")).toBeVisible();
  await expect(page.locator(".lid")).toBeHidden();
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
  expect(pdf.match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
});

test("everything important is there without javascript", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Hicret Sefa" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open it", exact: true })).toHaveAttribute(
    "href",
    "https://headsign.vercel.app",
  );
  await expect(page.locator('.mail a[href^="mailto:"]')).toBeVisible();
  await ctx.close();
});
