import { createRequire } from "node:module";
const { chromium } = createRequire(new URL("./design-parity/package.json", import.meta.url))("playwright");

const browser = await chromium.launch({ channel: "chromium" });
const url = "http://127.0.0.1:4312/";
async function expectTheme(page, pref, scheme, next) {
  await page.waitForFunction(({ pref, scheme, next }) => {
    const root = document.documentElement.dataset;
    const controls = [...document.querySelectorAll('button[aria-label^="Theme:"]')];
    return root.themePref === pref && root.theme === scheme && controls.length &&
      controls.every(button => button.ariaLabel === "Theme: " + pref + ". Switch to " + next);
  }, { pref, scheme, next }, { timeout: 5000 });
}

try {
  for (const mode of ["blocked", "invalid", "normal"]) {
    const ctx = await browser.newContext({ colorScheme: "dark", reducedMotion: "reduce" });
    await ctx.route("**/*", route => route.request().url().startsWith(url) ? route.continue() : route.abort());
    await ctx.addInitScript(mode => {
      if (mode === "blocked") Object.defineProperty(window, "localStorage", {
        get() { throw new DOMException("Storage denied", "SecurityError"); },
      });
      if (mode === "invalid") localStorage.setItem("repohive-theme", "unknown");
    }, mode);
    const page = await ctx.newPage();
    await page.goto(url);
    await expectTheme(page, "system", "dark", "light");
    await page.emulateMedia({ colorScheme: "light" });
    await expectTheme(page, "system", "light", "light");
    const peer = mode === "normal" ? await ctx.newPage() : null;
    if (peer) {
      await peer.goto(url);
      await expectTheme(peer, "system", "dark", "light");
    }
    await page.locator('button[aria-label^="Theme:"]:visible').first().click();
    await page.emulateMedia({ colorScheme: "dark" });
    await expectTheme(page, "light", "light", "dark");
    if (peer) {
      await expectTheme(peer, "light", "light", "dark");
      await peer.evaluate(() => localStorage.clear());
      await expectTheme(page, "system", "dark", "light");
    }
    await ctx.close();
    console.log("Theme checks passed", mode);
  }
} finally {
  await browser.close();
}
