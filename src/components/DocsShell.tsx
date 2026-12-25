"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Menu, Search, X, ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { BrandMark } from "./BrandMark";
import { DOC_PAGES, type DocPage } from "@/lib/docs-data";
import { PLATFORM_URL, SITE_URL } from "@/lib/urls";

const GROUPS: DocPage["group"][] = [
  "Getting Started",
  "RepoHive Cloud",
  "Self-Hosting",
  "Bot Reference",
  "Configuration",
  "Operations",
  "Architecture & Security",
  "Reference",
];

export function DocsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return DOC_PAGES.map((p) => ({
        href: p.href,
        title: p.title,
        subtitle: p.description,
        group: p.group,
      }));
    }
    const hits: { href: string; title: string; subtitle: string; group: string }[] = [];
    for (const page of DOC_PAGES) {
      if (
        page.title.toLowerCase().includes(q) ||
        page.description.toLowerCase().includes(q)
      ) {
        hits.push({
          href: page.href,
          title: page.title,
          subtitle: page.description,
          group: page.group,
        });
      }
      for (const sec of page.sections) {
        const hay = (
          sec.heading +
          " " +
          sec.paragraphs.join(" ") +
          " " +
          (sec.bullets?.join(" ") ?? "")
        ).toLowerCase();
        if (hay.includes(q)) {
          hits.push({
            href: `${page.href}#${sec.id}`,
            title: `${page.shortTitle} → ${sec.heading}`,
            subtitle: sec.paragraphs[0] ?? page.description,
            group: page.group,
          });
        }
      }
    }
    return hits.slice(0, 12);
  }, [query]);

  const SidebarNav = (
    <nav aria-label="Documentation" className="space-y-6">
      {GROUPS.map((group) => {
        const items = DOC_PAGES.filter((p) => p.group === group);
        return (
          <div key={group} className="space-y-1.5">
            <div className="px-2.5 font-mono text-[11px] uppercase tracking-wider text-muted">
              {group}
            </div>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={
                        "block px-2.5 py-1.5 rounded-md text-sm transition-colors " +
                        (active
                          ? "bg-contrast text-contrast-fg font-medium"
                          : "text-muted hover:text-ink hover:bg-stone")
                      }
                    >
                      {item.shortTitle}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden p-2 rounded-md border border-line text-ink"
              aria-label="Toggle documentation menu"
              aria-expanded={mobileOpen}
              aria-controls="docs-mobile-nav"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark className="w-7 h-7" />
              <span className="font-semibold tracking-tight text-[15px]">RepoHive</span>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-stone text-muted border border-line">
                docs
              </span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search documentation"
            aria-keyshortcuts="Meta+K Control+K"
            className="ml-auto sm:ml-0 shrink-0 sm:shrink sm:flex-1 sm:min-w-0 sm:max-w-md inline-flex items-center justify-center sm:justify-between gap-2 p-2 sm:px-3 sm:py-1.5 rounded-md border border-line-strong bg-surface text-sm text-muted hover:border-contrast transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline truncate">Search documentation...</span>
            </span>
            <kbd className="hidden sm:inline-block font-mono text-[11px] px-1.5 py-0.5 rounded bg-stone text-muted border border-line">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle />

          <div className="hidden md:flex items-center gap-4 text-sm">
            <a
              href={SITE_URL}
              className="text-muted hover:text-ink transition-colors"
            >
              Website
            </a>
            <a
              href="https://github.com/repohive"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-muted hover:text-ink transition-colors"
            >
              GitHub
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={PLATFORM_URL + "/dashboard"}
              className="px-3.5 py-1.5 rounded-md bg-contrast text-contrast-fg font-medium hover:bg-accent transition-colors"
            >
              Open Cloud Console
            </a>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div id="docs-mobile-nav" className="lg:hidden border-b border-line bg-paper px-5 py-5">
          {SidebarNav}
        </div>
      )}

      <div className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 flex gap-8">
        <aside className="hidden lg:block w-60 shrink-0 py-8 border-r border-line pr-5">
          <div className="sticky top-24">{SidebarNav}</div>
        </aside>

        <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 py-8 sm:py-12">{children}</main>
      </div>

      {/* Instant ⌘K Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search documentation"
            className="w-[calc(100vw-2rem)] max-w-xl rounded-xl border border-line-strong bg-paper shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-line bg-surface">
              <Search className="w-4 h-4 text-muted" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bots, self-hosting, .agents/policy.json, API..."
                className="flex-1 min-w-0 bg-transparent text-sm text-ink outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs font-mono px-1.5 py-0.5 rounded bg-stone text-muted"
              >
                ESC
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-line">
              {searchResults.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted">
                  No documentation matches &ldquo;{query}&rdquo;.
                </div>
              ) : (
                searchResults.map((hit, idx) => (
                  <button
                    key={hit.href + "-" + idx}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery("");
                      router.push(hit.href);
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-stone transition-colors cursor-pointer"
                  >
                    <div className="rh-display-flex-row rh-items-center rh-justify-between rh-gap-8">
                      <span className="min-w-0 text-sm font-medium text-ink break-words">{hit.title}</span>
                      <span className="shrink-0 font-mono text-[10px] uppercase text-accent">
                        {hit.group}
                      </span>
                    </div>
                    <p className="text-xs text-muted line-clamp-1 mt-0.5">{hit.subtitle}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
