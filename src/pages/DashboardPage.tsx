import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Archive,
  ArrowRight,
  CalendarCheck2,
  FileSpreadsheet,
  FolderKanban,
  History,
} from "lucide-react";
import { ROUTES } from "@/constants";
import { useAuth } from "@/contexts/AuthContext";
import { useActivityLogs } from "@/hooks/useActivityLogs";
import { useProjects } from "@/hooks/useProjects";
import { formatRelativeTime } from "@/utils/date";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardPage() {
  const { t } = useTranslation("common");
  const { user } = useAuth();

  const activeProjectsQuery = useProjects({
    archived: "false",
    page: 1,
    limit: 5,
    sortBy: "updatedAt",
    sortOrder: "desc",
  });

  const archivedProjectsQuery = useProjects({
    archived: "true",
    page: 1,
    limit: 1,
  });

  const recentLogsQuery = useActivityLogs({ page: 1, limit: 5 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("dashboard.welcome", { name: user?.name || user?.username || "" })}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("dashboard.subtitle")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.activeProjects")}
            </CardTitle>
            <FolderKanban className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {activeProjectsQuery.isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold">
                {activeProjectsQuery.data?.pagination.total ?? 0}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.archivedProjects")}
            </CardTitle>
            <Archive className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {archivedProjectsQuery.isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold">
                {archivedProjectsQuery.data?.pagination.total ?? 0}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.recentLogs")}
            </CardTitle>
            <History className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {recentLogsQuery.isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-bold">
                {recentLogsQuery.data?.pagination.total ?? 0}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">
                {t("dashboard.recentProjectsTitle")}
              </CardTitle>
              <CardDescription>
                {t("dashboard.recentProjectsDesc")}
              </CardDescription>
            </div>
            <Button
              size="sm"
              variant="ghost"
              render={<Link to={ROUTES.PROJECTS} />}
            >
              {t("actions.viewAll")}
              <ArrowRight className="ml-1 size-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {activeProjectsQuery.isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (activeProjectsQuery.data?.items.length ?? 0) === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                —
              </p>
            ) : (
              <div className="divide-y">
                {activeProjectsQuery.data?.items.map((project) => (
                  <div
                    key={project._id}
                    className="flex items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{project.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatRelativeTime(project.updatedAt)}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="shrink-0 font-mono text-xs"
                    >
                      v{project.version}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {t("dashboard.quickActionsTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button
              variant="outline"
              className="justify-start"
              render={<Link to={ROUTES.PROJECTS} />}
            >
              <FolderKanban className="mr-2 size-4" />
              {t("dashboard.manageProjects")}
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              render={<Link to={ROUTES.TASKS} />}
            >
              <CalendarCheck2 className="mr-2 size-4" />
              {t("dashboard.manageTasks")}
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              render={<Link to={ROUTES.REPORTS} />}
            >
              <FileSpreadsheet className="mr-2 size-4" />
              {t("dashboard.openReports")}
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              render={<Link to={ROUTES.LOGS} />}
            >
              <History className="mr-2 size-4" />
              {t("dashboard.openLogs")}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
