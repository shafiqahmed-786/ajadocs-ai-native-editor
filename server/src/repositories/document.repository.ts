import { db } from "../config/db";
import { createId } from "../utils";
import type { Document, DocumentWithOwner, DocumentFilters } from "../types";

function rowToDocument(row: Record<string, unknown>): Document {
  return {
    id: row.id as string,
    title: row.title as string,
    content: row.content as string,
    ownerId: row.owner_id as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function getDocumentById(
  id: string,
  requestingUserId: string
): Promise<DocumentWithOwner | null> {
  const docResult = await db.execute({
    sql: `
      SELECT d.*, u.email as owner_email, u.name as owner_name
      FROM documents d
      JOIN users u ON d.owner_id = u.id
      WHERE d.id = ?
    `,
    args: [id],
  });

  if (!docResult.rows[0]) return null;
  const row = docResult.rows[0] as Record<string, unknown>;

  const sharesResult = await db.execute({
    sql: `
      SELECT s.id, s.document_id, s.user_id, s.permission, s.created_at,
             u.email as user_email, u.name as user_name
      FROM shares s
      JOIN users u ON s.user_id = u.id
      WHERE s.document_id = ?
    `,
    args: [id],
  });

  const shares = sharesResult.rows.map((s) => {
    const sr = s as Record<string, unknown>;
    return {
      id: sr.id as string,
      documentId: sr.document_id as string,
      userId: sr.user_id as string,
      permission: sr.permission as "viewer" | "editor",
      createdAt: sr.created_at as string,
      user: {
        id: sr.user_id as string,
        email: sr.user_email as string,
        name: sr.user_name as string,
      },
    };
  });

  const isOwner = row.owner_id === requestingUserId;
  const share = shares.find((s) => s.userId === requestingUserId);
  const userPermission = isOwner ? "owner" : share?.permission;

  if (!userPermission) return null;

  return {
    ...rowToDocument(row),
    owner: {
      id: row.owner_id as string,
      name: row.owner_name as string,
      email: row.owner_email as string,
    },
    shares,
    userPermission: userPermission as "owner" | "viewer" | "editor",
  };
}

export async function getOwnedDocuments(
  userId: string,
  filters: DocumentFilters = {}
): Promise<Document[]> {
  const { search, sortBy = "updatedAt", sortOrder = "desc" } = filters;

  const sortColumn =
    sortBy === "updatedAt" ? "d.updated_at" :
    sortBy === "createdAt" ? "d.created_at" : "d.title";
  const order = sortOrder === "asc" ? "ASC" : "DESC";

  const args: (string | number)[] = [userId];
  let searchClause = "";
  if (search) {
    searchClause = "AND (d.title LIKE ? OR d.content LIKE ?)";
    args.push(`%${search}%`, `%${search}%`);
  }

  const result = await db.execute({
    sql: `
      SELECT d.id, d.title, d.content, d.owner_id, d.created_at, d.updated_at
      FROM documents d
      WHERE d.owner_id = ?
      ${searchClause}
      ORDER BY ${sortColumn} ${order}
    `,
    args,
  });

  return result.rows.map((r) => rowToDocument(r as Record<string, unknown>));
}

export async function getSharedDocuments(
  userId: string,
  filters: DocumentFilters = {}
): Promise<(Document & { owner: { id: string; email: string; name: string }; permission: string })[]> {
  const { search, sortBy = "updatedAt", sortOrder = "desc" } = filters;

  const sortColumn =
    sortBy === "updatedAt" ? "d.updated_at" :
    sortBy === "createdAt" ? "d.created_at" : "d.title";
  const order = sortOrder === "asc" ? "ASC" : "DESC";

  const args: (string | number)[] = [userId];
  let searchClause = "";
  if (search) {
    searchClause = "AND (d.title LIKE ? OR d.content LIKE ?)";
    args.push(`%${search}%`, `%${search}%`);
  }

  const result = await db.execute({
    sql: `
      SELECT d.id, d.title, d.content, d.owner_id, d.created_at, d.updated_at,
             u.email as owner_email, u.name as owner_name,
             s.permission
      FROM documents d
      JOIN shares s ON d.id = s.document_id
      JOIN users u ON d.owner_id = u.id
      WHERE s.user_id = ?
      ${searchClause}
      ORDER BY ${sortColumn} ${order}
    `,
    args,
  });

  return result.rows.map((r) => {
    const row = r as Record<string, unknown>;
    return {
      ...rowToDocument(row),
      owner: {
        id: row.owner_id as string,
        email: row.owner_email as string,
        name: row.owner_name as string,
      },
      permission: row.permission as string,
    };
  });
}

export async function createDocument(
  ownerId: string,
  title?: string
): Promise<Document> {
  const id = createId();
  const documentTitle = title || "Untitled";
  const defaultContent = JSON.stringify({ type: "doc", content: [] });

  await db.execute({
    sql: "INSERT INTO documents (id, title, content, owner_id) VALUES (?, ?, ?, ?)",
    args: [id, documentTitle, defaultContent, ownerId],
  });

  const result = await db.execute({
    sql: "SELECT * FROM documents WHERE id = ?",
    args: [id],
  });

  return rowToDocument(result.rows[0] as Record<string, unknown>);
}

export async function updateDocument(
  id: string,
  userId: string,
  updates: { title?: string; content?: string }
): Promise<Document | null> {
  const doc = await getDocumentById(id, userId);
  if (!doc) return null;
  if (doc.userPermission !== "owner" && doc.userPermission !== "editor") return null;

  const fields: string[] = [];
  const args: (string | number)[] = [];

  if (updates.title !== undefined) {
    fields.push("title = ?");
    args.push(updates.title);
  }

  if (updates.content !== undefined) {
    fields.push("content = ?");
    args.push(updates.content);
  }

  if (fields.length === 0) return rowToDocument(doc);

  fields.push("updated_at = datetime('now')");
  args.push(id);

  await db.execute({
    sql: `UPDATE documents SET ${fields.join(", ")} WHERE id = ?`,
    args,
  });

  const result = await db.execute({
    sql: "SELECT * FROM documents WHERE id = ?",
    args: [id],
  });

  return rowToDocument(result.rows[0] as Record<string, unknown>);
}

export async function deleteDocument(id: string, userId: string): Promise<boolean> {
  const doc = await getDocumentById(id, userId);
  if (!doc) return false;
  if (doc.userPermission !== "owner") return false;

  await db.execute({
    sql: "DELETE FROM documents WHERE id = ?",
    args: [id],
  });

  return true;
}

export async function duplicateDocument(
  id: string,
  userId: string
): Promise<Document | null> {
  const doc = await getDocumentById(id, userId);
  if (!doc) return null;
  if (doc.userPermission !== "owner" && doc.userPermission !== "editor") return null;

  return createDocument(userId, `${doc.title} (copy)`);
}