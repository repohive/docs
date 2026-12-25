"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@repohive/ui-components";

export function CodeBlock({
  code,
  label,
}: {
  code: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="min-w-0 max-w-full rounded-lg border border-panel-line bg-panel text-panel-fg overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-panel-line bg-panel-raised">
        <span className="font-mono text-[11px] text-panel-faint">{label || "code"}</span>
        <Button
          variant="ghost"
          size="sm"
          className="font-mono text-panel-muted hover:text-panel-fg"
          type="button"
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-ok-bright" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy
            </>
          )}
        </Button>
      </div>
      <pre className="p-4 text-xs sm:text-[13px] leading-relaxed overflow-x-auto font-mono text-panel-fg">
        <code>{code}</code>
      </pre>
    </div>
  );
}
