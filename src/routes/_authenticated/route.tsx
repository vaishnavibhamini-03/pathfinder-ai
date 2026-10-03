import { createFileRoute } from "@tanstack/react-router";
import { StudentShell } from "@/components/student/StudentShell";

// Protected student area. Session lives in the browser (mock auth), so render client-side;
// StudentShell redirects to /login when no user is signed in.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: StudentShell,
});
