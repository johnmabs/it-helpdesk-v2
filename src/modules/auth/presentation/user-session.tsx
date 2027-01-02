import { LogIn, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

import type { SessionUser } from "../infrastructure/session";

import { SignOutButton } from "./sign-out-button";

type UserSessionProps = Readonly<{
  user: SessionUser | null;
}>;

export function UserSession({ user }: UserSessionProps) {
  const t = useTranslations("Session");

  if (!user) {
    return (
      <Button variant="outline" asChild>
        <Link href="/login">
          <LogIn aria-hidden="true" />

          {t("signIn")}
        </Link>
      </Button>
    );
  }

  return (
    <div className="flex min-w-0 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
          <UserRound
            className="size-4 text-muted-foreground"
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium" title={user.name}>
            {user.name}
          </p>

          <p className="truncate text-xs text-muted-foreground">
            {t(`roles.${user.role}`)}
          </p>
        </div>
      </div>

      <SignOutButton />
    </div>
  );
}
