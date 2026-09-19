import type { ComponentProps } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/Button";

export function LoadingButton({
  loading,
  loadingLabel,
  children,
  ...props
}: ComponentProps<typeof Button> & { loading?: boolean; loadingLabel?: string }) {
  return (
    <Button {...props} disabled={loading || props.disabled} aria-busy={loading || undefined}>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {loading ? loadingLabel ?? children : children}
    </Button>
  );
}

export function SuccessMessage({ message }: { message: string }) {
  return (
    <p aria-live="polite" className="inline-flex items-center gap-2 text-[15px] font-medium text-primary">
      <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
