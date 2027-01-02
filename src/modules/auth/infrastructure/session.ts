import "server-only";

import { headers } from "next/headers";

import { auth } from "./auth.server";

export async function getCurrentSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export type CurrentSession = NonNullable<
  Awaited<ReturnType<typeof getCurrentSession>>
>;

export type SessionUser = Pick<CurrentSession["user"], "name" | "role">;
