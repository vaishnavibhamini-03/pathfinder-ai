import { createFileRoute } from "@tanstack/react-router";
import { AssessmentPage } from "@/pages/Assessment";

export const Route = createFileRoute("/_authenticated/assessment")({
  head: () => ({
    meta: [
      { title: "Skill Assessment — LIFEPath AI" },
      { name: "description", content: "A friendly guided conversation about your education, skills and goals." },
      { property: "og:title", content: "Skill Assessment — LIFEPath AI" },
      { property: "og:description", content: "A friendly guided conversation about your education, skills and goals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssessmentPage,
});
