import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  createProduct,
  getAdminStoreData,
  reorderProducts,
  type ProductInput,
} from "@/lib/storefront";

export async function GET() {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  return NextResponse.json({ products: getAdminStoreData().products });
}

export async function POST(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as Partial<ProductInput>;
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }
    if (!body.about?.trim()) {
      return NextResponse.json({ error: "Product description is required." }, { status: 400 });
    }
    if (!Array.isArray(body.variants) || body.variants.length === 0) {
      return NextResponse.json({ error: "Add at least one chocolate or option variant." }, { status: 400 });
    }

    const product = createProduct({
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
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to create product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const user = await requireAdminApi();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const body = (await request.json()) as { orderedIds?: number[] };
    if (!Array.isArray(body.orderedIds) || body.orderedIds.some((id) => !Number.isInteger(id))) {
      return NextResponse.json({ error: "orderedIds must be an array of product IDs." }, { status: 400 });
    }
    reorderProducts(body.orderedIds);
    return NextResponse.json({ products: getAdminStoreData().products });
  } catch {
    return NextResponse.json({ error: "Unable to reorder products." }, { status: 400 });
  }
}
