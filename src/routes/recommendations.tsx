import { createFileRoute } from "@tanstack/react-router";
import { Recommendations } from "@/pages/Recommendations";

export const Route = createFileRoute("/recommendations")({
  head: () => ({
    meta: [
      { title: "Recommendations - LIFEPath AI" },
      { name: "description", content: "Your personalized LIFEPath AI recommendations." },
      { property: "og:title", content: "Recommendations - LIFEPath AI" },
      { property: "og:description", content: "Your personalized LIFEPath AI recommendations." },
    ],
  }),
  component: () => <Recommendations />,
});
