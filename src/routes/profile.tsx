import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/pages/Profile";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Profile - LIFEPath AI" },
      { name: "description", content: "View and update your LIFEPath AI profile." },
      { property: "og:title", content: "My Profile - LIFEPath AI" },
      { property: "og:description", content: "View and update your LIFEPath AI profile." },
    ],
  }),
  component: ProfilePage,
});
