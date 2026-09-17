import { createFileRoute } from "@tanstack/react-router";
import { PlaceholderPage } from "@/pages/Placeholder";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — LIFEPath AI" },
      { name: "description", content: "Reset your LIFEPath AI password. This area is coming soon." },
      { property: "og:title", content: "Reset Password — LIFEPath AI" },
      { property: "og:description", content: "Reset your LIFEPath AI password. This area is coming soon." },
    ],
  }),
  component: () => <PlaceholderPage titleKey="placeholder.forgot" />,
});
