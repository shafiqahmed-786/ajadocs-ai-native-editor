import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  searchUsers,
  listAllUsers,
} from "../../../../server/src/repositories/user.repository";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");

  const users = query
    ? await searchUsers(query, session.userId)
    : await listAllUsers(session.userId);

  return NextResponse.json({ data: users });
}
