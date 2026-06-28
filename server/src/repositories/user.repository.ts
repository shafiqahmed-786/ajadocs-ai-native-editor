import { db } from "../config/db";
import type { User } from "../types/user.types";

function rowToUser(row: Record<string, unknown>): User {
  return {
    id: row.id as string,
    email: row.email as string,
    name: row.name as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function getUserById(id: string): Promise<User | null> {
  const result = await db.execute({
    sql: "SELECT id, email, name, created_at, updated_at FROM users WHERE id = ?",
    args: [id],
  });
  if (!result.rows[0]) return null;
  return rowToUser(result.rows[0] as Record<string, unknown>);
}

export async function getUserByEmail(
  email: string
): Promise<(User & { password: string }) | null> {
  const result = await db.execute({
    sql: "SELECT id, email, name, password, created_at, updated_at FROM users WHERE email = ?",
    args: [email.toLowerCase()],
  });
  if (!result.rows[0]) return null;
  const row = result.rows[0] as Record<string, unknown>;
  return {
    ...rowToUser(row),
    password: row.password as string,
  };
}

export async function searchUsers(
  query: string,
  excludeUserId: string
): Promise<User[]> {
  const result = await db.execute({
    sql: `
      SELECT id, email, name, created_at, updated_at
      FROM users
      WHERE id != ?
        AND (email LIKE ? OR name LIKE ?)
      LIMIT 10
    `,
    args: [excludeUserId, `%${query}%`, `%${query}%`],
  });
  return result.rows.map((r) => rowToUser(r as Record<string, unknown>));
}

export async function listAllUsers(excludeUserId: string): Promise<User[]> {
  const result = await db.execute({
    sql: "SELECT id, email, name, created_at, updated_at FROM users WHERE id != ? LIMIT 50",
    args: [excludeUserId],
  });
  return result.rows.map((r) => rowToUser(r as Record<string, unknown>));
}