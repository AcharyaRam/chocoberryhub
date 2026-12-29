import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getAdminStoreData } from "@/lib/storefront";

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return NextResponse.json(getAdminStoreData());
}
