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
      className={`${instrumentSerif.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="antialiased">
        <DocsShell>{children}</DocsShell>
      </body>
    </html>
  );
}
