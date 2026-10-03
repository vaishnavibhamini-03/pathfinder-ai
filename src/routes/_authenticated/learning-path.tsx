import { createFileRoute } from "@tanstack/react-router";
import { EmptyStudentPage } from "@/pages/EmptyStudentPage";

export const Route = createFileRoute("/_authenticated/learning-path")({
  head: () => ({
    meta: [
      { title: "Learning Path — LIFEPath AI" },
      { name: "description", content: "Your step-by-step learning path after completing your skill assessment." },
      { property: "og:title", content: "Learning Path — LIFEPath AI" },
      { property: "og:description", content: "Your step-by-step learning path after completing your skill assessment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <EmptyStudentPage type="learning" />,
});
