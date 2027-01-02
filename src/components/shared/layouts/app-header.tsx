import { House } from "lucide-react";
import { useTranslations } from "next-intl";

import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";

import { Link } from "@/i18n/navigation";

import type { SessionUser } from "@/modules/auth/infrastructure/session";
import { UserSession } from "@/modules/auth/presentation/user-session";

import { MobileNavigation } from "./mobile-navigation";

type AppHeaderProps = Readonly<{
  user: SessionUser | null;
}>;

export function AppHeader({ user }: AppHeaderProps) {
  const t = useTranslations("Navigation");

  return (
    <header className="sticky top-0 z-20 flex shrink-0 flex-col border-b bg-background xl:flex-row xl:items-center xl:gap-4 xl:px-6">
      <div className="flex h-14 min-w-0 items-center justify-between gap-2 px-3 sm:px-6 xl:flex-1 xl:px-0">
        <div className="flex min-w-0 items-center gap-2">
          <MobileNavigation />

          <Link
            href="/"
            aria-label={t("home")}
            className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <House className="size-4" aria-hidden="true" />

            <span className="hidden sm:inline">{t("home")}</span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
      </div>

      <div className="min-w-0 border-t px-3 py-2 sm:px-6 xl:max-w-sm xl:border-t-0 xl:border-l xl:pl-4 xl:pr-0">
        <UserSession user={user} />
      </div>
    </header>
  );
}
