import { getTranslations } from "next-intl/server";

import { requirePageSession } from "@/modules/auth/presentation/page-access";

export default async function DashboardPage() {
  await requirePageSession();

  const t = await getTranslations("DashboardPage");

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    </section>
  );
}
