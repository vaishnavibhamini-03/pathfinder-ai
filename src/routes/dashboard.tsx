import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/pages/Placeholder";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — LIFEPath AI" },
      { name: "description", content: "Your LIFEPath AI dashboard. This area is coming soon." },
      { property: "og:title", content: "Dashboard — LIFEPath AI" },
      { property: "og:description", content: "Your LIFEPath AI dashboard. This area is coming soon." },
    ],
  }),
  component: () => <PlaceholderPage titleKey="placeholder.dashboard" />,
});
