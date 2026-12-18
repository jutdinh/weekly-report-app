import type { ParseKeys } from "i18next";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FileDown } from "lucide-react";
import { ROUTES } from "@/constants";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";

const routeTitles: Record<string, ParseKeys<"common">> = {
  [ROUTES.HOME]: "nav.dashboard",
  [ROUTES.PROJECTS]: "nav.projects",
  [ROUTES.TASKS]: "nav.tasks",
  [ROUTES.REPORTS]: "nav.reports",
  [ROUTES.LOGS]: "nav.logs",
  [ROUTES.SETTINGS]: "nav.settings",
};

export function AppLayout() {
  const { t } = useTranslation("common");
  const { pathname } = useLocation();

  const currentTitleKey: ParseKeys<"common"> =
    routeTitles[pathname] ??
    Object.entries(routeTitles).find(
      ([path]) => path !== ROUTES.HOME && pathname.startsWith(path),
    )?.[1] ??
    "nav.dashboard";

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/95 px-4 backdrop-blur">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-1 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>{t(currentTitleKey)}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Button
              size="sm"
              variant="outline"
              render={<Link to={ROUTES.REPORTS} />}
            >
              <FileDown className="size-4" />
              <span className="hidden sm:inline">
                {t("actions.exportReport")}
              </span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
