import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboardPage } from "@/pages/AdminDashboard";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard & Analytics — LIFEPath AI" },
      {
        name: "description",
        content:
          "Administrative telemetry, aggregate metrics, and system governance for LIFEPath AI.",
      },
      { property: "og:title", content: "Admin Dashboard & Analytics — LIFEPath AI" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <AdminDashboardPage />,
});
