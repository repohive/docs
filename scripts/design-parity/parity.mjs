import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const version = "161.0.8219.4";
const viewports = [{ width: 320, height: 800 }, { width: 390, height: 844 }, { width: 1280, height: 900 }];
const routes = [
  { path: "/", heading: "Introduction" },
  { path: "/self-hosting", heading: "Self-Hosting Guide" },
];
const shot = { animations: "disabled", caret: "hide", scale: "css" };
const pixelLimits = {
  // Fractions of all pixels: any change, channel delta >8, channel delta >32.
  viewport: [0.001, 0.0002, 0.00002],
  callout: [0.0004, 0.00006, 0.00001],
};
const layoutToleranceCssPx = 0.25;

function loopback(input) {
  const url = new URL(input);
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.protocol, "http:");
  assert.equal(url.href, url.origin + "/");
  return url.origin;
}

async function waitReady(origin) {
  const end = Date.now() + 20_000;
  do {
    const response = await fetch(origin, { redirect: "error", signal: AbortSignal.timeout(1500) }).catch(() => null);
    await response?.body?.cancel();
    if (response?.status === 200) return;
    await delay(250);
  } while (Date.now() < end);
  throw new Error("A Docs standalone image did not become ready: " + origin);
}

async function restrict(context, origins, blockScripts = false) {
  const observed = { external: 0, scripts: 0 };
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (!origins.includes(url.origin) && !["data:", "blob:"].includes(url.protocol)) {
      observed.external++;
      return route.abort("blockedbyclient");
    }
    if (blockScripts && route.request().resourceType() === "script") {
      observed.scripts++;
      return route.abort("blockedbyclient");
    }
    return route.continue();
  });
  return observed;
}

async function load(page, origin, route, theme, hydrate = true) {
  const response = await page.goto(origin + route.path, { waitUntil: "load" });
  assert.equal(response?.status(), 200);
  await page.getByRole("heading", { level: 1, name: route.heading, exact: true }).waitFor();
  await page.waitForFunction((expected) => document.documentElement.dataset.theme === expected, theme);
  if (hydrate) {
    await page.getByRole("button", { name: "Theme: system. Switch to light", exact: true }).waitFor();
  }
  await page.evaluate(async () => { await document.fonts.ready; });
}

async function localFile(origin, href) {
  const url = new URL(href);
  assert.equal(url.origin, origin);
  assert.ok(url.pathname.startsWith("/_next/static/"));
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200);
  return Buffer.from(await response.arrayBuffer());
}

async function fonts(page, origin) {
  const facts = await page.evaluate(() => ({
    f: [document.body, document.querySelector("main h1")].map((el) => getComputedStyle(el).fontFamily),
    faces: [...document.fonts].filter((face) => face.status === "loaded")
      .map(({ family, style, weight }) => [family, style, weight].join("/")).sort(),
    files: [...new Set(performance.getEntriesByType("resource")
      .map(({ name }) => name).filter((name) => /\.woff2?(?:\?|$)/u.test(name)))],
  }));
  assert.ok(facts.files.length > 0 && facts.faces.length > 0, "Expected loaded webfonts, not only fallback fonts.");
  const digests = await Promise.all(facts.files.map(async (file) =>
    createHash("sha256").update(await localFile(origin, file)).digest("hex")));
  return { family: facts.f, faces: facts.faces, digests: digests.sort() };
}

async function assets(page, origin) {
  const groups = await page.evaluate(() => [
    [...document.querySelectorAll('link[rel="stylesheet"][href]')].map((el) => el.href),
    [...document.querySelectorAll("script[src]")].map((el) => el.src),
  ]);
  const [css, js] = await Promise.all(groups.map(async (urls) =>
    (await Promise.all([...new Set(urls)].map(async (url) => (await localFile(origin, url)).length)))
      .reduce((sum, n) => sum + n, 0)));
  assert.ok(css > 0 && js > 0);
  return { css, js };
}

