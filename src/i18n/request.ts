import * as rootParams from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { routing } from "./routing";

const dictionaries = {
  fr: () => import("../../messages/fr.json"),
  en: () => import("../../messages/en.json"),
};

export default getRequestConfig(async ({ locale }) => {
  const requestedLocale = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requestedLocale)) {
    notFound();
  }

  const messages = (await dictionaries[requestedLocale]()).default;

  return {
    locale: requestedLocale,
    messages,
  };
});
