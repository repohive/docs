<div align="center">
  <picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.svg" />
  <img alt="RepoHive — Autonomous multi-bot GitHub repository maintenance" src="assets/banner-light.svg" width="560" />
</picture>
  <h1>RepoHive Docs</h1>
  <p><strong>Searchable documentation for RepoHive architecture, agents, policies, GitHub App setup, and self-hosting.</strong></p>
  <p>
    <a href="https://docs.repohive.stashdev.com"><img alt="docs.repohive.stashdev.com" src="https://img.shields.io/badge/docs.repohive.stashdev.com-C23E1B?style=flat-square&logo=googlechrome&logoColor=F7F5F0" /></a>
  <a href="https://github.com/repohive/docs/actions"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/repohive/docs/ci.yml?branch=main&style=flat-square&label=CI&labelColor=181816" /></a>
  <a href="https://github.com/repohive/docs/blob/main/LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-181816?style=flat-square&labelColor=181816" /></a>
  <a href="https://github.com/apps/repohive"><img alt="RepoHive GitHub App" src="https://img.shields.io/badge/GitHub%20App-RepoHive-181816?style=flat-square&logo=github&logoColor=F7F5F0" /></a>
  </p>
  <p>
    <a href="https://repohive.stashdev.com">Website</a> &nbsp;•&nbsp;
    <a href="https://platform.repohive.stashdev.com">Platform</a> &nbsp;•&nbsp;
    <a href="https://docs.repohive.stashdev.com">Docs</a> &nbsp;•&nbsp;
    <a href="https://github.com/apps/repohive">GitHub App</a>
  </p>
</div>

---

Dedicated, searchable documentation site for **RepoHive** built with Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS).

## Features
- 9 comprehensive guides covering Quickstart, Architecture, The 7-Bot Hive, GitHub App Setup, `.agents/` Policies, Self-Hosting, API Reference, Controls & Rollbacks, and Billing & Entitlements.
- Instant `⌘K` / `Ctrl+K` client-side search across all pages and sections.
- Sidebar navigation, right-hand table of contents, copyable code blocks, and prev/next pagination.
- Full SEO with per-page metadata, canonical URLs, `sitemap.xml`, and `robots.txt`.

## Local Development

```bash
pnpm install
pnpm dev
```

## Shared design preview

The first shared-design preview consumes the local MIT snapshot under
`src/styles/repohive-design/`. Its receipt pins the baseline and verifies the
exact bytes of both CSS files. The tokens preserve the fixed legacy colors,
light/dark colors, panel palette and Tailwind inline aliases. The patterns
are plain CSS in the `components` layer, with no reset or runtime download.
Tailwind utilities and unlayered app rules can override them, and the app
still owns its fonts, focus, reduced motion, layouts and theme preference.

Only the security callout in **What is RepoHive?** on the Introduction page
uses `rh-alert rh-alert-info`. The other patterns are available for a later
review, not adopted elsewhere in this preview. Use `rh-button` plus an optional
`rh-button-primary` or `rh-button-secondary` on a native button or real link;
loading and disabled behavior remain the application's responsibility.
Use `rh-field` with an associated label and `rh-input` on text fields, linking
error text to the input when setting `aria-invalid`. `rh-card` and `rh-badge`
do not add semantics; static `rh-alert` callouts do not need a live region.
Use app-local utilities or documented properties such as
`--rh-card-padding`, `--rh-alert-padding` and `--rh-button-bg` for overrides.

Hosted CI verifies the receipt, frozen public install, production build,
standalone Docker image and locally served CSS, without a private registry.
Before adopting the patterns elsewhere, compare the existing and new Docs
builds on the Introduction page and an unaffected guide at 320px, 390px and
desktop widths. Check light, dark and system themes, first paint, 200% zoom,
keyboard focus and reduced motion. The smoke test does not claim visual
parity. Roll back by restoring the prior snapshot and consumer import;
no mutable browser asset or registry tag controls the deployed CSS.
