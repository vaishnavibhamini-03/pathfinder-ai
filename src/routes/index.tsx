import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/pages/Home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LIFEPath AI — Your Voice. Your Skills. Your Livelihood." },
      {
        name: "description",
        content:
          "An AI-powered multilingual assistant that understands your skills and interests, and guides you toward suitable training and employment pathways.",
      },
      { property: "og:title", content: "LIFEPath AI — Your Voice. Your Skills. Your Livelihood." },
      {
        property: "og:description",
        content:
          "Multilingual, AI-guided support for skills, training and livelihood decisions.",
      },
    ],
  }),
  component: HomePage,
});
