import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const repo = new URL("../", import.meta.url);
const snapshot = new URL("src/styles/repohive-design/", repo);
const files = ["patterns.css", "tokens.css"];
const patternClasses = [
  "rh-button", "rh-button-primary", "rh-button-secondary", "rh-card",
  "rh-field", "rh-input", "rh-badge", "rh-alert", "rh-alert-info", "rh-alert-warning",
];

async function verifySnapshot() {
  const receipt = JSON.parse(await readFile(new URL("receipt.json", snapshot), "utf8"));
  assert.equal(receipt.schema, 1);
  assert.match(receipt.release, /^[A-Za-z0-9][A-Za-z0-9.-]{0,63}$/u);
  assert.match(receipt.source.repository, /^repohive\/[a-z0-9._-]+$/u);
  assert.match(receipt.source.commit, /^[a-f0-9]{40}$/u);
  assert.deepEqual(Object.keys(receipt.files).sort(), files);
  for (const file of files) {
    const bytes = await readFile(new URL(file, snapshot));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), receipt.files[file], file);
  }
  const license = await readFile(new URL("LICENSE", snapshot), "utf8");
  assert.equal(license, await readFile(new URL("LICENSE", repo), "utf8"));
  const [entry, patterns, manifest, lock] = await Promise.all([
    readFile(new URL("src/app/globals.css", repo), "utf8"),
    readFile(new URL("patterns.css", snapshot), "utf8"),
    readFile(new URL("package.json", repo), "utf8"),
    readFile(new URL("pnpm-lock.yaml", repo), "utf8"),
  ]);
  assert.ok(entry.startsWith(
    '@layer theme, base, components, utilities;\n' +
    '@import "tailwindcss";\n' +
    '@import "@repohive/ui-components/styles.css";\n' +
    '@import "@repohive/tokens/tailwind.css";\n' +
    '@source "../../node_modules/@repohive/ui-components/dist";\n',
  ), "Declare layers, load the shared styles once and scan the published UI.");
  assert.equal((entry.match(/@import "tailwindcss";/gu) ?? []).length, 1);
  assert.doesNotMatch(patterns, /@(?:import|apply|theme|source|reference|tailwind)\b|url\s*\(/iu);
  assert.doesNotMatch(manifest + lock, /npm\.pkg\.github\.com/iu);
  assert.doesNotMatch(entry, /repohive-design\//u);
  const release = JSON.parse(await readFile(new URL(".repohive-release.json", repo), "utf8"));
  assert.equal(release.schemaVersion, 1);
  assert.equal(release.registry, "https://registry.npmjs.org");
  assert.match(release.sourceCommit, /^[a-f0-9]{40}$/u);
  const dependencies = JSON.parse(manifest).dependencies;
  const names = ["@repohive/styles", "@repohive/tokens", "@repohive/ui-components"];
  assert.deepEqual(Object.keys(release.versions).sort(), names);
  assert.deepEqual(Object.keys(dependencies).filter(k => k.startsWith("@repohive/")).sort(), names);
  for (const name of names) {
    const version = release.versions[name];
    assert.match(version, /^\d+\.\d+\.\d+$/u);
    assert.equal(dependencies[name], version);
    const resolution = lock.split("\n  '" + name + "@" + version + "':\n")[1]?.split("\n")[0];
    assert.match(resolution, /^    resolution: \{integrity: sha512-[A-Za-z0-9+/]{86}==\}$/u);
  }
  console.log("Archived snapshot, published versions and public dependency boundary verified.");
}

async function request(origin, path) {
  return fetch(new URL(path, origin), {
    redirect: "error",
    signal: AbortSignal.timeout(2000),
  });
}

async function waitForHome(origin) {
  const deadline = Date.now() + 15_000;
  do {
    const response = await request(origin, "/").catch(() => null);
    if (response?.ok) return response.text();
    await response?.body?.cancel();
    await delay(250);
  } while (Date.now() < deadline);
  throw new Error("Docs standalone server did not become ready.");
}

async function verifyImage(url) {
  const origin = new URL(url);
  assert.equal(origin.protocol, "http:");
  assert.equal(origin.hostname, "127.0.0.1");
  assert.equal(origin.href, origin.origin + "/");

  const html = await waitForHome(origin);
  const marker = /\bclass="rh-alert rh-alert-info"/gu;
  const section = html.match(/<section\b[^>]*\bid="what-is-repohive"[^>]*>([\s\S]*?)<\/section>/u);
  assert.ok(section?.[1].match(marker), "Only the intro security callout adopts the shared pattern.");
  assert.equal((html.match(marker) ?? []).length, 1);
  const unaffected = await request(origin, "/self-hosting");
  assert.equal(unaffected.status, 200);
  assert.doesNotMatch(await unaffected.text(), /\bclass="rh-alert rh-alert-info"/u);

  const billing = await request(origin, "/billing-and-entitlements");
  assert.equal(billing.status, 200);
  const plans = await billing.text();
  for (const [name, cap] of [["Cloud Team", "9,999"], ["Cloud Enterprise", "99,999"]]) {
    const row = [...plans.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gu)].find(m => m[1].includes(name));
    assert.ok(row?.[1].includes("Up to " + cap + " active repositories"), name + " repository cap");
    const [runs, minutes] = name === "Cloud Team" ? ["10", "3,000"] : ["50", "20,000"];
    const cells = [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gu)]
      .map(match => match[1].replace(/<[^>]*>/gu, "").trim());
    assert.deepEqual(cells.slice(3, 5), [runs + " concurrent runs", minutes], name + " run limits");
  }

  const urls = new Set();
  for (const [link] of html.matchAll(/<link\b[^>]*>/giu)) {
    const href = link.match(/\bhref=(["'])(.*?)\1/iu)?.[2];
    if (!href) continue;
    const asset = new URL(href, origin);
    if (asset.origin === origin.origin && asset.pathname.startsWith("/_next/static/") &&
        asset.pathname.endsWith(".css")) urls.add(asset.href);
  }
  assert.ok(urls.size, "The standalone image must serve local CSS.");
  const css = (await Promise.all([...urls].map(async (asset) => {
    const response = await request(origin, asset);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^text\/css\b/iu);
    return response.text();
  }))).join("\n");

  for (const name of patternClasses) {
    assert.match(css, new RegExp("\\." + name + "(?![\\w-])", "u"), name);
  }
  assert.match(css, /--rh-paper\s*:\s*#f7f5f0\b/iu);
  assert.match(css, /--rh-paper\s*:\s*#121210\b/iu);
  assert.match(css, /@layer\s+components\s*\{/u);
  assert.doesNotMatch(css, /@theme\b|@import\s+[^;]*(?:tailwindcss|repohive-design|@repohive)/iu);
  console.log("Docs standalone image serves the scoped pilot and compiled local design CSS.");
}

const args = process.argv.slice(2);
assert.ok(args.length <= 1, "Usage: node scripts/verify-design-preview.mjs [loopback URL]");
if (args[0]) await verifyImage(args[0]);
else await verifySnapshot();
