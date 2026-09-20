import { createFileRoute } from "@tanstack/react-router";
import { RegisterPage } from "@/pages/Register";

export const Route = createFileRoute("/register")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Create Account — LIFEPath AI" },
      { name: "description", content: "Create your LIFEPath AI account and start your skill and livelihood journey." },
      { property: "og:title", content: "Create Account — LIFEPath AI" },
      { property: "og:description", content: "Create your LIFEPath AI account and start your skill and livelihood journey." },
    ],
  }),
  component: RegisterPage,
});
