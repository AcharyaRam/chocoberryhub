import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import type { SizeOption } from "@/lib/store-types";
import { deleteSize, getAdminStoreData, upsertSize } from "@/lib/storefront";

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return NextResponse.json({ sizes: getAdminStoreData().sizes });
}

export async function POST(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<SizeOption>;
    if (!body.label?.trim()) {
      return NextResponse.json({ error: "Size label is required." }, { status: 400 });
    }
    const size = upsertSize({
      id: body.id,
      label: body.label,
      servings: body.servings ?? "",
      sortOrder: body.sortOrder ?? 0,
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ size }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create size." }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<SizeOption> & { id?: string };
    if (!body.id || !body.label?.trim()) {
      return NextResponse.json({ error: "Size ID and label are required." }, { status: 400 });
    }
    const size = upsertSize(
      {
        label: body.label,
        servings: body.servings ?? "",
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
      },
      body.id,
    );
    return NextResponse.json({ size });
  } catch {
    return NextResponse.json({ error: "Unable to update size." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Size ID is required." }, { status: 400 });

  try {
    deleteSize(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to delete size.";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
