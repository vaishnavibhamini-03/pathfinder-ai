import { createFileRoute } from "@tanstack/react-router";
import { LearningPathPage } from "@/pages/LearningPath";

export const Route = createFileRoute("/learning-path")({
  head: () => ({
    meta: [
      { title: "Learning Path - LIFEPath AI" },
      { name: "description", content: "Your personalized LIFEPath AI learning path." },
      { property: "og:title", content: "Learning Path - LIFEPath AI" },
      { property: "og:description", content: "Your personalized LIFEPath AI learning path." },
    ],
  }),
  component: () => <LearningPathPage />,
});
