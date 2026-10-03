import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/pages/Dashboard";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — LIFEPath AI" },
      { name: "description", content: "Your LIFEPath AI dashboard: profile, skill assessment and journey." },
      { property: "og:title", content: "Dashboard — LIFEPath AI" },
      { property: "og:description", content: "Your LIFEPath AI dashboard: profile, skill assessment and journey." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});
