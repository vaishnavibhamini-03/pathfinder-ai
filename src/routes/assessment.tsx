import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/pages/Placeholder";

export const Route = createFileRoute("/assessment")({
  head: () => ({
    meta: [
      { title: "Skill Assessment — LIFEPath AI" },
      { name: "description", content: "The LIFEPath AI skill assessment experience is coming soon." },
      { property: "og:title", content: "Skill Assessment — LIFEPath AI" },
      { property: "og:description", content: "The LIFEPath AI skill assessment experience is coming soon." },
    ],
  }),
  component: () => <PlaceholderPage titleKey="placeholder.assessment" />,
});
