import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/pages/Placeholder";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — LIFEPath AI" },
      { name: "description", content: "Sign in to LIFEPath AI. This area is coming soon." },
      { property: "og:title", content: "Login — LIFEPath AI" },
      { property: "og:description", content: "Sign in to LIFEPath AI. This area is coming soon." },
    ],
  }),
  component: () => <PlaceholderPage titleKey="placeholder.login" />,
});
