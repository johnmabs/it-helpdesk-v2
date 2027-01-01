import { useTranslations } from "next-intl";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function LoginPage() {
  const t = useTranslations("LoginPage");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{t("title")}</CardTitle>

        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
    </Card>
  );
}
