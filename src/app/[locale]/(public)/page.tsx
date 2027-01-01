import { useTranslations } from "next-intl";

import {
  Card,
  CardHeader,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";

import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";

export default function HomePage() {
  const t = useTranslations("HomePage");

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-3 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {t("title")}
          </h1>

          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>

        <CardFooter className="flex flex-wrap justify-center gap-3">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </CardFooter>
      </Card>
    </main>
  );
}
