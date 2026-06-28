import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDocumentById } from "../../../../../../server/src/repositories/document.repository";
import {
  getSharesForDocument,
  createShare,
} from "../../../../../../server/src/repositories/share.repository";
import { shareDocumentSchema } from "@/lib/validations";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const doc = await getDocumentById(id, session.userId);

  if (!doc || doc.userPermission !== "owner") {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const shares = await getSharesForDocument(id);
  return NextResponse.json({ data: shares });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const doc = await getDocumentById(id, session.userId);

  if (!doc || doc.userPermission !== "owner") {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const body = await req.json();
  const { userId, permission } = shareDocumentSchema.parse(body);

  const share = await createShare(id, userId, permission);

  if (!share) {
    return NextResponse.json(
      { error: "Share already exists or invalid user" },
      { status: 400 }
    );
  }

  return NextResponse.json({ data: share }, { status: 201 });
}
