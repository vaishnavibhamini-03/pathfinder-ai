import { createFileRoute } from "@tanstack/react-router";
import { FeaturesPage } from "@/pages/Features";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — LIFEPath AI Platform Capabilities" },
      {
        name: "description",
        content:
          "Planned capabilities of LIFEPath AI: multilingual and voice interaction, skill assessment, skill gap analysis and NSQF-aligned pathways.",
      },
      { property: "og:title", content: "Features — LIFEPath AI Platform Capabilities" },
      {
        property: "og:description",
        content: "Multilingual interaction, voice assistance, skill mapping and NSQF-aligned guidance.",
      },
    ],
  }),
  component: FeaturesPage,
});
