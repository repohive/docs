import type { Metadata } from "next";
import { getDocPage } from "@/lib/docs-data";
import { DocPageView } from "@/components/DocPageView";

const page = getDocPage("");

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.href },
  openGraph: {
    title: `${page.title} | RepoHive Docs`,
    description: page.description,
    url: page.href,
  },
};

export default function Page() {
  return <DocPageView page={page} sharedInfoCalloutSection="what-is-repohive" />;
}
