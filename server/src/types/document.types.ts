import type { User, Share, SharePermission } from "./user.types";

export interface Document {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentWithOwner extends Document {
  owner: Pick<User, "id" | "email" | "name">;
  shares: Array<Share & { user: Pick<User, "id" | "email" | "name"> }>;
  userPermission?: SharePermission | "owner";
}

export type SortField = "updatedAt" | "createdAt" | "title";
export type SortOrder = "asc" | "desc";

export interface DocumentFilters {
  search?: string;
  sortBy?: SortField;
  sortOrder?: SortOrder;
}
