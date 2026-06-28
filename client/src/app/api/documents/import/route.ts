import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  createDocument,
  updateDocument,
} from "../../../../server/src/repositories/document.repository";
import mammoth from "mammoth";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase();
  let content = "";

  if (ext === "docx") {
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ buffer });
    content = result.value;
  } else {
    content = await file.text();
  }

  const title = file.name.replace(/\.[^/.]+$/, "");
  const doc = await createDocument(session.userId, title);
  await updateDocument(doc.id, session.userId, { content });

  return NextResponse.json({ data: doc }, { status: 201 });
}
