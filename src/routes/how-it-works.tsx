import { createFileRoute } from "@tanstack/react-router";
import { HowItWorksPage } from "@/pages/HowItWorks";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works — LIFEPath AI in Five Steps" },
      {
        name: "description",
        content:
          "From sharing your background to building a personalized pathway — the five steps behind LIFEPath AI guidance.",
      },
      { property: "og:title", content: "How It Works — LIFEPath AI in Five Steps" },
      {
        property: "og:description",
        content: "Tell us about you, map your skills, identify gaps and build your path.",
      },
    ],
  }),
  component: HowItWorksPage,
});