function introCallout(page) {
  return page.locator("#what-is-repohive").getByText("Security invariant enforced in CI", { exact: true })
    .locator("xpath=../..");
}

async function capture(page, origin, route, includeAssets) {
  const widths = await page.evaluate(() => ({
    viewport: window.innerWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  assert.ok(widths.scroll <= widths.viewport + 1, "No document-level horizontal overflow at this width.");
  const font = await fonts(page, origin);
  let callout = null, style = null;
  const viewport = await page.screenshot(shot);
  if (route.path === "/") {
    const target = introCallout(page);
    style = await target.evaluate((el) => {
      const computed = getComputedStyle(el);
      const { width, height } = el.getBoundingClientRect();
      return {
        width, height,
        visual: [
          "background-color", "border-top-color", "border-top-width", "border-radius",
          "display", "align-items", "gap", "font-size", "line-height", "color", "padding",
        ].map((key) => [key, computed.getPropertyValue(key)]),
      };
    });
    callout = await target.screenshot(shot);
  }
  const code = route.path === "/self-hosting"
    ? await page.locator("#host-layout pre").evaluate((el) => ({
      width: el.clientWidth, scrollWidth: el.scrollWidth, overflowX: getComputedStyle(el).overflowX,
    }))
    : null;
  return { viewport, callout, style, code, font, widths, bytes: includeAssets ? await assets(page, origin) : null };
}

async function comparePixels(decoder, first, second, kind, label) {
  if (first.equals(second)) return;
  const diff = await decoder.evaluate(async ([before, after]) => {
    const decode = async (s) => createImageBitmap(new Blob(
      [Uint8Array.from(atob(s), (c) => c.charCodeAt(0))], { type: "image/png" }));
    const a = await decode(before);
    const b = await decode(after);
    try {
      if (a.width !== b.width || a.height !== b.height) {
        return { sizes: [[a.width, a.height], [b.width, b.height]] };
      }
      const canvas = new OffscreenCanvas(a.width, a.height);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(a, 0, 0);
      const left = ctx.getImageData(0, 0, a.width, a.height).data;
      ctx.clearRect(0, 0, a.width, a.height);
      ctx.drawImage(b, 0, 0);
      const right = ctx.getImageData(0, 0, a.width, a.height).data;
      let changed = 0, significant = 0, strong = 0, maxDelta = 0;
      let x0 = a.width, y0 = a.height, x1 = 0, y1 = 0;
      for (let i = 0; i < left.length; i += 4) {
        const delta = Math.max(
          Math.abs(left[i] - right[i]), Math.abs(left[i + 1] - right[i + 1]),
          Math.abs(left[i + 2] - right[i + 2]), Math.abs(left[i + 3] - right[i + 3]),
        );
        if (delta === 0) continue;
        changed++;
        if (delta > 8) significant++;
        if (delta > 32) strong++;
        maxDelta = Math.max(maxDelta, delta);
        const x = (i / 4) % a.width;
        const y = Math.floor(i / 4 / a.width);
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
      return {
        total: a.width * a.height, changed, significant, strong, maxDelta,
        bounds: changed ? [x0, y0, x1, y1] : null,
      };
    } finally {
      a.close();
      b.close();
    }
  }, [first.toString("base64"), second.toString("base64")]);
  assert.ok(diff.total, label + " capture sizes differ: " + JSON.stringify(diff.sizes));
  const allowed = Object.fromEntries(["changed", "significant", "strong"].map(
    (key, index) => [key, Math.floor(diff.total * pixelLimits[kind][index])]));
  const diagnostic = label + " " + JSON.stringify({ ...diff, allowed });
  assert.ok(Object.keys(allowed).every((key) => diff[key] <= allowed[key]),
    "Visual parity failed: " + diagnostic);
  if (diff.changed) console.log("BOUNDED RASTER DELTA:", diagnostic);
}

async function captureMatrixCase(browser, origin, route, viewport, scheme, includeAssets) {
  const context = await browser.newContext({ viewport, colorScheme: scheme, deviceScaleFactor: 1, locale: "en-US" });
  try {
    const request = await restrict(context, [origin]);
    const page = await context.newPage();
    let pageErrors = 0;
    let hydrationErrors = 0;
    page.on("pageerror", () => { pageErrors++; });
    page.on("console", (message) => {
      if (message.type() === "error" && /hydrat|did not match/iu.test(message.text())) hydrationErrors++;
    });
    await load(page, origin, route, scheme);
    const result = await capture(page, origin, route, includeAssets);
    assert.equal(result.widths.viewport, viewport.width);
    assert.equal(request.external, 0, "A Docs page unexpectedly tried to load an external resource.");
    assert.equal(pageErrors, 0, "Unexpected uncaught browser errors.");
    assert.equal(hydrationErrors, 0, "Unexpected browser hydration errors.");
    return result;
  } finally {
    await context.close();
  }
}

async function keyboardAndMotion(browser, origin) {
  const context = await browser.newContext({ viewport: viewports[1], colorScheme: "dark", reducedMotion: "reduce" });
  try {
    const request = await restrict(context, [origin]);
    const page = await context.newPage();
    await load(page, origin, routes[0], "dark");
    const motion = await page.evaluate(() => ({
      active: matchMedia("(prefers-reduced-motion: reduce)").matches,
      scroll: getComputedStyle(document.documentElement).scrollBehavior,
      transition: parseFloat(getComputedStyle(document.querySelector(".skip-link")).transitionDuration),
    }));
    assert.equal(motion.active, true);
    assert.equal(motion.scroll, "auto");
    assert.ok(motion.transition <= 0.001);
    await page.keyboard.press("Tab");
    await page.waitForFunction(() =>
      document.activeElement?.matches('.skip-link[href="#main-content"]') &&
      document.activeElement.getBoundingClientRect().top >= 0);
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => location.hash === "#main-content" && document.activeElement?.id === "main-content");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Search documentation" });
    await dialog.waitFor();
    await page.waitForFunction(() => document.activeElement?.tagName === "INPUT");
    await page.keyboard.type("self-hosting");
    await dialog.getByRole("button", { name: /self-hosting/iu }).first().waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });

    // Fresh navigation resets focus, allowing real Tab navigation to the toggle.
    await load(page, origin, routes[1], "dark");
    let focused = false;
    for (let i = 0; i < 10 && !focused; i++) {
      await page.keyboard.press("Tab");
      focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ===
        "Theme: system. Switch to light");
    }
    assert.ok(focused, "Tab must reach the narrow-view theme toggle.");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.documentElement.dataset.themePref === "light" &&
      document.documentElement.dataset.theme === "light");
    assert.equal(request.external, 0);
  } finally {
    await context.close();
  }
}

