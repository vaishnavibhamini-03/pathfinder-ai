import { useId, useState, type ComponentProps } from "react";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { dictionaries, type TranslationKey } from "@/translations";
import { cn } from "@/lib/utils";

const fieldClasses =
  "min-h-12 w-full rounded-xl bg-background px-4 py-3 text-[15px] text-foreground ring-1 ring-input placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

/** Label in the active language, with the other language underneath. */
export function BilingualLabel({ htmlFor, labelKey }: { htmlFor: string; labelKey: TranslationKey }) {
  const { language, t } = useLanguage();
  const other = language === "en" ? "te" : "en";
  return (
    <label htmlFor={htmlFor} className="grid gap-0.5">
      <span className="text-[15px] font-medium">{t(labelKey)}</span>
      <span className="text-[13px] text-muted-foreground">{dictionaries[other][labelKey]}</span>
    </label>
  );
}

export function FormError({ id, message }: { id?: string | undefined; message?: string | null | undefined }) {
  return (
    <p id={id} aria-live="polite" className="min-h-5 text-[13px] text-destructive">
      {message ? (
        <span className="inline-flex items-center gap-1.5">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          {message}
        </span>
      ) : null}
    </p>
  );
}

type FieldProps = Omit<ComponentProps<"input">, "id"> & {
  labelKey: TranslationKey;
  error?: string | null | undefined;
  hint?: string | undefined;
};

export function AuthInput({ labelKey, error, hint, className, ...props }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="grid gap-2">
      <BilingualLabel htmlFor={id} labelKey={labelKey} />
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(fieldClasses, error && "ring-destructive", className)}
        {...props}
      />
      {hint ? <p className="text-[13px] text-muted-foreground">{hint}</p> : null}
      <FormError id={errorId} message={error} />
    </div>
  );
}

export function PasswordInput({ labelKey, error, hint, className, ...props }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const [visible, setVisible] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="grid gap-2">
      <BilingualLabel htmlFor={id} labelKey={labelKey} />
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(fieldClasses, "pr-14", error && "ring-destructive", className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t("auth.hidePassword") : t("auth.showPassword")}
          aria-pressed={visible}
          className="absolute inset-y-1 right-1 grid w-11 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {visible ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
        </button>
      </div>
      {hint ? <p className="text-[13px] text-muted-foreground">{hint}</p> : null}
      <FormError id={errorId} message={error} />
    </div>
  );
}

export function OTPInput({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string | null | undefined;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="grid gap-0.5">
        <span className="text-[15px] font-medium">{dictionaries.en["auth.otp.label"]}</span>
        <span className="text-[13px] text-muted-foreground">{dictionaries.te["auth.otp.label"]}</span>
      </label>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          fieldClasses,
          "text-center text-2xl font-semibold tracking-[0.5em]",
          error && "ring-destructive",
        )}
      />
      <FormError id={errorId} message={error} />
    </div>
  );
}
