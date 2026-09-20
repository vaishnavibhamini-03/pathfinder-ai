import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/pages/Dashboard";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Dashboard — LIFEPath AI" },
      { name: "description", content: "Your LIFEPath AI dashboard: profile, skill assessment and learning path." },
      { property: "og:title", content: "Dashboard — LIFEPath AI" },
      { property: "og:description", content: "Your LIFEPath AI dashboard: profile, skill assessment and learning path." },
    ],
  }),
  component: DashboardPage,
});
