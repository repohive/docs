"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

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
    <div className="min-w-0 max-w-full rounded-lg border border-[#2f2e2a] bg-[#181816] text-[#f7f5f0] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#2c2b27] bg-[#1f1f1c]">
        <span className="font-mono text-[11px] text-[#a39e93]">{label || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#c9c4b8] hover:text-[#f7f5f0] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#5eead4]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-xs sm:text-[13px] leading-relaxed overflow-x-auto font-mono text-[#f7f5f0]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
