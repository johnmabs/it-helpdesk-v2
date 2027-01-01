"use client";

import { useSyncExternalStore } from "react";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

const subscribe = () => () => {};

export function ThemeSwitcher() {
  const t = useTranslations("Preferences");
  const { theme, setTheme } = useTheme();

  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <select
      aria-label={t("theme")}
      value={mounted ? (theme ?? "system") : "system"}
      disabled={!mounted}
      onChange={(event) => setTheme(event.target.value)}
      className="h-9 rounded-md border bg-background px-2 text-sm text-foreground disabled:opacity-50"
    >
      <option value="light">{t("light")}</option>

      <option value="dark">{t("dark")}</option>

      <option value="system">{t("system")}</option>
    </select>
  );
}
