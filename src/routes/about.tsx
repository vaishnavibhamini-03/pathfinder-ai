import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/pages/About";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About LIFEPath AI — Accessible Livelihood Guidance" },
      {
        name: "description",
        content:
          "Why LIFEPath AI exists, how it approaches skills guidance, who it helps, and the vision behind the platform.",
      },
      { property: "og:title", content: "About LIFEPath AI — Accessible Livelihood Guidance" },
      {
        property: "og:description",
        content: "The problem, our approach, who it helps, and our vision for multilingual skills guidance.",
      },
    ],
  }),
  component: AboutPage,
});
