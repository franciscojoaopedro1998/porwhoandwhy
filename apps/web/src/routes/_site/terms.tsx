import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "#/components/legal/Legal";
import { legalDoc } from "#/content/legal";
import { seo } from "#/lib/seo";
import { getLocale } from "#/paraglide/runtime";

export const Route = createFileRoute("/_site/terms")({
  head: () => {
    const doc = legalDoc(getLocale(), "terms");
    return seo({ title: doc.title, description: doc.intro, path: "/terms" });
  },
  component: () => <LegalPage doc="terms" />,
});
