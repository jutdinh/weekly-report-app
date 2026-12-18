import { useTranslation } from "react-i18next";
import { Check, Languages } from "lucide-react";
import type { SupportedLanguage } from "@/i18n";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LANGUAGES: { code: SupportedLanguage; short: string; labelKey: "language.vi" | "language.en" }[] = [
  { code: "vi", short: "VI", labelKey: "language.vi" },
  { code: "en", short: "EN", labelKey: "language.en" },
];

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation("common");
  const currentLang: SupportedLanguage = i18n.resolvedLanguage?.startsWith("en")
    ? "en"
    : "vi";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            aria-label={t("language.label")}
          />
        }
      >
        <Languages className="size-4" />
        <span className="text-xs font-medium uppercase">{currentLang}</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-36">
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => i18n.changeLanguage(lang.code)}
            className="justify-between"
          >
            <span>{t(lang.labelKey)}</span>
            {currentLang === lang.code && <Check className="size-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
