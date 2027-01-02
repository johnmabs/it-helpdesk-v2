import "server-only";

import { cache } from "react";
import { headers } from "next/headers";

import { AppError } from "@/lib/errors/app-error";

import { auth } from "./auth.server";

export const getCurrentSession = cache(async () => {
  return auth.api.getSession({
    headers: await headers(),

    query: {
      disableCookieCache: true,
    },
  });
});

export type CurrentSession = NonNullable<
  Awaited<ReturnType<typeof getCurrentSession>>
>;

export type SessionUser = Pick<CurrentSession["user"], "name" | "role">;

export async function requireSession(): Promise<CurrentSession> {
  const session = await getCurrentSession();

  if (!session) {
    throw new AppError("UNAUTHENTICATED", "Authentication is required");
  }

  return session;
}
