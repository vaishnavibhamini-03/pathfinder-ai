import { createFileRoute } from "@tanstack/react-router";
import { LearningPathPage } from "@/pages/LearningPath";

export const Route = createFileRoute("/_authenticated/learning-path")({
  head: () => ({
    meta: [
      { title: "NSQF Qualification Alignment — LIFEPath AI" },
      { name: "description", content: "Explore NSQF national vocational qualifications aligned with your livelihood pathways." },
      { property: "og:title", content: "NSQF Qualification Alignment — LIFEPath AI" },
      { property: "og:description", content: "Explore NSQF national vocational qualifications aligned with your livelihood pathways." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <LearningPathPage />,
});
