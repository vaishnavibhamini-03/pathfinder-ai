import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/pages/Profile";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — LIFEPath AI" },
      { name: "description", content: "Manage your education, skills, experience and interests on LIFEPath AI." },
      { property: "og:title", content: "My Profile — LIFEPath AI" },
      { property: "og:description", content: "Manage your education, skills, experience and interests on LIFEPath AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});
