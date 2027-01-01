import { House } from "lucide-react";
import { useTranslations } from "next-intl";

import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";

import { Link } from "@/i18n/navigation";

import { MobileNavigation } from "./mobile-navigation";

export function AppHeader() {
  const t = useTranslations("Navigation");

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background px-3 sm:px-6">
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
    </header>
  );
}
