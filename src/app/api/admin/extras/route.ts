import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import type { StoreExtra } from "@/lib/store-types";
import { deleteExtra, getAdminStoreData, upsertExtra } from "@/lib/storefront";

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return NextResponse.json({ extras: getAdminStoreData().extras });
}

export async function POST(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<StoreExtra>;
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Extra name is required." }, { status: 400 });
    }
    const extra = upsertExtra({
      name: body.name,
      defaultPrice: Number(body.defaultPrice ?? 0),
      imageUrl: body.imageUrl ?? null,
      isActive: body.isActive ?? true,
      sortOrder: body.sortOrder ?? 0,
    });
    return NextResponse.json({ extra }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error && err.message.includes("UNIQUE") ? "An extra with this name already exists." : "Unable to create extra.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<StoreExtra>;
    if (!body.id || !body.name?.trim()) {
      return NextResponse.json({ error: "Extra ID and name are required." }, { status: 400 });
    }
    const extra = upsertExtra(
      {
        name: body.name,
        defaultPrice: Number(body.defaultPrice ?? 0),
        imageUrl: body.imageUrl ?? null,
        isActive: body.isActive ?? true,
        sortOrder: body.sortOrder ?? 0,
      },
      Number(body.id),
    );
    return NextResponse.json({ extra });
  } catch {
    return NextResponse.json({ error: "Unable to update extra." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid extra ID is required." }, { status: 400 });
  }

  try {
    deleteExtra(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to delete extra.";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
