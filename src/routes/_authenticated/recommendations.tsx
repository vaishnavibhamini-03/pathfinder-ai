import { createFileRoute } from "@tanstack/react-router";
import { EmptyStudentPage } from "@/pages/EmptyStudentPage";

export const Route = createFileRoute("/_authenticated/recommendations")({
  head: () => ({
    meta: [
      { title: "My Recommendations — LIFEPath AI" },
      { name: "description", content: "Personalized livelihood recommendations after your skill assessment." },
      { property: "og:title", content: "My Recommendations — LIFEPath AI" },
      { property: "og:description", content: "Personalized livelihood recommendations after your skill assessment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <EmptyStudentPage type="recommendations" />,
});
