export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export type SharePermission = "viewer" | "editor";

export interface Share {
  id: string;
  documentId: string;
  userId: string;
  permission: SharePermission;
  createdAt: string;
}
