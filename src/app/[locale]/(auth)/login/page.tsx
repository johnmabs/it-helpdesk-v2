import { getTranslations } from "next-intl/server";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

import { LoginForm } from "@/modules/auth/presentation/login-form";

import { redirectIfAuthenticated } from "@/modules/auth/presentation/page-access";

export default async function LoginPage() {
  await redirectIfAuthenticated();

  const t = await getTranslations("LoginPage");

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl">{t("title")}</h1>
        </CardTitle>

        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>

      <CardContent>
        <LoginForm />
      </CardContent>
    </Card>
  );
}
