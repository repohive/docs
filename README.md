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
    <a href="https://repohive.stashdev.com/?redirect=false">Website</a> &nbsp;•&nbsp;
    <a href="https://platform.repohive.stashdev.com">Platform</a> &nbsp;•&nbsp;
    <a href="https://docs.repohive.stashdev.com">Docs</a> &nbsp;•&nbsp;
    <a href="https://github.com/apps/repohive">GitHub App</a>
  </p>
</div>

---

Dedicated, searchable documentation site for **RepoHive** built with Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS).

## Features
- 11 guides covering the introduction, choosing Cloud or Self-Hosted, the Cloud quickstart, Self-Hosting, GitHub App Setup, The 7-Bot Hive, `.agents/` Policies, Controls & Rollbacks, Architecture, API Reference, and Plans & Entitlements.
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


## Guides

| Guide | Path |
| --- | --- |
| Introduction | [`/`](https://docs.repohive.stashdev.com/) |
| Choose Cloud or Self-Hosted | [`/choose`](https://docs.repohive.stashdev.com/choose) |
| RepoHive Cloud Quickstart | [`/cloud`](https://docs.repohive.stashdev.com/cloud) |
| Self-Hosting Guide | [`/self-hosting`](https://docs.repohive.stashdev.com/self-hosting) |
| GitHub App Setup | [`/github-app`](https://docs.repohive.stashdev.com/github-app) |
| The 7-Bot Hive & Trusted Write Gate | [`/agents`](https://docs.repohive.stashdev.com/agents) |
| `.agents/` Policy & Environment Configuration | [`/policies`](https://docs.repohive.stashdev.com/policies) |
| Kill Switch, Approvals & 1-Click Rollbacks | [`/controls-and-rollbacks`](https://docs.repohive.stashdev.com/controls-and-rollbacks) |
| Architecture | [`/architecture`](https://docs.repohive.stashdev.com/architecture) |
| API Reference | [`/api-reference`](https://docs.repohive.stashdev.com/api-reference) |
| Plans & Entitlements | [`/billing-and-entitlements`](https://docs.repohive.stashdev.com/billing-and-entitlements) |

Guide content lives in `src/lib/docs-data.ts`. When plan limits, commands, or routes change in [`repohive/core`](https://github.com/repohive/core), update that file to match.

## Prerequisites

Node.js 22 and pnpm 10.32.1 (pinned in `packageManager`).

## Checks and production build

```bash
pnpm install --frozen-lockfile
node scripts/verify-design-preview.mjs
pnpm exec tsc --noEmit
pnpm build
pnpm start            # serves the production build on port 3002
docker build -t repohive-docs .
```

## Environment variables

- `NEXT_PUBLIC_DOCS_URL` (default: `https://docs.repohive.stashdev.com`)
- `NEXT_PUBLIC_SITE_URL` (default: `https://repohive.stashdev.com`)
- `NEXT_PUBLIC_PLATFORM_URL` (default: `https://platform.repohive.stashdev.com`)

## Related repositories

[`repohive/core`](https://github.com/repohive/core) · [`repohive/platform`](https://github.com/repohive/platform) · [`repohive/site`](https://github.com/repohive/site) · [organization profile](https://github.com/repohive)

## License

[MIT](LICENSE) © 2026 RepoHive
