import type { ParseKeys } from "i18next";
import { useTranslation } from "react-i18next";
import { Construction } from "lucide-react";

interface PlaceholderPageProps {
  titleKey: ParseKeys<"common">;
}

export function PlaceholderPage({ titleKey }: PlaceholderPageProps) {
  const { t } = useTranslation("common");

  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
      <Construction className="mb-3 size-8 text-muted-foreground" />
      <h1 className="text-lg font-semibold">{t(titleKey)}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("states.comingSoonDesc")}
      </p>
    </div>
  );
}
