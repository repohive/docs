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

## Shared design libraries

Docs installs exact public npm versions of `@repohive/tokens`, `@repohive/styles`
and `@repohive/ui-components`. No private credentials are needed. Keep
`package.json`, `pnpm-lock.yaml` and `.repohive-release.json` together for
upgrades and rollbacks. The original MIT files in `src/styles/repohive-design/`
are archived fixtures for verification. Editing them does not change the UI.

The global style entry loads the shared stylesheet and Tailwind aliases once.
The local BrandMark module re-exports the shared component. Docs still owns
its typography, layout, first paint, preference storage and focus behavior.

Use the [component examples](https://platform.repohive.stashdev.com/reference/uic)
and [pattern catalog](https://platform.repohive.stashdev.com/reference/pattern)
with a Platform session. Check that an export is available in the pinned npm
version before importing it. Docs builds work independently of both pages.

- Pair `rh-button` with a native button or link and an optional
  `rh-button-primary` or `rh-button-secondary` modifier.
- Pair `rh-field` and `rh-input` with a visible label. Associate validation
  messages with `aria-describedby` and set `aria-invalid` on the input.
- Use `rh-alert rh-alert-info` for the introduction callout. Reserve live
  announcements for updates. Cards and badges still need semantic content.
- Override local defaults with utilities or documented properties such as
  `--rh-card-padding`, `--rh-alert-padding` and `--rh-button-bg`.

Run `node scripts/verify-design-preview.mjs` to check the archive and npm
pins. CI also verifies the frozen install, production build, Docker image and
compiled CSS. For visual changes, compare the Introduction and an unaffected
guide at 320 and 390 pixels and desktop width. Check both themes, system
preferences, blocked storage, 200% zoom, keyboard focus and reduced motion.
