import { z } from "zod";

export const createDocumentSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long").optional(),
});

export const updateDocumentSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().optional(),
});

export const shareDocumentSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  permission: z.enum(["viewer", "editor"]).default("viewer"),
});

export const updateShareSchema = z.object({
  permission: z.enum(["viewer", "editor"]),
});

export const importDocumentSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string(),
});

export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
export type ShareDocumentInput = z.infer<typeof shareDocumentSchema>;
export type UpdateShareInput = z.infer<typeof updateShareSchema>;
export type ImportDocumentInput = z.infer<typeof importDocumentSchema>;
