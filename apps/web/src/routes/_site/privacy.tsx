import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "#/components/legal/Legal";
import { legalDoc } from "#/content/legal";
import { seo } from "#/lib/seo";
import { getLocale } from "#/paraglide/runtime";

export const Route = createFileRoute("/_site/privacy")({
  head: () => {
    const doc = legalDoc(getLocale(), "privacy");
    return seo({ title: doc.title, description: doc.intro, path: "/privacy" });
  },
  component: () => <LegalPage doc="privacy" />,
});
