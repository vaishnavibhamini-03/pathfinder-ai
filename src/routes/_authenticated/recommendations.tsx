import { createFileRoute } from "@tanstack/react-router";
import { RecommendationsPage } from "@/pages/Recommendations";

export const Route = createFileRoute("/_authenticated/recommendations")({
  head: () => ({
    meta: [
      { title: "My Recommendations — LIFEPath AI" },
      { name: "description", content: "Personalized livelihood and career pathway recommendations based on your skills." },
      { property: "og:title", content: "My Recommendations — LIFEPath AI" },
      { property: "og:description", content: "Personalized livelihood and career pathway recommendations based on your skills." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RecommendationsPage,
});
