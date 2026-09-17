import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/pages/Contact";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact LIFEPath AI" },
      {
        name: "description",
        content: "Send a question or suggestion to the LIFEPath AI team through a simple contact form.",
      },
      { property: "og:title", content: "Contact LIFEPath AI" },
      { property: "og:description", content: "Questions or suggestions? Send the LIFEPath AI team a message." },
    ],
  }),
  component: ContactPage,
});
