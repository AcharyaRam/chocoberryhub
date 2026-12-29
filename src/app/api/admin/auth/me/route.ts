import { NextResponse } from "next/server";
import { requireAdminApi, updateAdminCredentials } from "@/lib/auth";

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newEmail?: string;
      newName?: string;
      newPassword?: string;
    };
    if (!body.currentPassword) {
      return NextResponse.json({ error: "Current password is required." }, { status: 400 });
    }
    const result = updateAdminCredentials(user.id, {
      currentPassword: body.currentPassword,
      newEmail: body.newEmail,
      newName: body.newName,
      newPassword: body.newPassword,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ user: result.user });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
