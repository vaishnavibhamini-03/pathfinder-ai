import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthInput, OTPInput, PasswordInput, FormError } from "@/components/auth/AuthField";
import { LoadingButton, SuccessMessage } from "@/components/auth/LoadingButton";
import { Button } from "@/components/Button";
import { useLanguage } from "@/context/LanguageContext";
import { validateIdentifier, validateMatch, validateNewPassword } from "@/lib/validation";
import { resetPassword, sendPasswordResetOTP, verifyOTP } from "@/services/authService";

type Step = "identifier" | "otp" | "reset" | "done";

export function ForgotPasswordPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("identifier");
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSendOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const idKey = validateIdentifier(identifier);
    setErrors({ identifier: idKey ? t(idKey) : null });
    if (idKey) return;

    setLoading(true);
    await sendPasswordResetOTP(identifier);
    setLoading(false);
    setNotice(null);
    setStep("otp");
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (otp.length !== 6) {
      setErrors({ otp: t("err.otp.incomplete") });
      return;
    }
    setLoading(true);
    const result = await verifyOTP(identifier, otp);
    setLoading(false);
    if (!result.ok) {
      setErrors({ otp: t("err.otp.invalid") });
      return;
    }
    setErrors({});
    setNotice(null);
    setStep("reset");
  }

  async function handleResend() {
    setLoading(true);
    await sendPasswordResetOTP(identifier);
    setLoading(false);
    setOtp("");
    setErrors({});
    setNotice(t("auth.otp.resent"));
  }

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const pwKey = validateNewPassword(password);
    const matchKey = pwKey ? null : validateMatch(password, confirm);
    setErrors({ password: pwKey ? t(pwKey) : null, confirm: matchKey ? t(matchKey) : null });
    if (pwKey || matchKey) return;

    setLoading(true);
    await resetPassword(identifier, password);
    setLoading(false);
    setPassword("");
    setConfirm("");
    setStep("done");
  }

  const titles: Record<Step, string> = {
    identifier: t("auth.forgot.title"),
    otp: t("auth.otp.title"),
    reset: t("auth.reset.title"),
    done: t("auth.reset.title"),
  };

  return (
    <AuthCard
      title={titles[step]}
      subtitle={step === "identifier" ? t("auth.forgot.subtitle") : step === "otp" ? t("auth.otp.help") : undefined}
      footer={
        step === "done" ? null : (
        <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
          {t("auth.reset.backToLogin")}
        </Link>
        )
      }
    >
      {step === "identifier" ? (
        <form onSubmit={handleSendOtp} noValidate className="grid gap-4">
          <AuthInput
            labelKey="auth.identifier"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            hint={t("auth.identifierHint")}
            error={errors["identifier"]}
          />
          <LoadingButton type="submit" size="lg" className="w-full" loading={loading} loadingLabel={t("auth.forgot.sending")}>
            {t("auth.forgot.sendOtp")}
          </LoadingButton>
        </form>
      ) : null}

      {step === "otp" ? (
        <form onSubmit={handleVerify} noValidate className="grid gap-4">
          <OTPInput value={otp} onChange={setOtp} error={errors["otp"]} />
          {notice ? <SuccessMessage message={notice} /> : null}
          <LoadingButton type="submit" size="lg" className="w-full" loading={loading} loadingLabel={t("auth.otp.verifying")}>
            {t("auth.otp.verify")}
          </LoadingButton>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="secondary" onClick={handleResend}>
              {t("auth.otp.resend")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setOtp("");
                setErrors({});
                setNotice(null);
                setStep("identifier");
              }}
            >
              {t("auth.otp.change")}
            </Button>
          </div>
        </form>
      ) : null}

      {step === "reset" ? (
        <form onSubmit={handleReset} noValidate className="grid gap-4">
          <PasswordInput
            labelKey="auth.reset.newPassword"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            hint={t("auth.password.rule")}
            error={errors["password"]}
          />
          <PasswordInput
            labelKey="auth.reset.confirmPassword"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            error={errors["confirm"]}
          />
          <FormError message={null} />
          <LoadingButton type="submit" size="lg" className="w-full" loading={loading} loadingLabel={t("auth.reset.loading")}>
            {t("auth.reset.submit")}
          </LoadingButton>
        </form>
      ) : null}

      {step === "done" ? (
        <div className="grid gap-5">
          <SuccessMessage message={t("auth.reset.success")} />
          <Button type="button" size="lg" className="w-full" onClick={() => void navigate({ to: "/login" })}>
            {t("auth.reset.backToLogin")}
          </Button>
        </div>
      ) : null}
    </AuthCard>
  );
}
