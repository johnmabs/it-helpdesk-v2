"use client";

import { useLocale, useTranslations } from "next-intl";

import { getPathname, usePathname } from "@/i18n/navigation";

import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const languageNames = {
  fr: "Français",
  en: "English",
} as const;

export function LanguageSwitcher() {
  const t = useTranslations("Preferences");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <nav
      aria-label={t("language")}
      className="inline-flex items-center gap-1 rounded-md border p-1"
    >
      {routing.locales.map((language) => {
        const isActive = locale === language;

        return (
          <a
            key={language}
            href={getPathname({
              href: pathname,
              locale: language,
            })}
            lang={language}
            hrefLang={language}
            aria-label={languageNames[language]}
            aria-current={isActive ? "page" : undefined}
            title={languageNames[language]}
            className={cn(
              "rounded px-2 py-1 text-xs font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {language.toUpperCase()}
          </a>
        );
      })}
    </nav>
  );
}
