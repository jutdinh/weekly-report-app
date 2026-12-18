export const PLATFORM_OPTIONS = [
  "SaaS",
  "Desktop",
  "Mobile",
  "R-Link",
  "Other",
] as const;

export type PlatformType = (typeof PLATFORM_OPTIONS)[number];

export const DEFAULT_PROJECT_VERSION = "1.0.0.0";

export const PROJECT_ARCHIVE_TABS = ["active", "archived", "all"] as const;
export type ProjectArchiveFilter = (typeof PROJECT_ARCHIVE_TABS)[number];

export const PROJECT_SORT_OPTIONS = [
  { value: "updatedAt:desc", label: "filters.sortUpdatedDesc" },
  { value: "createdAt:desc", label: "filters.sortCreatedDesc" },
  { value: "name:asc", label: "filters.sortNameAsc" },
  { value: "name:desc", label: "filters.sortNameDesc" },
  { value: "version:desc", label: "filters.sortVersionDesc" },
] as const;

export type ProjectSortValue = (typeof PROJECT_SORT_OPTIONS)[number]["value"];
