import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import "dayjs/locale/en";

import viCommon from "./locales/vi/common.json";
import viErrors from "./locales/vi/errors.json";
import viProject from "./locales/vi/project.json";
import viLogs from "./locales/vi/logs.json";

import enCommon from "./locales/en/common.json";
import enErrors from "./locales/en/errors.json";
import enProject from "./locales/en/project.json";
import enLogs from "./locales/en/logs.json";

export const SUPPORTED_LANGUAGES = ["vi", "en"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const defaultNS = "common";

export const resources = {
  vi: {
    common: viCommon,
    errors: viErrors,
    project: viProject,
    logs: viLogs,
  },
  en: {
    common: enCommon,
    errors: enErrors,
    project: enProject,
    logs: enLogs,
  },
} as const;

function syncDocumentAndDateLocale(lng: string) {
  const normalized: SupportedLanguage = lng.startsWith("en") ? "en" : "vi";
  dayjs.locale(normalized);
  if (typeof document !== "undefined") {
    document.documentElement.lang = normalized;
  }
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    defaultNS,
    fallbackLng: "vi",
    supportedLngs: SUPPORTED_LANGUAGES,
    nonExplicitSupportedLngs: true,
    ns: ["common", "errors", "project", "logs"],
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "weekly_report_lang",
    },
    interpolation: {
      escapeValue: false,
    },
  });

syncDocumentAndDateLocale(i18n.resolvedLanguage || i18n.language || "vi");
i18n.on("languageChanged", syncDocumentAndDateLocale);

export default i18n;
