import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthInput, PasswordInput, FormError } from "@/components/auth/AuthField";
import { LoadingButton } from "@/components/auth/LoadingButton";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { validateIdentifier } from "@/lib/validation";

export function LoginPage() {
  const { t } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [identifierError, setIdentifierError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const idKey = validateIdentifier(identifier);
    const pwKey = password ? null : ("err.password.required" as const);
    setIdentifierError(idKey ? t(idKey) : null);
    setPasswordError(pwKey ? t(pwKey) : null);
    if (idKey || pwKey) return;

    setLoading(true);
    const result = await login({ identifier, password });
    setLoading(false);

    if (!result.ok) {
      setFormError(t("err.login.failed"));
      return;
    }
    void navigate({ to: "/dashboard" });
  }

  return (
    <AuthCard
      title={t("auth.login.title")}
      subtitle={t("auth.login.subtitle")}
      footer={
        <span className="text-muted-foreground">
          {t("auth.login.noAccount")}{" "}
          <Link to="/register" className="font-medium text-foreground underline underline-offset-4">
            {t("auth.login.createAccount")}
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <AuthInput
          labelKey="auth.identifier"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          autoComplete="username"
          inputMode="text"
          hint={t("auth.identifierHint")}
          error={identifierError}
        />

        <PasswordInput
          labelKey="auth.password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          error={passwordError}
        />

        <div className="-mt-1 text-right">
          <Link to="/forgot-password" className="text-[14px] text-muted-foreground underline underline-offset-4 hover:text-foreground">
            {t("auth.login.forgot")}
          </Link>
        </div>

        <FormError message={formError} />

        <LoadingButton type="submit" size="lg" className="w-full" loading={loading} loadingLabel={t("auth.login.loading")}>
          {t("auth.login.submit")}
        </LoadingButton>
      </form>
    </AuthCard>
  );
}
