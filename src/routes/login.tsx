import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/pages/Login";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Login — LIFEPath AI" },
      { name: "description", content: "Sign in to LIFEPath AI with your mobile number or email address." },
      { property: "og:title", content: "Login — LIFEPath AI" },
      { property: "og:description", content: "Sign in to LIFEPath AI with your mobile number or email address." },
    ],
  }),
  component: LoginPage,
});
