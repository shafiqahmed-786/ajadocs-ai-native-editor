import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  getOwnedDocuments,
  getSharedDocuments,
  createDocument,
} from "../../../../server/src/repositories/document.repository";
import type { SortField, SortOrder } from "@/types";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "owned";
  const search = searchParams.get("search") || undefined;
  const sortBy = (searchParams.get("sortBy") as SortField) || "updatedAt";
  const sortOrder = (searchParams.get("sortOrder") as SortOrder) || "desc";

  const docs =
    type === "shared"
      ? await getSharedDocuments(session.userId, { search, sortBy, sortOrder })
      : await getOwnedDocuments(session.userId, { search, sortBy, sortOrder });

  return NextResponse.json({ data: docs });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const doc = await createDocument(session.userId, body.title);

  return NextResponse.json({ data: doc }, { status: 201 });
}
