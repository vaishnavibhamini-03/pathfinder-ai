import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/pages/ForgotPassword";

export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Reset Password — LIFEPath AI" },
      { name: "description", content: "Reset your LIFEPath AI password using your mobile number or email address." },
      { property: "og:title", content: "Reset Password — LIFEPath AI" },
      { property: "og:description", content: "Reset your LIFEPath AI password using your mobile number or email address." },
    ],
  }),
  component: ForgotPasswordPage,
});
