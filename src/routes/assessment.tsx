import { createFileRoute } from "@tanstack/react-router";
import { AssessmentPage } from "@/pages/Assessment";

export const Route = createFileRoute("/assessment")({
  head: () => ({
    meta: [
      { title: "Skill Assessment - LIFEPath AI" },
      { name: "description", content: "The LIFEPath AI skill assessment experience." },
      { property: "og:title", content: "Skill Assessment - LIFEPath AI" },
      { property: "og:description", content: "The LIFEPath AI skill assessment experience." },
    ],
  }),
  component: AssessmentPage,
});
