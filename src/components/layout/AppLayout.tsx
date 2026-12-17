import { Link, Outlet, useLocation } from "react-router-dom";
import { FileDown } from "lucide-react";
import { AppSidebar } from "./AppSidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

const routeTitles: Record<string, string> = {
  "/": "Tổng quan",
  "/tasks": "Công việc tuần",
  "/reports": "Xuất báo cáo",
  "/settings": "Cài đặt mặc định",
};

export function AppLayout() {
  const { pathname } = useLocation();
  const currentTitle =
    routeTitles[pathname] ??
    Object.entries(routeTitles).find(
      ([path]) => path !== "/" && pathname.startsWith(path),
    )?.[1] ??
    "Trang chủ";

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />

        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/60">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink render={<Link to="/" />}>
                      Weekly Report
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                render={<Link to="/reports" />}
              >
                <FileDown className="size-4" />
                <span className="hidden sm:inline">Xuất báo cáo</span>
              </Button>
            </div>
          </header>

          <main className="flex-1 p-4 md:p-6">
            <div className="mx-auto w-full max-w-6xl space-y-6">
              <Outlet />
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
