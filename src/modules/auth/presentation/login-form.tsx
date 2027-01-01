"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useRouter } from "@/i18n/navigation";

import {
  loginSchema,
  type LoginInput,
} from "../application/schemas/login.schema";

import { authClient } from "../infrastructure/auth-client";

type FieldErrors = Partial<Record<keyof LoginInput, string>>;

export function LoginForm() {
  const t = useTranslations("LoginPage");
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    setFieldErrors({});
    setFormError(null);

    const formData = new FormData(event.currentTarget);

    const result = loginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;

      setFieldErrors({
        email: errors.email ? t("errors.invalidEmail") : undefined,

        password: errors.password ? t("errors.invalidPassword") : undefined,
      });

      return;
    }

    setIsPending(true);

    try {
      const { error } = await authClient.signIn.email({
        email: result.data.email,
        password: result.data.password,
        rememberMe: false,
      });

      if (error) {
        if (error.status === 401) {
          setFormError(t("errors.invalidCredentials"));
        } else if (error.status === 429) {
          setFormError(t("errors.tooManyRequests"));
        } else {
          setFormError(t("errors.unexpected"));
        }

        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setFormError(t("errors.unexpected"));
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isPending}
    >
      <fieldset disabled={isPending} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">{t("email")}</Label>

          <Input
            id="email"
            name="email"
            type="email"
            placeholder={t("emailPlaceholder")}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
          />

          {fieldErrors.email && (
            <p
              id="email-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">{t("password")}</Label>

          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              className="pr-10"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "password-error" : undefined
              }
            />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-1/2 -translate-y-1/2"
              aria-label={showPassword ? t("hidePassword") : t("showPassword")}
              aria-controls="password"
              onClick={() => {
                setShowPassword((previous) => !previous);
              }}
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" />
              ) : (
                <Eye aria-hidden="true" />
              )}
            </Button>
          </div>

          {fieldErrors.password && (
            <p
              id="password-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {fieldErrors.password}
            </p>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/25 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {formError}
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={isPending}>
          {isPending && (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          )}

          {isPending ? t("submitting") : t("submit")}
        </Button>
      </fieldset>
    </form>
  );
}
