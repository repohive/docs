# One-shot Docs design-preview parity

This hosted test is scoped to `repohive/docs#1` targeting `s0`. It has no
main, deployment, or manual dispatch trigger. It compares the exact
source archives of `db7a591879137440dc524465acdd45b1d20a167c` (base) and
`2bab60f5f8bd18cabbbf3c5ea8d2cab37fe760a9` (preview). A guard rejects a changed base,
rewritten preview history, or any new product file diff beyond that preview.
Only the workflow and this private-use test harness may differ at the tested
PR head. The check does not install anything in the application.

Both archives use the preview's strict Dockerfile on the same runner. All
three Node stages are pinned to one pulled image digest. This intentionally
removes the base Dockerfile's non-frozen fallback from the comparison.
Fonts still use the app's existing build-time download. Chromium compares
the loaded font faces and WOFF bytes before comparing imagery.

The public test package locks Playwright and its runtime dependency, and
installs the matching Chromium binary. Apart from normal read-only GitHub
checkout, all inputs are public: the npm registry, the Chromium download
and Linux browser dependencies, the Node image, and Docs' existing
dependency/font sources. No private registry, deployment, or user credentials
are required. The built images listen only on loopback. Browser requests
to any third-party origin are refused and fail the check.

## What the gate measures

- Introduction and Self-Hosting Guide at 320px, 390px and 1280px, light and
  dark, using fresh browser contexts with the same locale and scale.
- Viewport pixels and the separate Introduction callout crop. Retain
  exact font bytes, dimensions, and computed callout style values, with
  at most 0.25 CSS px difference in callout layout. Browser raster caps
  are 0.10% / 0.020% / 0.002% for the viewport and
  0.040% / 0.006% / 0.001% for the callout: any / >8 / >32 RGBA
  channel delta respectively, rounding down. Different image dimensions
  fail. Raw counts, largest delta, changed rectangle and limits go in
  logs, never images. Compare the guide's code block geometry and log
  uncompressed CSS and JS sizes for desktop light cases.
- Real Tab/Enter/Escape navigation in Chromium: skip link, search, input,
  dismiss, theme toggle. Reduced motion checks the actual media query and
  computed scroll and transition properties.
- System-dark bootstrap applied by observed first contentful paint while
  external hydration scripts are deliberately blocked. The normal cases
  separately wait for client hydration and guard against browser errors.
- Native Chromium tab zoom at 200% on the Introduction page, in a
  temporary headless profile with a loopback-only test extension. It
  checks the browser zoom result, CSS viewport shrinking, effective pixel
  ratio, and rendered parity. The extension has only the
  `http://127.0.0.1/*` host permission, no content scripts and no blanket
  tabs permission. Its worker requires an exact matching local fixture tab.
  The test restores successful tabs to 100% and closes its throwaway
  profile even on failure. Nothing is installed in a user's browser or either app image.

This does not establish every Docs page, visual height, real phone,
browser engine, screen reader, or production proxy behavior. No screenshot,
video, trace, image, npm package or test profile is uploaded. An out-of-bounds result is a review blocker, not an instruction to widen
tolerances. Keep the
ordinary Docs CI gates. Disable or replace this pinned preview-specific
workflow before making intentional design changes in a future adoption wave.
