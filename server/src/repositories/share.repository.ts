import { db } from "../config/db";
import { createId } from "../utils";
import type { Share, SharePermission } from "../types";

export async function getSharesForDocument(documentId: string): Promise<Share[]> {
  const result = await db.execute({
    sql: "SELECT id, document_id, user_id, permission, created_at FROM shares WHERE document_id = ?",
    args: [documentId],
  });

  return result.rows.map((r) => {
    const row = r as Record<string, unknown>;
    return {
      id: row.id as string,
      documentId: row.document_id as string,
      userId: row.user_id as string,
      permission: row.permission as SharePermission,
      createdAt: row.created_at as string,
    };
  });
}

export async function createShare(
  documentId: string,
  userId: string,
  permission: SharePermission = "viewer"
): Promise<Share | null> {
  const id = createId();

  try {
    await db.execute({
      sql: "INSERT INTO shares (id, document_id, user_id, permission) VALUES (?, ?, ?, ?)",
      args: [id, documentId, userId, permission],
    });

    const result = await db.execute({
      sql: "SELECT * FROM shares WHERE id = ?",
      args: [id],
    });

    const row = result.rows[0] as Record<string, unknown>;
    return {
      id: row.id as string,
      documentId: row.document_id as string,
      userId: row.user_id as string,
      permission: row.permission as SharePermission,
      createdAt: row.created_at as string,
    };
  } catch {
    return null;
  }
}

export async function updateShare(
  id: string,
  permission: SharePermission
): Promise<Share | null> {
  await db.execute({
    sql: "UPDATE shares SET permission = ? WHERE id = ?",
    args: [permission, id],
  });

  const result = await db.execute({
    sql: "SELECT * FROM shares WHERE id = ?",
    args: [id],
  });

  if (!result.rows[0]) return null;
  const row = result.rows[0] as Record<string, unknown>;
  return {
    id: row.id as string,
    documentId: row.document_id as string,
    userId: row.user_id as string,
    permission: row.permission as SharePermission,
    createdAt: row.created_at as string,
  };
}

export async function deleteShare(id: string): Promise<boolean> {
  const result = await db.execute({
    sql: "DELETE FROM shares WHERE id = ?",
    args: [id],
  });

  return result.rowsAffected > 0;
}
