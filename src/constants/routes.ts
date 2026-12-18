export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  PROJECTS: "/projects",
  TASKS: "/tasks",
  REPORTS: "/reports",
  LOGS: "/logs",
  SETTINGS: "/settings",
} as const;

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES];
