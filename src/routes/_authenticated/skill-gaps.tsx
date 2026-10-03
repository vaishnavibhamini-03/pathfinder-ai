import { createFileRoute } from "@tanstack/react-router";
import { EmptyStudentPage } from "@/pages/EmptyStudentPage";

export const Route = createFileRoute("/_authenticated/skill-gaps")({
  head: () => ({
    meta: [
      { title: "Skill Gaps — LIFEPath AI" },
      { name: "description", content: "See the skills to build after completing your skill assessment." },
      { property: "og:title", content: "Skill Gaps — LIFEPath AI" },
      { property: "og:description", content: "See the skills to build after completing your skill assessment." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <EmptyStudentPage type="gaps" />,
});
