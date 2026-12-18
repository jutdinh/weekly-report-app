import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/vi";
import "dayjs/locale/en";
import { STORAGE_KEYS } from "@/constants";

import viCommon from "./locales/vi/common.json";
import viErrors from "./locales/vi/errors.json";
import viAuth from "./locales/vi/auth.json";
import viProject from "./locales/vi/project.json";
import viTask from "./locales/vi/task.json";
import viLogs from "./locales/vi/logs.json";

import enCommon from "./locales/en/common.json";
import enErrors from "./locales/en/errors.json";
import enAuth from "./locales/en/auth.json";
import enProject from "./locales/en/project.json";
import enTask from "./locales/en/task.json";
import enLogs from "./locales/en/logs.json";

dayjs.extend(relativeTime);

export const SUPPORTED_LANGUAGES = ["vi", "en"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const defaultNS = "common";

export const resources = {
  vi: {
    common: viCommon,
    errors: viErrors,
    auth: viAuth,
    project: viProject,
    logs: viLogs,
    task: viTask,
  },
  en: {
    common: enCommon,
    errors: enErrors,
    auth: enAuth,
    project: enProject,
    logs: enLogs,
    task: enTask,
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
    ns: ["common", "errors", "auth", "project", "logs"],
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: STORAGE_KEYS.LANGUAGE,
    },
    interpolation: {
      escapeValue: false,
    },
  });

syncDocumentAndDateLocale(i18n.resolvedLanguage || i18n.language || "vi");
i18n.on("languageChanged", syncDocumentAndDateLocale);

export default i18n;
