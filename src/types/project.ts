import type { PlatformType } from "@/constants";
import type { PaginationQuery } from "./pagination";

export interface ProjectItem {
  _id: string;
  name: string;
  platforms: PlatformType[];
  platformOtherText?: string;
  version: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProjectOptionItem = Pick<
  ProjectItem,
  "_id" | "name" | "version" | "platforms" | "platformOtherText" | "isArchived"
>;

export interface ProjectPayload {
  name: string;
  platforms: PlatformType[];
  platformOtherText?: string;
  version: string;
  isArchived?: boolean;
}

export interface ProjectListQuery extends PaginationQuery {
  archived?: "true" | "false" | "all";
  platform?: PlatformType | string;
}
