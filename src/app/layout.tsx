import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { DOCS_URL } from "@/lib/urls";
import { DocsShell } from "@/components/DocsShell";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(DOCS_URL),
  title: {
    default: "RepoHive Documentation",
    template: "%s | RepoHive Docs",
  },
  description:
    "Official documentation for RepoHive: 7-bot Hive architecture, self-hosting on Linux/Oracle Cloud, GitHub App setup, .agents/ policies, REST API, rollbacks, and billing.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: DOCS_URL,
    siteName: "RepoHive Docs",
    title: "RepoHive Documentation",
    description:
      "Deploy and operate RepoHive's 7 autonomous bots with zero-credential sandboxes and deterministic GitHub Write Gates.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var p;try{p=localStorage.getItem('repohive-theme');}catch(_){}if(p!=='dark'&&p!=='light')p='system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.setAttribute('data-theme',d?'dark':'light');e.setAttribute('data-theme-pref',p);})();",
          }}
        />
      </head>
      <body className="antialiased">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <DocsShell>{children}</DocsShell>
      </body>
    </html>
  );
}
