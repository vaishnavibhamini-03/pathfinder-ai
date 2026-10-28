import { createFileRoute } from "@tanstack/react-router";
import { SkillGapsPage } from "@/pages/SkillGaps";

export const Route = createFileRoute("/_authenticated/skill-gaps")({
  head: () => ({
    meta: [
      { title: "Skill Gaps — LIFEPath AI" },
      { name: "description", content: "Personalized skill-gap analysis comparing your current skills with target livelihood pathways." },
      { property: "og:title", content: "Skill Gaps — LIFEPath AI" },
      { property: "og:description", content: "Personalized skill-gap analysis comparing your current skills with target livelihood pathways." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SkillGapsPage,
});
