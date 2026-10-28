import { createFileRoute } from "@tanstack/react-router";
import { OpportunitiesPage } from "@/pages/Opportunities";

export const Route = createFileRoute("/_authenticated/opportunities")({
  head: () => ({
    meta: [
      { title: "Local Livelihood Opportunities — LIFEPath AI" },
      {
        name: "description",
        content:
          "Discover verified local jobs, apprenticeships, training centres, and government livelihood schemes aligned with your skills and chosen pathway.",
      },
      { property: "og:title", content: "Local Livelihood Opportunities — LIFEPath AI" },
      {
        property: "og:description",
        content:
          "Discover verified local jobs, apprenticeships, training centres, and government livelihood schemes aligned with your skills and chosen pathway.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OpportunitiesPage,
});
