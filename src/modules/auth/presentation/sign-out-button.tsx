"use client";

import { useState } from "react";

import { hasLocale, useLocale, useTranslations } from "next-intl";

import { LoaderCircle, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

import { authClient } from "../infrastructure/auth-client";

export function SignOutButton() {
  const t = useTranslations("Session");
  const locale = useLocale();

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(false);

  async function handleSignOut() {
    if (isPending) {
      return;
    }

    setIsPending(true);
    setError(false);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error("Sign-out failed");
      }

      const loginPath = getPathname({
        href: "/login",
        locale: hasLocale(routing.locales, locale)
          ? locale
          : routing.defaultLocale,
      });

      window.location.replace(loginPath);
    } catch {
      setError(true);
      setIsPending(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col items-end gap-1">
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        aria-busy={isPending}
        onClick={handleSignOut}
      >
        {isPending ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : (
          <LogOut aria-hidden="true" />
        )}

        {isPending ? t("signingOut") : t("signOut")}
      </Button>

      {error && (
        <p
          role="alert"
          className="max-w-56 text-right text-xs text-destructive"
        >
          {t("signOutError")}
        </p>
      )}
    </div>
  );
}
