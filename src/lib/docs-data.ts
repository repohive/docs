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
  group:
    | "Getting Started"
    | "RepoHive Cloud"
    | "Self-Hosting"
    | "Bot Reference"
    | "Configuration"
    | "Operations"
    | "Architecture & Security"
    | "Reference";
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
    title: "Introduction",
    shortTitle: "Introduction",
    description:
      "What RepoHive is, how its maintenance bots work, and how to choose between RepoHive Cloud and Self-Hosted.",
    sections: [
      {
        id: "what-is-repohive",
        heading: "What is RepoHive?",
        paragraphs: [
          "RepoHive puts a team of maintenance bots on your GitHub repositories. Seven specialized bots (triage, fix, review, rebase, bump_deps, plan, and build) triage issues, patch bugs, review pull requests, rebase stale branches, and upgrade dependencies, each inside an ephemeral, zero-credential sandbox.",
          "Every bot outputs a typed report and git patch. Only the trusted control plane outside the sandbox scans diffs for secret leaks, enforces path allowlists pinned to the base commit, and writes to GitHub through a deterministic Trusted Write Gate. Results arrive as GitHub comments, reviews, or pull requests that you approve.",
        ],
        callout: {
          tone: "info",
          title: "Security invariant enforced in CI",
          body: "import-linter guarantees that repohive_agents, repohive_sandbox, repohive_llm, and repohive_policy cannot import repohive_github. Untrusted sandbox code never holds a GitHub token.",
        },
      },
      {
        id: "two-ways-to-run",
        heading: "Two ways to run RepoHive",
        paragraphs: [
          "RepoHive is open source under the MIT license and runs the same bots and guardrails in two ways:",
        ],
        bullets: [
          "RepoHive Cloud: hosted by RepoHive. Sign in at platform.repohive.stashdev.com, install the RepoHive GitHub App, and add your own LLM key. Nothing to deploy.",
          "RepoHive Self-Hosted: the MIT-licensed stack, including the console, running on your own Linux server with Docker Compose. Your code and keys stay on your infrastructure.",
        ],
      },
      {
        id: "next-steps",
        heading: "Next step",
        paragraphs: [
          "Open Choose Cloud or Self-Hosted to pick your path, then follow the Cloud quickstart or the Self-Hosting guide.",
        ],
      },
    ],
  },
  {
    slug: "choose",
    href: "/choose",
    group: "Getting Started",
    title: "Choose Cloud or Self-Hosted",
    shortTitle: "Choose Your Path",
    description:
      "Compare RepoHive Cloud and RepoHive Self-Hosted, and pick the setup path that fits you.",
    sections: [
      {
        id: "comparison",
        heading: "Cloud vs. Self-Hosted",
        paragraphs: [
          "Both options run the same bots, sandboxes, policy engine, and console. The difference is who operates the servers.",
        ],
        table: {
          headers: ["", "RepoHive Cloud", "Self-Hosted"],
          rows: [
            ["Best for", "Developers and teams who want bots without running servers", "Teams that want code and keys on their own infrastructure"],
            ["Setup", "Sign up, install the hosted GitHub App, add your LLM key", "Linux server, Docker Compose, HTTPS, and your own GitHub App"],
            ["Console", "platform.repohive.stashdev.com", "Your own domain"],
            ["GitHub App", "The hosted RepoHive App", "Your own GitHub App, created from your console"],
            ["LLM", "Bring your own OpenAI, Anthropic, or OpenRouter key", "Bring your own OpenAI, Anthropic, or OpenRouter key"],
            ["Bots", "Depends on plan", "All 7 bots"],
            ["Price", "Free, Pro $29/mo, Team $99/mo, Enterprise custom", "Free, MIT license"],
          ],
        },
      },
      {
        id: "cloud-path",
        heading: "Start on RepoHive Cloud",
        paragraphs: [
          "Follow the RepoHive Cloud guide: sign up, install the GitHub App, add your LLM key, connect repositories, and merge the setup pull request.",
        ],
      },
      {
        id: "self-hosted-path",
        heading: "Self-host RepoHive",
        paragraphs: [
          "Follow the Self-Hosting guide: prepare a Linux host, start the Docker Compose stack behind HTTPS, then register your GitHub App from your own console.",
        ],
      },
    ],
  },
  {
    slug: "cloud",
    href: "/cloud",
    group: "RepoHive Cloud",
    title: "RepoHive Cloud Quickstart",
    shortTitle: "Cloud Quickstart",
    description:
      "Get RepoHive Cloud running on your repositories: sign up, install the GitHub App, add your LLM key, and trigger your first bot run.",
    sections: [
      {
        id: "sign-up",
        heading: "1. Create your workspace",
        paragraphs: [
          "Open https://platform.repohive.stashdev.com/signup and continue with GitHub or create an account with email. You land in the Guided Setup Wizard.",
        ],
      },
      {
        id: "github-app",
        heading: "2. Install the GitHub App",
        paragraphs: [
          "In step 1 of the wizard, install the RepoHive GitHub App on your account or organization and choose the repositories RepoHive may access. See GitHub App Setup for the permissions it requests.",
        ],
      },
      {
        id: "llm-key",
        heading: "3. Add your LLM key",
        paragraphs: [
          "In step 2, paste your own OpenAI, Anthropic, or OpenRouter API key, then pick a default model. Keys are encrypted at rest. RepoHive Cloud uses your own key on every plan.",
        ],
      },
      {
        id: "repos",
        heading: "4. Connect repositories and open the setup pull request",
        paragraphs: [
          "In step 3, select repositories, enable the bots you want, and choose a stack preset. Step 4 previews the generated .agents/environment.json and .agents/policy.json and opens a setup pull request. Review and merge it.",
        ],
      },
      {
        id: "first-run",
        heading: "5. Trigger your first run",
        paragraphs: [
          "Open an issue to see triage, or comment a slash command on an issue or pull request:",
          "A slash command only runs when the whole comment is exactly the command. Leading and trailing whitespace is ignored, but extra words on the same line or on later lines stop it from matching. Only newly created comments are checked, so editing an existing comment does nothing.",
          "The Guided Setup Wizard writes short commands such as `/fix` into `.agents/policy.json`, and those repositories also accept the `/repohive fix` form. A repository whose policy lists only `/repohive ...` commands, like the example in Policies, accepts only that form. `/repohive review` and `/repohive rebase` must be commented on a pull request.",
        ],
        code: {
          label: "Slash commands",
          language: "text",
          code: `/repohive triage
/repohive fix
/repohive review
/repohive rebase
/repohive bump-deps`,
        },
        bullets: [
          "Only users with write, maintain, or admin permission on the repository can trigger bots.",
          "Follow progress and logs under Runs in the console.",
          "Cloud Free includes the triage, fix, and review bots on public repositories. See Plans and Entitlements.",
        ],
      },
    ],
  },
  {
    slug: "self-hosting",
    href: "/self-hosting",
    group: "Self-Hosting",
    title: "Self-Hosting Guide",
    shortTitle: "Self-Hosting",
    description:
      "Run RepoHive on your own Linux server with Docker Compose, put it behind HTTPS, and connect your own GitHub App.",
    sections: [
      {
        id: "requirements",
        heading: "Requirements",
        paragraphs: [
          "You need a Linux server (amd64 or arm64) with Docker Engine and the Docker Compose plugin, Git, and a domain name pointed at the server. The worker starts bot sandboxes through the host Docker socket, so Docker must be available on the host.",
        ],
      },
      {
        id: "host-layout",
        heading: "1. Clone the repositories",
        paragraphs: [
          "The production Compose file in repohive/core builds the console, and optionally the marketing site and docs, from sibling checkouts. Clone the repositories side by side under /opt/repohive. The console (repohive/platform) is required; site and docs are optional.",
        ],
        code: {
          label: "Server directory setup",
          language: "bash",
          code: `sudo mkdir -p /opt/repohive && sudo chown "$USER" /opt/repohive && cd /opt/repohive
git clone https://github.com/repohive/core.git
git clone https://github.com/repohive/platform.git
# Optional: git clone https://github.com/repohive/site.git
# Optional: git clone https://github.com/repohive/docs.git

cp core/.env.example core/.env`,
        },
      },
      {
        id: "configure-env",
        heading: "2. Configure core/.env",
        paragraphs: [
          "Set a strong POSTGRES_PASSWORD and REPOHIVE_SECRET_KEY, and keep SELF_HOSTED=true. Set DEV_AUTH=false for a production server. GitHub App credentials and LLM keys are not stored in .env: you enter them in the console setup wizard, and they are stored encrypted in Postgres.",
          "Point the console and API URLs at your own domain, and allow it in CORS_ORIGINS. For example, if your console is https://hive.example.com:",
        ],
        code: {
          label: "core/.env (excerpt)",
          language: "bash",
          code: `REPOHIVE_ENV=production
SELF_HOSTED=true
DEV_AUTH=false
POSTGRES_PASSWORD=<strong-password>
REPOHIVE_SECRET_KEY=<random-secret>

DASHBOARD_URL=https://hive.example.com
API_PUBLIC_URL=https://hive.example.com
CORS_ORIGINS=["https://hive.example.com"]`,
        },
      },
      {
        id: "smtp-password-reset",
        heading: "Password reset email (SMTP)",
        paragraphs: [
          "Users can reset a forgotten password from /forgot-password on the console. Core emails a reset link to {DASHBOARD_URL}/reset-password?token=... that expires after 30 minutes, and a successful reset revokes the account's existing sessions. Outbound email is only sent when SMTP_HOST is set; otherwise the reset request still succeeds, but no reset email is delivered.",
          "Any SMTP provider works. With Resend, for example:",
        ],
        code: {
          label: "core/.env (SMTP for password reset)",
          language: "bash",
          code: `SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_USERNAME=resend
SMTP_PASSWORD=<smtp-api-key>
SMTP_FROM=RepoHive <no-reply@hive.example.com>
SMTP_USE_TLS=true`,
        },
        bullets: [
          "SMTP_USE_TLS=true (the default) upgrades the connection with STARTTLS.",
          "Use a sender address on a domain verified with your SMTP provider.",
          "Recreate the API container after changing these values.",
        ],
      },
      {
        id: "start-stack",
        heading: "3. Start the stack",
        paragraphs: [
          "Run Compose from inside the core/ directory. docker-compose.prod.yml builds the API and worker from core (context .) and the console from the sibling ../platform checkout, and reads core/.env, so copying it elsewhere breaks those paths. If you did not clone site or docs, remove those services from core/docker-compose.prod.yml first. The API listens on 127.0.0.1:8000 and the console on 127.0.0.1:3101, ready for a reverse proxy.",
        ],
        code: {
          label: "Start RepoHive",
          language: "bash",
          code: `cd /opt/repohive/core
docker compose -f docker-compose.prod.yml up -d --build

# Verify API health
curl -fsS http://127.0.0.1:8000/api/v1/health`,
        },
      },
      {
        id: "https",
        heading: "4. Put the console behind HTTPS",
        paragraphs: [
          "GitHub must reach your webhook endpoint over public HTTPS. With Caddy, route your console domain to the console container, which proxies /api/* to the API, and route /webhooks/github directly to the API on 127.0.0.1:8000:",
        ],
        code: {
          label: "/etc/caddy/Caddyfile",
          language: "caddyfile",
          code: `hive.example.com {
    reverse_proxy /webhooks/github 127.0.0.1:8000
    reverse_proxy 127.0.0.1:3101
}`,
        },
      },
      {
        id: "github-app",
        heading: "5. Create your GitHub App and add your LLM key",
        paragraphs: [
          "Open your console at https://hive.example.com, create the first workspace, and use the Guided Setup Wizard. Step 1 registers a pre-configured GitHub App through GitHub's App Manifest flow, or lets you enter an existing App ID, private key, and webhook secret. Step 2 stores your OpenAI, Anthropic, or OpenRouter key. Then connect repositories and merge the setup pull request. See GitHub App Setup for details.",
        ],
      },
      {
        id: "first-run",
        heading: "6. Trigger your first run",
        paragraphs: [
          "Open an issue for triage, or comment /repohive fix, /repohive review, /repohive rebase, or /repohive bump-deps on an issue or pull request.",
        ],
      },
      {
        id: "super-admin",
        heading: "Super-admin panel",
        paragraphs: [
          "Every RepoHive instance includes a built-in super-admin console on its admin. host, served directly at root paths: / (overview), /tenants, /tenants/[id], /contacts, /runs, and /audit (for example https://admin.repohive.stashdev.com/ and https://admin.repohive.stashdev.com/runs). Operator sign-in is at /login on that host. The old /admin path is not served and returns 404 on both the admin. and platform. hosts. It lists all workspaces and users with their plan, repositories, runs, and monthly sandbox minutes, lets an instance admin override a workspace plan or suspend and restore a workspace, manage repositories across workspaces, review support and contact requests, monitor and cancel runs across all workspaces, and review an audit log of every admin action.",
          "Nobody is a super-admin by default. Grant access by adding GitHub usernames to REPOHIVE_ADMIN_LOGINS or account email addresses to REPOHIVE_ADMIN_EMAILS in core/.env (comma-separated, case-insensitive), then recreate the API container. Signed-in admins see an Admin link in the console sidebar that opens the admin. host root; signed-in users who are not operators and open the admin. host are sent to /login?error=forbidden.",
        ],
        code: {
          label: "core/.env (super-admin allowlists)",
          language: "bash",
          code: `REPOHIVE_ADMIN_LOGINS=octocat,hubot
REPOHIVE_ADMIN_EMAILS=admin@example.com`,
        },
        callout: {
          tone: "warn",
          title: "Only allowlist accounts you control",
          body: "Password signup does not verify email ownership. Only add email addresses of existing accounts whose ownership you have confirmed.",
        },
      },
      {
        id: "scaling-workers",
        heading: "Scaling Temporal Workers Independently",
        paragraphs: [
          "Because the worker polls Temporal independently of the API, you can scale worker replicas up or down at any time without restarting the API or dropping webhooks:",
        ],
        code: {
          label: "Scale workers",
          language: "bash",
          code: `cd /opt/repohive/core
docker compose -f docker-compose.prod.yml up -d --scale worker=3`,
        },
      },
    ],
  },
  {
    slug: "github-app",
    href: "/github-app",
    group: "Self-Hosting",
    title: "1-Click GitHub App Setup & Webhooks",
    shortTitle: "GitHub App Setup",
    description:
      "Register your RepoHive GitHub App in one click via App Manifests, configure webhook endpoints, and manage repository permissions.",
    sections: [
      {
        id: "manifest-flow",
        heading: "1-Click GitHub App Manifest Flow",
        paragraphs: [
          "On RepoHive Cloud you install the hosted RepoHive GitHub App from the setup wizard. On a self-hosted instance, you never have to hand-copy PEM files or webhook secrets into .env. Open your own console (for example https://hive.example.com/dashboard/setup) and click Register GitHub App. RepoHive submits a pre-configured App Manifest to GitHub, exchanges the temporary code on callback, and stores the encrypted App ID, PEM key, and webhook secret directly in PostgreSQL.",
        ],
        code: {
          label: "Webhook endpoint URL",
          language: "text",
          code: `RepoHive Cloud:  POST https://platform.repohive.stashdev.com/webhooks/github
Self-Hosted:    POST https://<your-console-domain>/webhooks/github`,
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
          "Every incoming delivery on /webhooks/github is verified with constant-time HMAC-SHA256 using X-Hub-Signature-256 and deduplicated by X-GitHub-Delivery ID before enqueuing a Temporal workflow.",
        ],
      },
    ],
  },
  {
    slug: "agents",
    href: "/agents",
    group: "Bot Reference",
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
            ["triage", "New issue, or /repohive triage", "Reproduces issue, classifies severity/labels, links suspect files, optionally dispatches fix"],
            ["fix", "/repohive fix on an issue", "Writes minimal patch, runs repo verification suite, proposes scoped PR"],
            ["review", "Opened or updated PR, or /repohive review", "Audits diff against architecture rules, secret patterns, and edge cases"],
            ["rebase", "/repohive rebase on a PR", "Rebases branch cleanly onto main and re-verifies CI checks"],
            ["bump_deps", "/repohive bump-deps", "Upgrades outdated/vulnerable dependencies and verifies lockfile + tests"],
            ["plan", "/repohive plan on an issue", "Produces structured multi-step implementation plan for human approval"],
            ["build", "/repohive build", "Implements approved plan steps inside sandbox and opens a verified PR"],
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
          "Secret & Diff Budget Scan: blocks high-entropy credentials, private key headers, and diffs exceeding maxFilesChanged or maxDiffLines.",
          "Approval Gate Check: routes sensitive operations to /dashboard/approvals when requireWriteApproval is enabled.",
        ],
      },
    ],
  },
  {
    slug: "policies",
    href: "/policies",
    group: "Configuration",
    title: ".agents/ Policy & Environment Configuration",
    shortTitle: ".agents/ Policies",
    description:
      "Configure per-repository bot permissions, path allowlists, verification commands, and approval gates in .agents/policy.json, plus the sandbox settings in .agents/environment.json.",
    sections: [
      {
        id: "policy-json",
        heading: "Anatomy of .agents/policy.json",
        paragraphs: [
          "Commit .agents/policy.json and .agents/environment.json to your default branch (or generate them via the Guided Setup Wizard). RepoHive validates both files strictly against Pydantic v2 schemas at the base commit, and rejects unknown fields. Keys use camelCase, for example maxFilesChanged and requireWriteApproval.",
        ],
        code: {
          label: ".agents/policy.json",
          language: "json",
          code: `{
  "version": 1,
  "verify": {
    "setup": "npm ci",
    "commands": ["npm test"],
    "timeoutSec": 600
  },
  "triggers": {
    "commands": {
      "/repohive triage": "triage",
      "/repohive fix": "fix",
      "/repohive review": "review",
      "/repohive rebase": "rebase",
      "/repohive bump-deps": "bump_deps",
      "/repohive plan": "plan",
      "/repohive build": "build"
    },
    "labels": {
      "agent:triage": "triage",
      "agent:fix": "fix"
    },
    "authorAssociations": ["OWNER", "MEMBER", "COLLABORATOR"]
  },
  "agents": {
    "triage": { "enabled": true, "allow": ["**"] },
    "fix": {
      "enabled": true,
      "allow": ["src/**", "tests/**"],
      "deny": [".github/**", ".agents/**"]
    },
    "review": { "enabled": true, "allow": ["**"] },
    "rebase": { "enabled": true, "allow": ["**"], "deny": [".github/**", ".agents/**"] },
    "bump_deps": {
      "enabled": true,
      "allow": ["package.json", "package-lock.json"],
      "requireWriteApproval": true
    },
    "plan": { "enabled": true, "allow": ["**"] },
    "build": {
      "enabled": true,
      "allow": ["src/**", "tests/**"],
      "requireWriteApproval": true
    }
  },
  "maxFilesChanged": 15,
  "maxDiffLines": 1000,
  "mentionPolicy": "neutralize"
}`,
        },
      },
      {
        id: "policy-fields",
        heading: "Policy Fields",
        paragraphs: [
          "The main fields in .agents/policy.json:",
        ],
        table: {
          headers: ["Field", "Purpose"],
          rows: [
            ["verify.commands", "Commands run inside the sandbox to verify a change before any write"],
            ["triggers.commands", "Maps slash commands such as /repohive fix to bots"],
            ["triggers.labels", "Maps labels to bots"],
            ["triggers.allowedActors", "Optional list of GitHub logins allowed to trigger bots"],
            ["agents.<bot>.enabled", "Turns a bot on or off for the repository"],
            ["agents.<bot>.allow / deny", "Path globs the bot may or may not change"],
            ["agents.<bot>.requireWriteApproval", "Holds the bot's write for human approval in the console"],
            ["agents.<bot>.autoMerge", "Optional auto-merge rules for specific authors, paths, and checks"],
            ["maxFilesChanged / maxDiffLines", "Diff size limits enforced by the write gate"],
          ],
        },
      },
      {
        id: "environment-json",
        heading: ".agents/environment.json",
        paragraphs: [
          "The environment file describes the sandbox: the base image, setup commands, environment variables and network hosts the sandbox may use, and a timeout.",
        ],
        code: {
          label: ".agents/environment.json",
          language: "json",
          code: `{
  "baseImage": "node:22-slim",
  "setupCommands": ["npm ci"],
  "envAllowlist": ["CI"],
  "networkAllowlist": ["registry.npmjs.org"],
  "timeoutSeconds": 900
}`,
        },
      },
      {
        id: "preview-setup",
        heading: "Preview Before Opening the Setup Pull Request",
        paragraphs: [
          "The Guided Setup Wizard previews the generated .agents/ files before it opens the setup pull request, so you can review every rule before merging it into your default branch.",
        ],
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
          "Every workspace includes an instant Global Kill Switch in /dashboard/settings and the console Workspace Controls sidebar. Flipping it prevents the Temporal worker from starting new activities and aborts pending writes at the Trusted Write Gate. Individual repositories can also be paused in /dashboard/repos without affecting other repos.",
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
          "Any bot configured with requireWriteApproval: true pauses after verification and posts its full diff, test output, and risk summary to /dashboard/approvals. Approving triggers the Write Gate immediately; rejecting archives the patch cleanly.",
        ],
      },
      {
        id: "rollbacks",
        heading: "1-Click PR & Commit Rollbacks",
        paragraphs: [
          "Open /dashboard/rollbacks to inspect every write RepoHive has made across your repositories. Clicking Rollback executes the matching strategy: close_pr_delete_branch closes an unmerged bot PR and deletes its branch, revert_merged_pr opens an automated git revert PR for a merged commit (failing cleanly on post-merge conflicts without altering the receipt), and restore_policy restores the prior .agents/policy.json snapshot—all logged to the workspace audit trail.",
        ],
      },
      {
        id: "team-and-operations",
        heading: "Team Members, Alerts & Schedules",
        paragraphs: [
          "Workspace owners manage members under /dashboard/team: create copyable /invite/<token> invite links with the owner, maintainer, or viewer role, revoke pending invites, change roles, and remove members. The last owner cannot be removed or demoted. Team RBAC is available on Team and higher plans, and on Self-Hosted.",
        ],
        bullets: [
          "/dashboard/alerts: add Slack or Discord incoming webhooks, choose which events send alerts (run failures, approval waits, rollbacks, kill-switch toggles), and send a test alert.",
          "/dashboard/schedules: create 5-field cron schedules with an IANA timezone for recurring bot runs, enable or disable them, and trigger a run immediately with Run Now.",
          "/dashboard/settings → Custom Runner: override the server-wide sandbox driver for this workspace with Docker, AWS ECS, or E2B, and validate the configuration.",
          "/dashboard/settings → SSO & SCIM: configure a SAML 2.0 identity provider, copy the SP metadata, and mint or revoke SCIM v2 bearer tokens. Members can then use Sign in with SSO on /login.",
        ],
      },
    ],
  },
  {
    slug: "architecture",
    href: "/architecture",
    group: "Architecture & Security",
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
            ["POST /webhooks/github", "HMAC-SHA256", "Ingests GitHub App events and dispatches Temporal workflows"],
            ["GET /api/v1/runs", "Session / Bearer", "Lists recent Hive bot runs with status and diff metadata"],
            ["GET /api/v1/runs/{id}/steps", "Session / Bearer", "Returns step-by-step execution journal for a run"],
            ["GET /api/v1/logs/stream", "Session / Bearer", "Continuous Server-Sent Events (SSE) log stream with keepalive heartbeats"],
            ["POST /api/v1/logs/webhooks/{delivery_id}/replay", "Session / Bearer", "Re-dispatches a stored GitHub webhook payload through the workflow trigger pipeline"],
            ["POST /api/v1/rollbacks/{receipt_id}/execute", "Session / Bearer", "Executes close_pr_delete_branch, revert_merged_pr, or restore_policy from a write receipt"],
            ["GET /api/v1/team/members", "Session / Bearer", "Lists workspace members and pending role-based invites (Team+)"],
            ["POST /api/v1/team/invites", "Session / Bearer", "Creates a 7-day workspace invite link with owner, maintainer, or viewer role"],
            ["POST /api/v1/team/invites/{token}/accept", "Session / Bearer", "Accepts a workspace invite and switches the caller into the target workspace"],
            ["POST /api/v1/auth/forgot-password", "Public", "Initiates a 30-minute expiring password reset token without account enumeration"],
            ["POST /api/v1/auth/reset-password", "Public", "Validates a reset token, updates password hash, and revokes existing sessions"],
            ["POST /api/v1/controls/kill-switch", "Session / Bearer", "Immediately halts all active and queued bot runs for the tenant"],
            ["GET /api/v1/entitlements", "Session / Bearer", "Returns resolved plan and 20 typed feature gates"],
            ["GET/POST /api/v1/alerts/channels", "Session / Bearer", "Manages encrypted Slack Block Kit and Discord Embed incident alert webhooks (Pro+)"],
            ["POST /api/v1/alerts/channels/{id}/test", "Session / Bearer", "Sends a live test incident alert to a configured Slack or Discord channel"],
            ["GET/POST /api/v1/schedules", "Session / Bearer", "Creates and lists 5-field cron maintenance schedules with IANA timezones (beta; Enterprise, or Team with beta opt-in)"],
            ["POST /api/v1/schedules/{id}/trigger", "Session / Bearer", "Manually queues a scheduled maintenance run immediately"],
            ["GET/PUT /api/v1/settings/sandbox-runner", "Session / Bearer", "Configures per-tenant Docker, AWS ECS Fargate, or E2B MicroVM sandbox runners (beta; Enterprise, or Team with beta opt-in)"],
            ["POST /api/v1/settings/sandbox-runner/test", "Session / Bearer", "Validates custom sandbox runner configuration and records validation status"],
            ["GET/PUT /api/v1/sso/config", "Session (Owner)", "Configures SAML 2.0 Identity Provider metadata, X.509 cert, and verified domains (Enterprise)"],
            ["GET /api/v1/sso/metadata/{tenant_slug}", "Public", "Returns SAML 2.0 Service Provider EntityDescriptor XML metadata"],
            ["GET /api/v1/sso/start", "Public", "Initiates SAML 2.0 AuthnRequest redirect by work email domain or workspace slug"],
            ["POST /api/v1/sso/acs/{tenant_slug}", "Public (SAML)", "Verifies signed SAML 2.0 Response XML, provisions membership, and issues session cookie"],
            ["GET/POST/DELETE /api/v1/sso/scim-tokens", "Session (Owner)", "Mints and revokes SCIM v2 bearer provisioning tokens"],
            ["GET/POST/PATCH/DELETE /api/v1/scim/v2/Users", "Bearer (SCIM)", "SCIM v2 directory provisioning and deprovisioning for Enterprise workspaces"],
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
  https://platform.repohive.stashdev.com/api/v1/logs/stream`,
        },
      },
    ],
  },
  {
    slug: "billing-and-entitlements",
    href: "/billing-and-entitlements",
    group: "Reference",
    title: "Plans & Entitlements",
    shortTitle: "Plans & Entitlements",
    description:
      "RepoHive plans for Self-Hosted and Cloud, which bots each Cloud plan includes, and how feature gates are resolved.",
    sections: [
      {
        id: "plans",
        heading: "Plans",
        paragraphs: [
          "Self-Hosted is free under the MIT license. RepoHive Cloud has four plans, which differ by concurrency, monthly sandbox minutes, private repository access, and included bots. Every plan uses your own LLM key (BYOK); RepoHive does not supply or bill for LLM usage.",
          "Cloud counts active repositories across all GitHub installations in a workspace. Discovery alone uses no slots. A paused repository still occupies a slot until you deactivate it.",
        ],
        table: {
          headers: ["Plan", "Price", "Repositories", "Concurrency", "Sandbox minutes / month", "Bots"],
          rows: [
            ["Self-Hosted", "Free (MIT)", "Unlimited", "Your server's capacity", "Unlimited", "All 7 bots"],
            ["Cloud Free", "$0", "Up to 2 public repositories", "1 concurrent run", "60", "triage, fix, review"],
            ["Cloud Pro", "$29 / month", "Up to 10 repositories, private and public", "3 concurrent runs", "600", "Adds rebase, bump_deps"],
            ["Cloud Team", "$99 / month", "Up to 9,999 active repositories, private and public", "10 concurrent runs", "3,000", "All 7 bots, adds plan, build"],
            ["Cloud Enterprise", "Custom", "Up to 99,999 active repositories, private and public", "50 concurrent runs", "20,000", "All 7 bots"],
          ],
        },
      },
      {
        id: "self-hosted-bypass",
        heading: "Self-Hosted Mode vs. RepoHive Cloud",
        paragraphs: [
          "When SELF_HOSTED=true is set in repohive/core, Stripe billing is disabled and Cloud plan limits are not applied when runs start. Self-Hosted is the MIT-licensed stack, and console feature gates unlock every generally available feature, including human approval gates, so a run held for approval can always be approved or rejected. Beta features stay opt-in unless REPOHIVE_LICENSE_TIER=enterprise.",
          "In RepoHive Cloud (SELF_HOSTED=false), Stripe Checkout starts a Pro or Team subscription and the Stripe Billing Portal manages an existing one, both from Billing in the console. Stripe webhooks synchronize subscription tiers into the tenant entitlement ledger. Approving or rejecting a held run is never blocked by plan.",
        ],
      },
      {
        id: "feature-gates",
        heading: "20 Typed Feature Gates",
        paragraphs: [
          "Both the backend (repohive_billing) and the console evaluate the same 20 typed feature gates, supporting plan defaults, beta flags, and per-tenant overrides:",
        ],
        bullets: [
          "Bots: agent.triage, agent.review, agent.fix, agent.bump_deps, agent.rebase_merge, agent.plan_build",
          "Operations: ops.live_logs, ops.webhook_replay, ops.rollback_pr, ops.kill_switch, ops.approval_gates, ops.scheduled_runs, ops.slack_alerts",
          "Governance: gov.private_repos, gov.byok, gov.audit_log, gov.audit_export, gov.custom_sandbox_driver, gov.rbac_roles, gov.sso_saml",
        ],
        callout: {
          tone: "info",
          title: "All 20 Feature Gates Live",
          body: "Team RBAC invites, Slack & Discord incident alerts, scheduled cron maintenance runs, per-tenant custom sandbox runners (Docker, ECS Fargate, E2B), and SAML 2.0 SSO with SCIM v2 provisioning are all live in the console and REST API.",
        },
      },
      {
        id: "enterprise-features",
        heading: "Enterprise & Operations Capabilities",
        paragraphs: [
          "RepoHive ships production-ready operations and enterprise governance controls across Pro, Team, and Enterprise tiers (and Self-Hosted):",
        ],
        bullets: [
          "Slack & Discord Incident Alerts (ops.slack_alerts, Pro+): Configure encrypted incoming webhooks under Dashboard → Alerts to receive Slack Block Kit or Discord Embed notifications on run failures, approval gates, rollbacks, and kill-switch toggles, with 1-click test delivery.",
          "Scheduled Maintenance Runs (ops.scheduled_runs, beta; Enterprise by default, Team via beta opt-in): Define 5-field cron schedules with IANA timezones under Dashboard → Schedules for recurring bump_deps, rebase, triage, review, or fix runs, plus manual Run Now triggers.",
          "Per-Tenant Custom Sandbox Runners (gov.custom_sandbox_driver, beta; Enterprise by default, Team via beta opt-in): Override the global sandbox driver per workspace under Settings → Custom Runner with dedicated Docker, AWS ECS Fargate, or E2B Firecracker MicroVM configurations and encrypted API secrets.",
          "SAML 2.0 SSO & SCIM v2 Provisioning (gov.sso_saml, Enterprise): Configure Okta, Entra ID, or any SAML 2.0 IdP under Settings → SSO & SCIM with SP Metadata XML, signed Assertion Consumer Service (ACS) verification, Sign in with SSO on /login, and bearer-authenticated /api/v1/scim/v2/Users directory sync.",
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
