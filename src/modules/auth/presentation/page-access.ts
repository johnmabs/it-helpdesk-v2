import "server-only";

import { hasLocale } from "next-intl";
import { getLocale } from "next-intl/server";

import { notFound, redirect } from "next/navigation";

import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

import { AppError } from "@/lib/errors/app-error";

import {
  getCurrentSession,
  requireSession,
  type CurrentSession,
} from "../infrastructure/session";

async function redirectTo(href: "/login" | "/dashboard"): Promise<never> {
  const locale = await getLocale();

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  redirect(
    getPathname({
      href,
      locale,
    }),
  );
}

export async function requirePageSession(): Promise<CurrentSession> {
  try {
    return await requireSession();
  } catch (error) {
    if (error instanceof AppError && error.code === "UNAUTHENTICATED") {
      return redirectTo("/login");
    }

    throw error;
  }
}

export async function redirectIfAuthenticated(): Promise<void> {
  const session = await getCurrentSession();

  if (session) {
    await redirectTo("/dashboard");
  }
}
