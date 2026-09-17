import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/pages/Placeholder";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register — LIFEPath AI" },
      { name: "description", content: "Create a LIFEPath AI account. This area is coming soon." },
      { property: "og:title", content: "Register — LIFEPath AI" },
      { property: "og:description", content: "Create a LIFEPath AI account. This area is coming soon." },
    ],
  }),
  component: () => <PlaceholderPage titleKey="placeholder.register" />,
});
