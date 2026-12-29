import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import type { StoreData } from "./store-types.ts";
import { readStoreDataFromDb, registerStoreRevalidator } from "./storefront-core.ts";

export const STOREFRONT_CACHE_TAG = "storefront";

export function revalidateStorefront(): void {
  try {
    revalidateTag(STOREFRONT_CACHE_TAG, { expire: 0 });
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside Next.js request context
  }
}

registerStoreRevalidator(revalidateStorefront);

export async function getPublicStoreData(): Promise<StoreData> {
  "use cache";
  cacheTag(STOREFRONT_CACHE_TAG);
  cacheLife("max");

  const full = readStoreDataFromDb();
  const activeChocolateIds = new Set(full.chocolates.filter((c) => c.isActive).map((c) => c.id));
  const activeSizeIds = new Set(full.sizes.filter((s) => s.isActive).map((s) => s.id));
  const activeExtraIds = new Set(full.extras.filter((e) => e.isActive).map((e) => e.id));

  const products = full.products
    .filter((p) => p.isAvailable)
    .map((p) => ({
      ...p,
      sizes: p.sizes.filter((s) => activeSizeIds.has(s.id)),
      variants: p.variants.filter(
        (v) => v.isEnabled && (v.isCustomOption || !v.chocolateId || activeChocolateIds.has(v.chocolateId)),
      ),
      extras: p.extras.filter((e) => activeExtraIds.has(e.extraId)),
    }))
    .filter((p) => p.variants.length > 0);

  return {
    ...full,
    chocolates: full.chocolates.filter((c) => c.isActive),
    sizes: full.sizes.filter((s) => s.isActive),
    extras: full.extras.filter((e) => e.isActive),
    products,
  };
}

export function getAdminStoreData(): StoreData {
  return readStoreDataFromDb();
}

export {
  createProduct,
  deleteChocolate,
  deleteExtra,
  deleteProduct,
  deleteSize,
  duplicateProduct,
  patchProductFlags,
  readStoreDataFromDb,
  reorderProducts,
  slugify,
  updateProduct,
  updateSiteContent,
  updateStoreSettings,
  upsertChocolate,
  upsertExtra,
  upsertSize,
  type ProductInput,
} from "./storefront-core.ts";
