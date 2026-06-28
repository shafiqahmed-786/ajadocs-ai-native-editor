import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail } from "../../../../server/src/repositories/user.repository";
import { compare } from "bcryptjs";
import { signToken, createSessionCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = loginSchema.parse(body);

    const user = await getUserByEmail(email);
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const isValid = await compare(password, user.password);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = signToken({ userId: user.id, email: user.email });

    const response = NextResponse.json({
      data: { user: { id: user.id, email: user.email, name: user.name } },
    });

    response.headers.set("Set-Cookie", createSessionCookie(token));

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