async function earlyTheme(browser, origin) {
  const context = await browser.newContext({ viewport: viewports[1], colorScheme: "dark" });
  try {
    const request = await restrict(context, [origin], true);
    await context.addInitScript(() => {
      const observer = new MutationObserver(() => {
        const initialTheme = document.documentElement?.dataset.theme;
        if (initialTheme) {
          window.__docsParityInitialTheme = { value: initialTheme, time: performance.now() };
          observer.disconnect();
        }
      });
      observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-theme"] });
    });
    const page = await context.newPage();
    await load(page, origin, routes[0], "dark", false);
    await page.getByRole("button", { name: "Switch theme", exact: true }).waitFor();
    await page.waitForFunction(() => performance.getEntriesByName("first-contentful-paint").length > 0);
    const result = await page.evaluate(() => ({
      initial: window.__docsParityInitialTheme,
      fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
    }));
    assert.ok(request.scripts > 0, "Expected a cold page without client hydration.");
    assert.equal(result.initial?.value, "dark");
    assert.ok(result.initial.time <= result.fcp, "Dark theme must be applied by observed first contentful paint.");
    assert.equal(request.external, 0);
  } finally {
    await context.close();
  }
}

async function nativeZoom(origins, decoder) {
  const extension = fileURLToPath(new URL("zoom/", import.meta.url));
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    viewport: null,
    colorScheme: "light",
    args: ["--window-size=1280,900", "--disable-extensions-except=" + extension, "--load-extension=" + extension],
  });
  try {
    const request = await restrict(context, origins);
    const worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker", { timeout: 10_000 });
    const page = context.pages()[0] ?? await context.newPage();
    const pair = [];
    const metrics = () => page.evaluate(() => ({ width: innerWidth, dpr: devicePixelRatio }));
    for (const origin of origins) {
      await load(page, origin, routes[0], "light");
      const initial = await metrics();
      const result = await worker.evaluate((url) => globalThis.setLoopbackZoom(url, 2), page.url());
      assert.ok(Math.abs(result - 2) < 0.001, "Chromium must report native 200% tab zoom.");
      await page.waitForFunction(({ width, dpr }) => innerWidth < width && devicePixelRatio > dpr, initial);
      const zoomed = await metrics();
      assert.ok(Math.abs(initial.width / zoomed.width - 2) < 0.05, "Native zoom should halve the CSS viewport.");
      assert.ok(Math.abs(zoomed.dpr / initial.dpr - 2) < 0.05, "Native zoom should double the effective pixel ratio.");
      pair.push(await capture(page, origin, routes[0], false));
      assert.equal(await worker.evaluate((url) => globalThis.setLoopbackZoom(url, 1), page.url()), 1);
      await page.waitForFunction(({ width, dpr }) => innerWidth === width && devicePixelRatio === dpr, initial);
    }
    assert.equal(request.external, 0);
    await compareCase(decoder, pair, "Chromium native 200% /");
  } finally {
    await context.close();
  }
}

