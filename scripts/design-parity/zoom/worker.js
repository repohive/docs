// Private Chromium test profile only; no content scripts or browsing permissions.
globalThis.setLoopbackZoom = async function setLoopbackZoom(url, factor) {
  const parsed = new URL(url);
  if (parsed.protocol !== "http:" || parsed.hostname !== "127.0.0.1" ||
      parsed.username || parsed.password || ![1, 2].includes(factor)) {
    throw new Error("Expected an isolated loopback page and zoom of 1 or 2.");
  }
  const matches = (await chrome.tabs.query({})).filter(({ url: tabUrl }) => tabUrl === parsed.href);
  if (matches.length !== 1 || !Number.isInteger(matches[0].id)) {
    throw new Error("Expected exactly one matching local fixture tab.");
  }
  const { id } = matches[0];
  await chrome.tabs.setZoom(id, factor);
  return chrome.tabs.getZoom(id);
};
