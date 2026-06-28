import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { duplicateDocument } from "../../../../../../server/src/repositories/document.repository";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const doc = await duplicateDocument(id, session.userId);

  if (!doc) {
    return NextResponse.json(
      { error: "Document not found or access denied" },
      { status: 404 }
    );
  }

  return NextResponse.json({ data: doc }, { status: 201 });
}
