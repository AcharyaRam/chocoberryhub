import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  deleteProduct,
  duplicateProduct,
  patchProductFlags,
  updateProduct,
  type ProductInput,
} from "@/lib/storefront";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as Partial<ProductInput> & { quickToggle?: boolean };
    if (body.quickToggle || (body.name === undefined && (body.isAvailable !== undefined || body.isFeatured !== undefined || body.sortOrder !== undefined))) {
      const product = patchProductFlags(productId, {
        isAvailable: body.isAvailable,
        isFeatured: body.isFeatured,
        sortOrder: body.sortOrder,
      });
      return NextResponse.json({ product });
    }

    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }
    if (!body.about?.trim()) {
      return NextResponse.json({ error: "Product description is required." }, { status: 400 });
    }
    if (!Array.isArray(body.variants) || body.variants.length === 0) {
      return NextResponse.json({ error: "Add at least one chocolate or option variant." }, { status: 400 });
    }

    const product = updateProduct(productId, {
      name: body.name,
      slug: body.slug,
      kind: body.kind || "strawberry",
      about: body.about,
      imageUrl: body.imageUrl ?? null,
      isAvailable: body.isAvailable ?? true,
      isFeatured: body.isFeatured ?? true,
      sortOrder: body.sortOrder,
      sizes: Array.isArray(body.sizes) ? body.sizes : [],
      variants: body.variants,
      extras: Array.isArray(body.extras) ? body.extras : [],
    });
    return NextResponse.json({ product });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to update product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    const product = duplicateProduct(productId);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to duplicate product.";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    deleteProduct(productId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to delete product.";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
