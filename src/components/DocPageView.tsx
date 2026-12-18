import Link from "next/link";
import { ArrowLeft, ArrowRight, Info, AlertTriangle } from "lucide-react";
import { DOC_PAGES, type DocPage } from "@/lib/docs-data";
import { CodeBlock } from "./CodeBlock";

export function DocPageView({ page }: { page: DocPage }) {
  const idx = DOC_PAGES.findIndex((p) => p.slug === page.slug);
  const prev = idx > 0 ? DOC_PAGES[idx - 1] : null;
  const next = idx < DOC_PAGES.length - 1 ? DOC_PAGES[idx + 1] : null;

  return (
    <div className="flex gap-10">
      <article className="flex-1 min-w-0 max-w-3xl space-y-10">
        <header className="space-y-3 pb-6 border-b border-[#ddd8cc]">
          <div className="font-mono text-xs uppercase tracking-wider text-[#c23e1b]">
            {page.group}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl tracking-tight text-[#141413]">
            {page.title}
          </h1>
          <p className="text-base text-[#52514c] leading-relaxed">{page.description}</p>
        </header>

        <div className="space-y-10">
          {page.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
              <h2 className="font-semibold text-xl sm:text-2xl tracking-tight text-[#141413]">
                {section.heading}
              </h2>

              {section.paragraphs.map((p, i) => (
                <p key={i} className="text-[15px] text-[#3a3934] leading-relaxed">
                  {p}
                </p>
              ))}

              {section.bullets && (
                <ul className="list-disc pl-5 space-y-2 text-[15px] text-[#3a3934]">
                  {section.bullets.map((b, i) => (
                    <li key={i} className="leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}

              {section.callout && (
                <div
                  className={
                    "rounded-lg border p-4 flex items-start gap-3 text-sm " +
                    (section.callout.tone === "warn"
                      ? "border-[#c23e1b]/40 bg-[#c23e1b]/5 text-[#141413]"
                      : "border-[#0f766e]/35 bg-[#0f766e]/5 text-[#141413]")
                  }
                >
                  {section.callout.tone === "warn" ? (
                    <AlertTriangle className="w-4 h-4 text-[#c23e1b] shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-4 h-4 text-[#0f766e] shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <div className="font-semibold">{section.callout.title}</div>
                    <p className="text-[#52514c] leading-relaxed">{section.callout.body}</p>
                  </div>
                </div>
              )}

              {section.code && (
                <CodeBlock code={section.code.code} label={section.code.label} />
              )}

              {section.table && (
                <div className="max-w-full overflow-x-auto rounded-lg border border-[#ddd8cc] bg-[#ffffff]">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#ddd8cc] bg-[#efece4]/70">
                        {section.table.headers.map((h) => (
                          <th
                            key={h}
                            className="py-2.5 px-4 font-mono text-xs uppercase tracking-wider text-[#52514c]"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ddd8cc]">
                      {section.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={
                                "py-2.5 px-4 align-top " +
                                (cIdx === 0
                                  ? "font-mono text-xs font-semibold text-[#141413]"
                                  : "text-[#52514c]")
                              }
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Prev / Next pagination */}
        <nav
          aria-label="Pagination"
          className="pt-8 mt-10 border-t border-[#ddd8cc] grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {prev ? (
            <Link
              href={prev.href}
              className="group rounded-lg border border-[#ddd8cc] bg-[#ffffff] p-4 hover:border-[#181816] transition-colors"
            >
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#52514c]">
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </div>
              <div className="mt-1 font-semibold text-sm text-[#141413] group-hover:text-[#c23e1b] transition-colors">
                {prev.shortTitle}
              </div>
            </Link>
          ) : (
            <div />
          )}

          {next && (
            <Link
              href={next.href}
              className="group rounded-lg border border-[#ddd8cc] bg-[#ffffff] p-4 text-right hover:border-[#181816] transition-colors"
            >
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#52514c]">
                Next
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
              <div className="mt-1 font-semibold text-sm text-[#141413] group-hover:text-[#c23e1b] transition-colors">
                {next.shortTitle}
              </div>
            </Link>
          )}
        </nav>
      </article>

      {/* Right-hand Table of Contents */}
      <aside className="hidden xl:block w-56 shrink-0">
        <div className="sticky top-24 space-y-3">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#52514c]">
            On this page
          </div>
          <ul className="space-y-2 border-l border-[#ddd8cc] pl-3.5 text-xs">
            {page.sections.map((s) => (
              <li key={s.id}>
                <a
                  href={"#" + s.id}
                  className="text-[#52514c] hover:text-[#c23e1b] transition-colors leading-snug block"
                >
                  {s.heading}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
