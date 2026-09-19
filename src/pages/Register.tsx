import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthInput, PasswordInput, FormError } from "@/components/auth/AuthField";
import { LoadingButton, SuccessMessage } from "@/components/auth/LoadingButton";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { validateFullName, validateIdentifier, validateMatch, validateNewPassword } from "@/lib/validation";

export function RegisterPage() {
  const { t, language } = useLanguage();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nameKey = validateFullName(fullName);
    const idKey = validateIdentifier(identifier);
    const pwKey = validateNewPassword(password);
    const matchKey = pwKey ? null : validateMatch(password, confirm);

    setErrors({
      fullName: nameKey ? t(nameKey) : null,
      identifier: idKey ? t(idKey) : null,
      password: pwKey ? t(pwKey) : null,
      confirm: matchKey ? t(matchKey) : null,
    });
    if (nameKey || idKey || pwKey || matchKey) return;

    setLoading(true);
    const result = await register({ fullName, identifier, password, preferredLanguage: language });
    setLoading(false);

    if (!result.ok) {
      setFormError(result.code === "account_exists" ? t("err.account.exists") : t("err.generic"));
      return;
    }
    setSuccess(true);
    setTimeout(() => void navigate({ to: "/dashboard" }), 700);
  }

  return (
    <AuthCard
      title={t("auth.register.title")}
      subtitle={t("auth.register.subtitle")}
      footer={
        <span className="text-muted-foreground">
          {t("auth.register.haveAccount")}{" "}
          <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
            {t("auth.register.login")}
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <AuthInput
          labelKey="auth.register.fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          autoComplete="name"
          error={errors["fullName"]}
        />

        <AuthInput
          labelKey="auth.identifier"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          autoComplete="username"
          hint={t("auth.identifierHint")}
          error={errors["identifier"]}
        />

        <PasswordInput
          labelKey="auth.register.createPassword"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          hint={t("auth.password.rule")}
          error={errors["password"]}
        />

        <PasswordInput
          labelKey="auth.register.confirmPassword"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          error={errors["confirm"]}
        />

        <FormError message={formError} />

        <LoadingButton
          type="submit"
          size="lg"
          className="w-full"
          loading={loading}
          loadingLabel={t("auth.register.loading")}
        >
          {t("auth.register.submit")}
        </LoadingButton>

        {success ? <SuccessMessage message={t("auth.register.success")} /> : null}
      </form>
    </AuthCard>
  );
}
