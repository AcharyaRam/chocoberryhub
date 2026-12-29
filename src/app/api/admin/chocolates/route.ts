import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import type { ChocolateOption } from "@/lib/store-types";
import { deleteChocolate, getAdminStoreData, upsertChocolate } from "@/lib/storefront";

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return NextResponse.json({ chocolates: getAdminStoreData().chocolates });
}

export async function POST(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<ChocolateOption>;
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Chocolate name is required." }, { status: 400 });
    }
    const chocolate = upsertChocolate({
      id: body.id,
      name: body.name,
      shortName: body.shortName || body.name.replace(/\s*Chocolate$/i, "").trim(),
      descriptionPhrase: body.descriptionPhrase || body.name.toLowerCase(),
      colorPrimary: body.colorPrimary || "#8a4420",
      colorSecondary: body.colorSecondary ?? null,
      colorTertiary: body.colorTertiary ?? null,
      ground: body.ground || "pink",
      sortOrder: body.sortOrder ?? 0,
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ chocolate }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create chocolate option." }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<ChocolateOption> & { id?: string };
    if (!body.id || !body.name?.trim()) {
      return NextResponse.json({ error: "Chocolate ID and name are required." }, { status: 400 });
    }
    const chocolate = upsertChocolate(
      {
        name: body.name,
        shortName: body.shortName || body.name.replace(/\s*Chocolate$/i, "").trim(),
        descriptionPhrase: body.descriptionPhrase || body.name.toLowerCase(),
        colorPrimary: body.colorPrimary || "#8a4420",
        colorSecondary: body.colorSecondary ?? null,
        colorTertiary: body.colorTertiary ?? null,
        ground: body.ground || "pink",
        sortOrder: body.sortOrder ?? 0,
        isActive: body.isActive ?? true,
      },
      body.id,
    );
    return NextResponse.json({ chocolate });
  } catch {
    return NextResponse.json({ error: "Unable to update chocolate option." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Chocolate ID is required." }, { status: 400 });

  try {
    deleteChocolate(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to delete chocolate option.";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
