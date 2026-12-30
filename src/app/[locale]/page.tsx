import { useLocale, useTranslations } from "next-intl";

import {
  Card,
  CardHeader,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";

import { Link } from "@/i18n/navigation";

export default function HomePage() {
  const t = useTranslations("HomePage");
  const locale = useLocale();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-3 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {t("title")}
          </h1>

          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>

        <CardFooter className="justify-center">
          <nav
            aria-label={t("language")}
            className="flex items-center gap-4 text-sm"
          >
            <Link
              href="/"
              locale="fr"
              lang="fr"
              aria-current={locale === "fr" ? "page" : undefined}
              className={
                locale === "fr"
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:underline"
              }
            >
              Français
            </Link>

            <Link
              href="/"
              locale="en"
              lang="en"
              aria-current={locale === "en" ? "page" : undefined}
              className={
                locale === "en"
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:underline"
              }
            >
              English
            </Link>
          </nav>
        </CardFooter>
      </Card>
    </main>
  );
}
