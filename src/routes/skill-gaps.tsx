import { createFileRoute } from "@tanstack/react-router";
import { SkillGaps } from "@/pages/SkillGaps";

export const Route = createFileRoute("/skill-gaps")({
  head: () => ({
    meta: [
      { title: "Skill Gaps - LIFEPath AI" },
      { name: "description", content: "Your personalized LIFEPath AI skill gaps." },
      { property: "og:title", content: "Skill Gaps - LIFEPath AI" },
      { property: "og:description", content: "Your personalized LIFEPath AI skill gaps." },
    ],
  }),
  component: () => <SkillGaps />,
});
