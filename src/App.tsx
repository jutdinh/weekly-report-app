import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { ROUTES } from "@/constants";
import { AuthProvider } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { PublicOnlyRoute } from "@/components/shared/PublicOnlyRoute";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { ActivityLogsPage } from "@/pages/logs/ActivityLogsPage";
import { PlaceholderPage } from "@/pages/PlaceholderPage";
import { ProjectsPage } from "@/pages/projects/ProjectsPage";
import { TasksPage } from "./pages/tasks/TasksPage";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route
            path={ROUTES.FORGOT_PASSWORD}
            element={<ForgotPasswordPage />}
          />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path={ROUTES.HOME} element={<DashboardPage />} />
            <Route path={ROUTES.PROJECTS} element={<ProjectsPage />} />
            <Route path={ROUTES.TASKS} element={<TasksPage />} />
            <Route
              path={ROUTES.REPORTS}
              element={<PlaceholderPage titleKey="nav.reports" />}
            />
            <Route path={ROUTES.LOGS} element={<ActivityLogsPage />} />
            <Route
              path={ROUTES.SETTINGS}
              element={<PlaceholderPage titleKey="nav.settings" />}
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>

      <Toaster richColors position="top-right" closeButton duration={3000} />
    </AuthProvider>
  );
}
