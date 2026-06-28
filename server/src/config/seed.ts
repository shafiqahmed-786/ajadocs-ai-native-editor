import { db, initializeSchema } from "./db";
import bcrypt from "bcryptjs";
import { createId } from "../utils";

async function seed() {
  console.log("Initializing database schema...");
  await initializeSchema();

  const existingOwner = await db.execute({
    sql: "SELECT id FROM users WHERE email = ?",
    args: ["owner@example.com"],
  });

  if (existingOwner.rows.length > 0) {
    console.log("Database already seeded.");
    return;
  }

  console.log("Seeding users...");
  const hashedPassword = await bcrypt.hash("password123", 12);

  const ownerId = createId();
  const viewerId = createId();

  await db.execute({
    sql: "INSERT INTO users (id, email, name, password) VALUES (?, ?, ?, ?)",
    args: [ownerId, "owner@example.com", "Alex Owner", hashedPassword],
  });

  await db.execute({
    sql: "INSERT INTO users (id, email, name, password) VALUES (?, ?, ?, ?)",
    args: [viewerId, "viewer@example.com", "Sam Viewer", hashedPassword],
  });

  console.log("Seeding sample documents...");
  const docId = createId();
  const welcomeContent = JSON.stringify({
    type: "doc",
    content: [
      {
        type: "heading",
        attrs: { level: 1 },
        content: [{ type: "text", text: "Welcome to AjaDocs" }],
      },
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "This is your first document. Start writing to see auto-save in action.",
          },
        ],
      },
      {
        type: "bulletList",
        content: [
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    marks: [{ type: "bold" }],
                    text: "Rich text editing",
                  },
                  {
                    type: "text",
                    text: " with Tiptap",
                  },
                ],
              },
            ],
          },
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    marks: [{ type: "bold" }],
                    text: "Auto-save",
                  },
                  {
                    type: "text",
                    text: " with debouncing",
                  },
                ],
              },
            ],
          },
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    marks: [{ type: "bold" }],
                    text: "Document sharing",
                  },
                  {
                    type: "text",
                    text: " with permissions",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });

  await db.execute({
    sql: "INSERT INTO documents (id, title, content, owner_id) VALUES (?, ?, ?, ?)",
    args: [docId, "Welcome to AjaDocs", welcomeContent, ownerId],
  });

  console.log("✓ Seed complete");
  console.log("  owner@example.com / password123");
  console.log("  viewer@example.com / password123");
}

seed().catch(console.error);
