export interface DocCodeBlock {
  label?: string;
  language: string;
  code: string;
}

export interface DocTable {
  headers: string[];
  rows: string[][];
}

export interface DocSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: { tone: "info" | "warn"; title: string; body: string };
  code?: DocCodeBlock;
  table?: DocTable;
}

export interface DocPage {
  slug: string; // "" for "/"
  href: string;
  group: "Getting Started" | "Core Concepts" | "Operations" | "Reference";
  title: string;
  shortTitle: string;
  description: string;
  sections: DocSection[];
}

export const DOC_PAGES: DocPage[] = [
  {
    slug: "",
    href: "/",
    group: "Getting Started",
    title: "Introduction & Quickstart",
    shortTitle: "Introduction",
    description:
      "What RepoHive is, how the 7-bot autonomous Hive keeps repositories green, and how to boot your own instance in 5 minutes.",
    sections: [
      {
        id: "what-is-repohive",
        heading: "What is RepoHive?",
        paragraphs: [
          "RepoHive is a self-hosted and cloud multi-bot engineering maintenance platform. Instead of a single monolithic agent with broad repository credentials, RepoHive dispatches a coordinated hive of 7 specialized bots—triage, fix, review, rebase, bump_deps, plan, and build—each running inside an ephemeral, zero-credential sandbox.",
          "Every bot outputs a typed report and git patch. Only the trusted control plane outside the sandbox scans diffs for secret leaks, enforces path allowlists pinned to base_sha, and writes to GitHub through a deterministic Trusted Write Gate.",
        ],
        callout: {
          tone: "info",
          title: "Security invariant enforced in CI",
          body: "import-linter guarantees that repohive_agents, repohive_sandbox, repohive_llm, and repohive_policy cannot import repohive_github. Untrusted sandbox code never holds a GitHub token.",
        },
      },
      {
        id: "five-minute-quickstart",
        heading: "5-Minute Local Quickstart",
        paragraphs: [
          "Clone repohive/core, copy the example environment file, and boot PostgreSQL, Temporal, the FastAPI control plane, and the Temporal worker with Docker Compose.",
        ],
        code: {
          label: "Terminal",
          language: "bash",
          code: `git clone https://github.com/repohive/core.git
cd core
cp .env.example .env
docker compose up --build

# Verify API health
curl -fsS http://localhost:8000/api/v1/health`,
        },
      },
      {
        id: "next-steps",
        heading: "Connect Your First Repository",
        paragraphs: [
          "Once the API and platform console are running, open /dashboard/setup to register a pre-configured GitHub App in one click via GitHub App Manifests, select a repository, preview the generated .agents/policy.json, and launch your first dry-run or live PR.",
        ],
        bullets: [
          "Start in dry-run mode to inspect proposed diffs with zero GitHub writes.",
          "Enable individual bots per repository (e.g., triage + review first, then fix and bump_deps).",
          "Use the global kill switch or 1-click rollback anytime from the Platform Console.",
        ],
      },
    ],
  },
  {
    slug: "architecture",
    href: "/architecture",
    group: "Core Concepts",
    title: "Multi-Repo & Service Architecture",
    shortTitle: "Architecture",
    description:
      "How RepoHive splits its public marketing site, docs, platform console, and core backend services with Temporal, PostgreSQL RLS, and isolated sandboxes.",
    sections: [
      {
        id: "org-layout",
        heading: "4-Repository Organization Layout",
        paragraphs: [
          "The github.com/repohive organization separates deployable web surfaces from the tightly coupled Python backend so each surface deploys independently without polyrepo schema friction.",
        ],
        table: {
          headers: ["Repository", "Live Subdomain", "Responsibility"],
          rows: [
            ["repohive/core", "platform.repohive.stashdev.com/api/*", "FastAPI control plane, Temporal workers, and 9 shared Python packages"],
            ["repohive/site", "repohive.stashdev.com", "Public SEO marketing site with interactive Live Hive Codebase hero"],
            ["repohive/platform", "platform.repohive.stashdev.com", "Logged-in control plane with same-origin /api/* proxy"],
            ["repohive/docs", "docs.repohive.stashdev.com", "Searchable documentation site (this site)"],
          ],
        },
      },
      {
        id: "core-packages",
        heading: "Core Python Workspace",
        paragraphs: [
          "Inside repohive/core, 9 library packages under packages/* serve 2 independently scalable deployables under services/*: repohive_api (FastAPI) and repohive_worker (Temporal).",
        ],
        code: {
          label: "repohive/core package map",
          language: "text",
          code: `packages/
  contracts/      Pydantic v2 contracts, OpenAPI spec, policy models
  db/             Async SQLAlchemy 2.0, PostgreSQL RLS, Alembic migrations
  policy/         Deterministic .agents/policy.json evaluator & Write Gate
  github/         GitHub App JWT auth, webhook verification, PR writer
  llm/            LiteLLM multi-provider router + AES-256-GCM BYOK keys
  sandbox/        Ephemeral drivers: docker, ecs (Fargate), e2b, local
  agents/         The 7-bot Hive implementations
  billing/        Plan catalog, 20 typed feature gates, Stripe / self-hosted
  observability/  Structured logs, SSE event bus, OpenTelemetry hooks
services/
  api/            FastAPI HTTP control plane & webhook receiver
  worker/         Temporal workflow & activity workers`,
        },
      },
      {
        id: "tenant-isolation",
        heading: "PostgreSQL RLS & Sandbox Drivers",
        paragraphs: [
          "Every tenant-scoped table enforces PostgreSQL Row-Level Security keyed on tenant_id. Tenant BYOK provider keys and GitHub App PEM private keys are encrypted at rest with tenant-bound AES-256-GCM wrapping keys.",
          "Sandboxes run via pluggable drivers (SANDBOX_DRIVER=docker|ecs|e2b). The short-lived read-only clone token is deleted before the bot loop executes, and containers default to read-only root filesystems with dropped Linux capabilities.",
        ],
      },
    ],
  },
  {
    slug: "agents",
    href: "/agents",
    group: "Core Concepts",
    title: "The 7-Bot Hive & Trusted Write Gate",
    shortTitle: "The 7-Bot Hive",
    description:
      "Meet the 7 specialized RepoHive bots—triage, fix, review, rebase, bump_deps, plan, and build—and learn how every write is verified.",
    sections: [
      {
        id: "bot-catalog",
        heading: "Specialized Autonomous Bots",
        paragraphs: [
          "Each bot has a narrow responsibility, a default skill prompt (overridable via .agents/skills/<bot>.md), and explicit tool and diff budgets.",
        ],
        table: {
          headers: ["Bot", "Trigger", "Output"],
          rows: [
            ["triage", "New or labeled issue", "Reproduces issue, classifies severity/labels, links suspect files, optionally dispatches fix"],
            ["fix", "Issue or failing CI run", "Writes minimal patch, runs repo verification suite, proposes scoped PR"],
            ["review", "Opened or synchronized PR", "Audits diff against architecture rules, secret patterns, and edge cases"],
            ["rebase", "Behind-base PR or merge conflict", "Rebases branch cleanly onto main and re-verifies CI checks"],
            ["bump_deps", "Scheduled or manual run", "Upgrades outdated/vulnerable dependencies and verifies lockfile + tests"],
            ["plan", "RFC / feature issue", "Produces structured multi-step implementation plan for human approval"],
            ["build", "Approved Plan", "Implements approved plan steps inside sandbox and opens a verified PR"],
          ],
        },
      },
      {
        id: "trusted-write-gate",
        heading: "How the Trusted Write Gate Works",
        paragraphs: [
          "When a bot finishes inside its sandbox, it returns a structured AgentReport and unified diff to the Temporal worker. Before anything touches GitHub, the control plane executes four deterministic checks:",
        ],
        bullets: [
          "Base-SHA Policy Pinning: loads .agents/policy.json from the trusted base commit, never from the PR branch.",
          "Path Allowlist & Denylist: rejects patches touching protected paths such as .agents/** or .github/workflows/** unless explicitly permitted.",
          "Secret & Diff Budget Scan: blocks high-entropy credentials, private key headers, and diffs exceeding max_changed_files or max_changed_lines.",
          "Approval Gate Check: routes sensitive operations to /dashboard/approvals when require_approval is enabled.",
        ],
      },
    ],
  },
  {
    slug: "github-app",
    href: "/github-app",
    group: "Getting Started",
    title: "1-Click GitHub App Setup & Webhooks",
    shortTitle: "GitHub App Setup",
    description:
      "Register your RepoHive GitHub App in one click via App Manifests, configure webhook endpoints, and manage repository permissions.",
    sections: [
      {
        id: "manifest-flow",
        heading: "1-Click GitHub App Manifest Flow",
        paragraphs: [
          "For self-hosted deployments, you never have to hand-copy PEM files or webhook secrets into .env. Open https://platform.repohive.stashdev.com/dashboard/setup and click Register GitHub App. RepoHive submits a pre-configured App Manifest to GitHub, exchanges the temporary code on callback, and stores the encrypted App ID, PEM key, and webhook secret directly in PostgreSQL.",
        ],
        code: {
          label: "Webhook endpoint URL",
          language: "text",
          code: `POST https://platform.repohive.stashdev.com/api/v1/webhooks/github`,
        },
      },
      {
        id: "permissions",
        heading: "Minimum Repository Permissions",
        paragraphs: [
          "RepoHive requests the smallest GitHub permission set required for the 7 bots to operate:",
        ],
        table: {
          headers: ["Permission", "Access", "Used By"],
          rows: [
            ["Contents", "Read & Write", "Opening bot branches and pushing verified patches via Write Gate"],
            ["Pull requests", "Read & Write", "Creating fix/deps/build PRs, posting review comments, rebasing"],
            ["Issues", "Read & Write", "Triaging new issues, applying labels, posting plan proposals"],
            ["Checks & Commit statuses", "Read", "Inspecting failing CI runs and verifying green builds"],
            ["Metadata", "Read", "Listing connected repositories in the Platform Console"],
          ],
        },
      },
      {
        id: "webhook-verification",
        heading: "Webhook HMAC Verification",
        paragraphs: [
          "Every incoming delivery on /api/v1/webhooks/github is verified with constant-time HMAC-SHA256 using X-Hub-Signature-256 and deduplicated by X-GitHub-Delivery ID before enqueuing a Temporal workflow.",
        ],
      },
    ],
  },
  {
    slug: "policies",
    href: "/policies",
    group: "Core Concepts",
    title: ".agents/ Policy Configuration & Dry-Run Mode",
    shortTitle: ".agents/ Policies",
    description:
      "Configure per-repository bot permissions, path allowlists, verification commands, and dry-run guardrails in .agents/policy.json.",
    sections: [
      {
        id: "policy-json",
        heading: "Anatomy of .agents/policy.json",
        paragraphs: [
          "Commit .agents/policy.json and .agents/environment.json to your default branch (or generate them via the Guided Setup Wizard). RepoHive validates both files strictly against Pydantic v2 schemas at base_sha.",
        ],
        code: {
          label: ".agents/policy.json",
          language: "json",
          code: `{
  "version": 1,
  "dry_run": false,
  "denied_paths": [".agents/**", ".github/workflows/**", "**/.env*"],
  "max_changed_files": 15,
  "max_changed_lines": 600,
  "verify_commands": [
    "uv run ruff check .",
    "uv run pytest -q"
  ],
  "agents": {
    "triage": { "enabled": true, "require_approval": false },
    "fix": { "enabled": true, "require_approval": false },
    "review": { "enabled": true, "require_approval": false },
    "rebase": { "enabled": true, "require_approval": false },
    "bump_deps": { "enabled": true, "require_approval": true },
    "plan": { "enabled": true, "require_approval": true },
    "build": { "enabled": true, "require_approval": true }
  }
}`,
        },
      },
      {
        id: "dry-run-mode",
        heading: "Safe Rollout with Dry-Run Mode",
        paragraphs: [
          "Set dry_run: true when onboarding a high-traffic repository. Bots still execute full sandbox loops, run verification tests, and stream live logs to the Platform Console, but the Trusted Write Gate halts before opening PRs or posting GitHub comments—recording the exact proposed diff for inspection.",
        ],
      },
    ],
  },
  {
    slug: "self-hosting",
    href: "/self-hosting",
    group: "Operations",
    title: "Self-Hosting Guide (Linux VPS & Oracle Cloud)",
    shortTitle: "Self-Hosting",
    description:
      "Deploy all 4 RepoHive services (core, site, platform, docs) on a single arm64 or amd64 Linux host behind Caddy automatic HTTPS.",
    sections: [
      {
        id: "host-layout",
        heading: "Recommended Host Layout",
        paragraphs: [
          "All 4 RepoHive Dockerfiles support linux/arm64 (including Oracle Cloud VM.Standard.A1.Flex Ampere instances) and linux/amd64. Clone the 4 repositories as siblings under /opt/repohive:",
        ],
        code: {
          label: "Server directory setup",
          language: "bash",
          code: `sudo mkdir -p /opt/repohive && cd /opt/repohive
git clone https://github.com/repohive/core.git
git clone https://github.com/repohive/site.git
git clone https://github.com/repohive/platform.git
git clone https://github.com/repohive/docs.git

cp core/.env.example core/.env
# Edit core/.env with strong POSTGRES_PASSWORD and LLM API keys
cp core/docker-compose.prod.yml /opt/repohive/docker-compose.prod.yml
docker compose -f docker-compose.prod.yml up -d --build`,
        },
      },
      {
        id: "caddy-https",
        heading: "Caddy Automatic HTTPS Reverse Proxy",
        paragraphs: [
          "Point your three DNS A records (repohive.stashdev.com, docs.repohive.stashdev.com, platform.repohive.stashdev.com) to your server or load balancer public IP, then route them through Caddy:",
        ],
        code: {
          label: "/etc/caddy/Caddyfile",
          language: "caddyfile",
          code: `repohive.stashdev.com {
    reverse_proxy 127.0.0.1:3100
}

platform.repohive.stashdev.com {
    reverse_proxy 127.0.0.1:3101
}

docs.repohive.stashdev.com {
    reverse_proxy 127.0.0.1:3102
}`,
        },
      },
      {
        id: "scaling-workers",
        heading: "Scaling Temporal Workers Independently",
        paragraphs: [
          "Because repohive_worker polls Temporal independently of repohive_api, you can scale worker replicas up or down at any time without restarting the API or dropping webhooks:",
        ],
        code: {
          label: "Scale workers",
          language: "bash",
          code: `docker compose -f /opt/repohive/docker-compose.prod.yml up -d --scale worker=3`,
        },
      },
    ],
  },
  {
    slug: "api-reference",
    href: "/api-reference",
    group: "Reference",
    title: "REST API, SSE Streaming & Webhook Replay",
    shortTitle: "API Reference",
    description:
      "Key FastAPI control plane endpoints under /api/v1, real-time SSE log streaming, and webhook replay.",
    sections: [
      {
        id: "endpoints",
        heading: "Core Control Plane Endpoints",
        paragraphs: [
          "All endpoints are served under https://platform.repohive.stashdev.com/api/v1 (proxied same-origin by repohive/platform to the internal FastAPI container).",
        ],
        table: {
          headers: ["Method & Path", "Auth", "Description"],
          rows: [
            ["GET /api/v1/health", "Public", "Liveness and database connectivity check"],
            ["POST /api/v1/webhooks/github", "HMAC-SHA256", "Ingests GitHub App events and dispatches Temporal workflows"],
            ["GET /api/v1/runs", "Session / Bearer", "Lists recent Hive bot runs with status and diff metadata"],
            ["GET /api/v1/runs/{id}/events", "Session / Bearer", "Server-Sent Events (SSE) live log stream for a run"],
            ["POST /api/v1/runs/{id}/rollback", "Session / Bearer", "Opens a verified revert PR or closes a bot PR in one click"],
            ["POST /api/v1/controls/kill-switch", "Session / Bearer", "Immediately halts all active and queued bot runs for the tenant"],
            ["GET /api/v1/entitlements", "Session / Bearer", "Returns resolved plan and 20 typed feature gates"],
            ["POST /api/v1/public/contact", "Public", "Submits contact inquiry from repohive.stashdev.com/contact"],
          ],
        },
      },
      {
        id: "sse-example",
        heading: "Streaming Live Run Logs (SSE)",
        paragraphs: [
          "Subscribe to real-time sandbox tool calls, verification output, and Write Gate decisions via standard Server-Sent Events:",
        ],
        code: {
          label: "curl SSE stream",
          language: "bash",
          code: `curl -N -H "Authorization: Bearer $API_BEARER_TOKEN" \
  https://platform.repohive.stashdev.com/api/v1/runs/<run-id>/events`,
        },
      },
    ],
  },
  {
    slug: "controls-and-rollbacks",
    href: "/controls-and-rollbacks",
    group: "Operations",
    title: "Kill Switch, Approvals & 1-Click Rollbacks",
    shortTitle: "Controls & Rollbacks",
    description:
      "Operate autonomous bots safely with the global kill switch, per-repo pause, human approval queue, and 1-click rollbacks.",
    sections: [
      {
        id: "kill-switch",
        heading: "Global Kill Switch & Repo Pause",
        paragraphs: [
          "Every workspace includes an instant Global Kill Switch in /dashboard/settings and the top console bar. Flipping it prevents the Temporal worker from starting new activities and aborts pending writes at the Trusted Write Gate. Individual repositories can also be paused in /dashboard/repos without affecting other repos.",
        ],
        callout: {
          tone: "warn",
          title: "Fail-closed Write Gate",
          body: "Even if a sandbox run is mid-flight when the kill switch is engaged, the Trusted Write Gate re-checks tenant and repo pause state immediately before writing to GitHub.",
        },
      },
      {
        id: "approval-queue",
        heading: "Human Approval Queue",
        paragraphs: [
          "Any bot configured with require_approval: true pauses after verification and posts its full diff, test output, and risk summary to /dashboard/approvals. Approving triggers the Write Gate immediately; rejecting archives the patch cleanly.",
        ],
      },
      {
        id: "rollbacks",
        heading: "1-Click PR & Commit Rollbacks",
        paragraphs: [
          "Open /dashboard/rollbacks to inspect every write RepoHive has made across your repositories. Clicking Rollback either closes an unmerged bot PR and deletes its branch, or creates a clean git revert PR for a merged commit—with full audit trail logging.",
        ],
      },
    ],
  },
  {
    slug: "billing-and-entitlements",
    href: "/billing-and-entitlements",
    group: "Reference",
    title: "Plans, 20 Feature Gates & Entitlement Overrides",
    shortTitle: "Billing & Entitlements",
    description:
      "How RepoHive's typed entitlement engine governs plans, self-hosted bypass mode, beta flags, and tenant overrides.",
    sections: [
      {
        id: "self-hosted-bypass",
        heading: "Self-Hosted Mode vs. Managed Cloud",
        paragraphs: [
          "When SELF_HOSTED=true is set in repohive/core, Stripe billing checks are bypassed cleanly and all self-hosted capabilities are unlocked. In managed cloud mode (SELF_HOSTED=false), Stripe webhooks synchronize subscription tiers directly into the tenant entitlement ledger.",
        ],
      },
      {
        id: "feature-gates",
        heading: "20 Typed Feature Gates",
        paragraphs: [
          "Both backend routes (repohive_billing) and the Platform Console (<FeatureGate />) evaluate the same 20 typed feature gates, supporting plan defaults, beta feature flags, and per-tenant overrides:",
        ],
        bullets: [
          "Core bots: agent_triage, agent_fix, agent_review, agent_rebase, agent_bump_deps, agent_plan, agent_build",
          "Execution & security: custom_sandbox_drivers, byok_llm_keys, dry_run_mode, approval_queue, one_click_rollback",
          "Observability & scale: sse_live_logs, audit_log_export, webhook_replay, multi_repo_policies, dedicated_workers",
          "Enterprise controls: sso_saml, custom_egress_allowlist, priority_support",
        ],
      },
    ],
  },
];

export function getDocPage(slug: string): DocPage {
  const found = DOC_PAGES.find((p) => p.slug === slug);
  if (!found) {
    throw new Error(`Unknown doc slug: ${slug}`);
  }
  return found;
}