async function compareCase(decoder, [base, preview], label) {
  assert.deepEqual(preview.font, base.font, label + " fonts or font bytes differ");
  assert.deepEqual(preview.widths, base.widths, label + " document widths differ");
  if (base.style) {
    assert.deepEqual(preview.style?.visual, base.style.visual, label + " computed callout styles differ");
    for (const key of ["width", "height"]) {
      assert.ok(Math.abs(preview.style[key] - base.style[key]) <= layoutToleranceCssPx,
        label + " callout " + key + ": " + base.style[key] + " vs " + preview.style[key] + " CSS px");
    }
  }
  assert.deepEqual(preview.code, base.code, label + " code-block scrolling geometry differs");
  await comparePixels(decoder, base.viewport, preview.viewport, "viewport", label + " viewport");
  if (base.callout) await comparePixels(decoder, base.callout, preview.callout, "callout", label + " callout");
  console.log("PARITY OK:", label, base.bytes ? JSON.stringify({ base: base.bytes, preview: preview.bytes }) : "");
}

const args = process.argv.slice(2);
assert.equal(args.length, 2, "Expected only the two isolated standalone image origins.");
const origins = args.map(loopback);
assert.notEqual(...origins);
await Promise.all(origins.map(waitReady));
const browser = await chromium.launch({ channel: "chromium" });
try {
  assert.equal(browser.version(), version);
  browser.on("disconnected", () => console.log("Chromium session ended."));
  console.log("One pinned Chromium engine for both images:", browser.version());
  const decoder = await browser.newPage();
  for (const viewport of viewports) {
    for (const scheme of ["light", "dark"]) {
      for (const route of routes) {
        const bytes = viewport.width === 1280 && scheme === "light";
        const pair = [];
        for (const origin of origins) pair.push(await captureMatrixCase(browser, origin, route, viewport, scheme, bytes));
        await compareCase(decoder, pair, viewport.width + "px " + scheme + " " + route.path);
      }
    }
  }
  for (const origin of origins) {
    await keyboardAndMotion(browser, origin);
    await earlyTheme(browser, origin);
  }
  console.log("KEYBOARD, REDUCED MOTION AND PRE-HYDRATION DARK THEME OK on both images.");
  await nativeZoom(origins, decoder);
} finally {
  await browser.close();
}
