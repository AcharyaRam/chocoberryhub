import { getDb } from "./db.ts";
import type {
  AvailabilityMode,
  ChocolateOption,
  GroundTheme,
  MakerContact,
  ProductExtraConfig,
  ProductSceneData,
  ProductSizeConfig,
  SiteContent,
  SizeOption,
  StoreData,
  StoreExtra,
  StoreProduct,
  StoreSettings,
  StoreVariant,
} from "./store-types.ts";

let onStoreMutated: (() => void) | null = null;

export function registerStoreRevalidator(fn: () => void): void {
  onStoreMutated = fn;
}

function notifyStoreMutated(): void {
  onStoreMutated?.();
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function makeUniqueSlug(base: string, excludeProductId?: number): string {
  const db = getDb();
  const clean = slugify(base) || "dessert";
  let candidate = clean;
  let n = 2;
  while (true) {
    const existing = excludeProductId
      ? db.prepare("SELECT id FROM products WHERE slug = ? AND id != ?").get(candidate, excludeProductId)
      : db.prepare("SELECT id FROM products WHERE slug = ?").get(candidate);
    if (!existing) return candidate;
    candidate = `${clean}-${n++}`;
  }
}

export function readStoreDataFromDb(): StoreData {
  const db = getDb();

  const chocolateRows = db
    .prepare(
      `SELECT id, name, short_name, description_phrase, color_primary, color_secondary, color_tertiary, ground, sort_order, is_active
       FROM chocolate_options
       ORDER BY sort_order ASC, name ASC`,
    )
    .all();

  const chocolates: ChocolateOption[] = chocolateRows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    shortName: String(r.short_name),
    descriptionPhrase: String(r.description_phrase),
    colorPrimary: String(r.color_primary),
    colorSecondary: r.color_secondary ? String(r.color_secondary) : null,
    colorTertiary: r.color_tertiary ? String(r.color_tertiary) : null,
    ground: (String(r.ground) as GroundTheme) || "pink",
    sortOrder: Number(r.sort_order),
    isActive: Number(r.is_active) === 1,
  }));

  const sizeRows = db
    .prepare(
      `SELECT id, label, servings, sort_order, is_active
       FROM sizes
       ORDER BY sort_order ASC, label ASC`,
    )
    .all();

  const sizes: SizeOption[] = sizeRows.map((r) => ({
    id: String(r.id),
    label: String(r.label),
    servings: String(r.servings),
    sortOrder: Number(r.sort_order),
    isActive: Number(r.is_active) === 1,
  }));

  const sizeById = new Map(sizes.map((s) => [s.id, s]));

  const extraRows = db
    .prepare(
      `SELECT id, name, default_price, image_url, is_active, sort_order
       FROM extras
       ORDER BY sort_order ASC, name ASC`,
    )
    .all();

  const extras: StoreExtra[] = extraRows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    defaultPrice: Number(r.default_price),
    imageUrl: r.image_url ? String(r.image_url) : null,
    isActive: Number(r.is_active) === 1,
    sortOrder: Number(r.sort_order),
  }));

  const extraById = new Map(extras.map((e) => [e.id, e]));

  const productRows = db
    .prepare(
      `SELECT id, slug, name, kind, about, image_url, is_available, is_featured, sort_order, scene_json
       FROM products
       ORDER BY sort_order ASC, id ASC`,
    )
    .all();

  const productSizeRows = db
    .prepare(
      `SELECT product_id, size_id, label_override, servings_override, sort_order
       FROM product_sizes
       ORDER BY sort_order ASC`,
    )
    .all();

  const variantRows = db
    .prepare(
      `SELECT id, product_id, chocolate_id, option_key, custom_label, description, image_url,
              base_price, is_enabled, is_custom_option, color_primary, color_secondary, sort_order
       FROM product_variants
       ORDER BY sort_order ASC, id ASC`,
    )
    .all();

  const variantPriceRows = db
    .prepare("SELECT variant_id, size_id, price FROM product_variant_prices")
    .all();

  const productExtraRows = db
    .prepare(
      `SELECT product_id, extra_id, price, sort_order
       FROM product_extras
       ORDER BY sort_order ASC, extra_id ASC`,
    )
    .all();

  const sizePricesByVariant = new Map<number, Record<string, number>>();
  for (const row of variantPriceRows) {
    const vid = Number(row.variant_id);
    const map = sizePricesByVariant.get(vid) ?? {};
    map[String(row.size_id)] = Number(row.price);
    sizePricesByVariant.set(vid, map);
  }

  const sizesByProduct = new Map<number, ProductSizeConfig[]>();
  for (const row of productSizeRows) {
    const pid = Number(row.product_id);
    const sid = String(row.size_id);
    const base = sizeById.get(sid);
    if (!base) continue;
    const list = sizesByProduct.get(pid) ?? [];
    list.push({
      id: sid,
      label: row.label_override ? String(row.label_override) : base.label,
      servings: row.servings_override ? String(row.servings_override) : base.servings,
      sortOrder: Number(row.sort_order),
    });
    sizesByProduct.set(pid, list);
  }

  const variantsByProduct = new Map<number, StoreVariant[]>();
  for (const row of variantRows) {
    const pid = Number(row.product_id);
    const vid = Number(row.id);
    const list = variantsByProduct.get(pid) ?? [];
    list.push({
      id: vid,
      productId: pid,
      chocolateId: row.chocolate_id ? String(row.chocolate_id) : null,
      optionKey: String(row.option_key),
      customLabel: row.custom_label ? String(row.custom_label) : null,
      description: row.description ? String(row.description) : null,
      imageUrl: row.image_url ? String(row.image_url) : null,
      basePrice: Number(row.base_price),
      sizePrices: sizePricesByVariant.get(vid) ?? {},
      isEnabled: Number(row.is_enabled) === 1,
      isCustomOption: Number(row.is_custom_option) === 1,
      colorPrimary: row.color_primary ? String(row.color_primary) : null,
      colorSecondary: row.color_secondary ? String(row.color_secondary) : null,
      sortOrder: Number(row.sort_order),
    });
    variantsByProduct.set(pid, list);
  }

  const extrasByProduct = new Map<number, ProductExtraConfig[]>();
  for (const row of productExtraRows) {
    const pid = Number(row.product_id);
    const eid = Number(row.extra_id);
    const base = extraById.get(eid);
    if (!base) continue;
    const list = extrasByProduct.get(pid) ?? [];
    list.push({
      extraId: eid,
      name: base.name,
      price: Number(row.price),
      imageUrl: base.imageUrl,
      sortOrder: Number(row.sort_order),
    });
    extrasByProduct.set(pid, list);
  }

  const products: StoreProduct[] = productRows.map((row) => {
    const id = Number(row.id);
    let scene: ProductSceneData | null = null;
    if (typeof row.scene_json === "string" && row.scene_json.trim()) {
      try {
        scene = JSON.parse(row.scene_json) as ProductSceneData;
      } catch {
        scene = null;
      }
    }
    return {
      id,
      slug: String(row.slug),
      name: String(row.name),
      kind: String(row.kind),
      about: String(row.about),
      imageUrl: row.image_url ? String(row.image_url) : null,
      isAvailable: Number(row.is_available) === 1,
      isFeatured: Number(row.is_featured) === 1,
      sortOrder: Number(row.sort_order),
      sizes: sizesByProduct.get(id) ?? [],
      variants: variantsByProduct.get(id) ?? [],
      extras: extrasByProduct.get(id) ?? [],
      scene,
    };
  });

  const settingsRow = db.prepare("SELECT * FROM store_settings WHERE id = 1").get();
  let makers: MakerContact[] = [];
  if (settingsRow && typeof settingsRow.makers_json === "string") {
    try {
      makers = JSON.parse(settingsRow.makers_json) as MakerContact[];
    } catch {
      makers = [];
    }
  }
  const settings: StoreSettings = {
    storeName: String(settingsRow?.store_name ?? "ChocoBerry Hub"),
    address: String(settingsRow?.address ?? ""),
    hoursLabel: String(settingsRow?.hours_label ?? ""),
    openHour: Number(settingsRow?.open_hour ?? 22),
    openMinute: Number(settingsRow?.open_minute ?? 0),
    closeHour: Number(settingsRow?.close_hour ?? 3),
    closeMinute: Number(settingsRow?.close_minute ?? 0),
    availabilityMode: (String(settingsRow?.availability_mode ?? "auto") as AvailabilityMode) || "auto",
    closedNote: String(settingsRow?.closed_note ?? ""),
    whatsappPhone: String(settingsRow?.whatsapp_phone ?? ""),
    ordersContactName: String(settingsRow?.orders_contact_name ?? ""),
    instagramHandle: String(settingsRow?.instagram_handle ?? ""),
    instagramUrl: String(settingsRow?.instagram_url ?? ""),
    mapsUrl: String(settingsRow?.maps_url ?? ""),
    fssai: String(settingsRow?.fssai ?? ""),
    makers,
  };

  const contentRow = db.prepare("SELECT * FROM site_content WHERE id = 1").get();
  const content: SiteContent = {
    heroEyebrow: String(contentRow?.hero_eyebrow ?? "Real"),
    heroTitle: String(contentRow?.hero_title ?? "Strawberries."),
    heroFormula: String(contentRow?.hero_formula ?? ""),
    heroTagline: String(contentRow?.hero_tagline ?? ""),
    heroCtaLabel: String(contentRow?.hero_cta_label ?? ""),
    heroImageUrl: String(contentRow?.hero_image_url ?? ""),
    statementPrefix: String(contentRow?.statement_prefix ?? ""),
    statementSuffix: String(contentRow?.statement_suffix ?? ""),
    statementNote: String(contentRow?.statement_note ?? ""),
    dessertsHeading: String(contentRow?.desserts_heading ?? ""),
    dessertsTagline: String(contentRow?.desserts_tagline ?? ""),
    coneEnabled: Number(contentRow?.cone_enabled ?? 1) === 1,
    partyInviteHeading: String(contentRow?.party_invite_heading ?? ""),
    partyInviteNote: String(contentRow?.party_invite_note ?? ""),
    partyInviteCta: String(contentRow?.party_invite_cta ?? ""),
    partiesHeading: String(contentRow?.parties_heading ?? ""),
    partiesNote: String(contentRow?.parties_note ?? ""),
    partiesImageUrl: String(contentRow?.parties_image_url ?? ""),
    partiesIdeasHeading: String(contentRow?.parties_ideas_heading ?? ""),
    partiesEnquiryNote: String(contentRow?.parties_enquiry_note ?? ""),
    partiesCtaLabel: String(contentRow?.parties_cta_label ?? ""),
  };

  return { products, chocolates, sizes, extras, settings, content };
}

export type ProductInput = {
  name: string;
  slug?: string;
  kind: string;
  about: string;
  imageUrl?: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder?: number;
  sizes: { sizeId: string; labelOverride?: string | null; servingsOverride?: string | null }[];
  variants: {
    chocolateId: string | null;
    optionKey: string;
    customLabel?: string | null;
    description?: string | null;
    imageUrl?: string | null;
    basePrice: number;
    isEnabled: boolean;
    isCustomOption?: boolean;
    colorPrimary?: string | null;
    colorSecondary?: string | null;
    sizePrices?: Record<string, number>;
  }[];
  extras: { extraId: number; price: number }[];
};

function writeProductRelations(
  productId: number,
  input: Pick<ProductInput, "sizes" | "variants" | "extras">,
): void {
  const db = getDb();
  db.prepare("DELETE FROM product_sizes WHERE product_id = ?").run(productId);
  db.prepare("DELETE FROM product_variants WHERE product_id = ?").run(productId);
  db.prepare("DELETE FROM product_extras WHERE product_id = ?").run(productId);

  const insertSize = db.prepare(
    "INSERT INTO product_sizes (product_id, size_id, label_override, servings_override, sort_order) VALUES (?, ?, ?, ?, ?)",
  );
  input.sizes.forEach((s, idx) => {
    insertSize.run(productId, s.sizeId, s.labelOverride?.trim() || null, s.servingsOverride?.trim() || null, idx + 1);
  });

  const insertVariant = db.prepare(
    `INSERT INTO product_variants
     (product_id, chocolate_id, option_key, custom_label, description, image_url, base_price,
      is_enabled, is_custom_option, color_primary, color_secondary, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertVariantPrice = db.prepare(
    "INSERT INTO product_variant_prices (variant_id, size_id, price) VALUES (?, ?, ?)",
  );

  input.variants.forEach((v, idx) => {
    const key = slugify(v.optionKey || v.chocolateId || `option-${idx + 1}`) || `option-${idx + 1}`;
    const vRes = insertVariant.run(
      productId,
      v.isCustomOption ? null : v.chocolateId,
      key,
      v.customLabel?.trim() || null,
      v.description?.trim() || null,
      v.imageUrl?.trim() || null,
      Math.max(0, Math.round(v.basePrice || 0)),
      v.isEnabled ? 1 : 0,
      v.isCustomOption ? 1 : 0,
      v.colorPrimary?.trim() || null,
      v.colorSecondary?.trim() || null,
      idx + 1,
    );
    const variantId = Number(vRes.lastInsertRowid);
    if (input.sizes.length > 0 && v.sizePrices) {
      for (const s of input.sizes) {
        const price = v.sizePrices[s.sizeId] ?? v.basePrice ?? 0;
        insertVariantPrice.run(variantId, s.sizeId, Math.max(0, Math.round(price)));
      }
    }
  });

  const insertExtra = db.prepare(
    "INSERT INTO product_extras (product_id, extra_id, price, sort_order) VALUES (?, ?, ?, ?)",
  );
  input.extras.forEach((e, idx) => {
    insertExtra.run(productId, e.extraId, Math.max(0, Math.round(e.price)), idx + 1);
  });
}

export function createProduct(input: ProductInput): StoreProduct {
  const db = getDb();
  const slug = makeUniqueSlug(input.slug?.trim() || input.name);
  const maxOrder = Number(db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM products").get()?.m ?? 0);
  const sortOrder = input.sortOrder ?? maxOrder + 1;

  db.exec("BEGIN");
  try {
    const res = db
      .prepare(
        `INSERT INTO products (slug, name, kind, about, image_url, is_available, is_featured, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        slug,
        input.name.trim(),
        input.kind.trim() || "strawberry",
        input.about.trim(),
        input.imageUrl?.trim() || null,
        input.isAvailable ? 1 : 0,
        input.isFeatured ? 1 : 0,
        sortOrder,
      );
    const productId = Number(res.lastInsertRowid);
    writeProductRelations(productId, input);
    db.exec("COMMIT");
    notifyStoreMutated();
    const created = readStoreDataFromDb().products.find((p) => p.id === productId);
    if (!created) throw new Error("Failed to read created product");
    return created;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function updateProduct(productId: number, input: ProductInput): StoreProduct {
  const db = getDb();
  const existing = db.prepare("SELECT id, slug FROM products WHERE id = ?").get(productId);
  if (!existing) throw new Error("Product not found");

  const nextSlug = makeUniqueSlug(input.slug?.trim() || input.name, productId);
  db.exec("BEGIN");
  try {
    db.prepare(
      `UPDATE products
       SET slug = ?, name = ?, kind = ?, about = ?, image_url = ?, is_available = ?, is_featured = ?,
           sort_order = COALESCE(?, sort_order), updated_at = datetime('now')
       WHERE id = ?`,
    ).run(
      nextSlug,
      input.name.trim(),
      input.kind.trim() || "strawberry",
      input.about.trim(),
      input.imageUrl?.trim() || null,
      input.isAvailable ? 1 : 0,
      input.isFeatured ? 1 : 0,
      input.sortOrder ?? null,
      productId,
    );
    writeProductRelations(productId, input);
    db.exec("COMMIT");
    notifyStoreMutated();
    const updated = readStoreDataFromDb().products.find((p) => p.id === productId);
    if (!updated) throw new Error("Failed to read updated product");
    return updated;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function patchProductFlags(
  productId: number,
  patch: { isAvailable?: boolean; isFeatured?: boolean; sortOrder?: number },
): StoreProduct {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM products WHERE id = ?").get(productId);
  if (!existing) throw new Error("Product not found");
  db.prepare(
    `UPDATE products
     SET is_available = COALESCE(?, is_available),
         is_featured = COALESCE(?, is_featured),
         sort_order = COALESCE(?, sort_order),
         updated_at = datetime('now')
     WHERE id = ?`,
  ).run(
    patch.isAvailable === undefined ? null : patch.isAvailable ? 1 : 0,
    patch.isFeatured === undefined ? null : patch.isFeatured ? 1 : 0,
    patch.sortOrder ?? null,
    productId,
  );
  notifyStoreMutated();
  const updated = readStoreDataFromDb().products.find((p) => p.id === productId);
  if (!updated) throw new Error("Product not found");
  return updated;
}

export function reorderProducts(orderedIds: number[]): void {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const stmt = db.prepare("UPDATE products SET sort_order = ?, updated_at = datetime('now') WHERE id = ?");
    orderedIds.forEach((id, idx) => stmt.run(idx + 1, id));
    db.exec("COMMIT");
    notifyStoreMutated();
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function duplicateProduct(productId: number): StoreProduct {
  const source = readStoreDataFromDb().products.find((p) => p.id === productId);
  if (!source) throw new Error("Product not found");
  return createProduct({
    name: `${source.name} Copy`,
    slug: `${source.slug}-copy`,
    kind: source.kind,
    about: source.about,
    imageUrl: source.imageUrl,
    isAvailable: source.isAvailable,
    isFeatured: false,
    sizes: source.sizes.map((s) => ({ sizeId: s.id, labelOverride: s.label, servingsOverride: s.servings })),
    variants: source.variants.map((v) => ({
      chocolateId: v.chocolateId,
      optionKey: v.optionKey,
      customLabel: v.customLabel,
      description: v.description,
      imageUrl: v.imageUrl,
      basePrice: v.basePrice,
      isEnabled: v.isEnabled,
      isCustomOption: v.isCustomOption,
      colorPrimary: v.colorPrimary,
      colorSecondary: v.colorSecondary,
      sizePrices: v.sizePrices,
    })),
    extras: source.extras.map((e) => ({ extraId: e.extraId, price: e.price })),
  });
}

export function deleteProduct(productId: number): void {
  const db = getDb();
  const res = db.prepare("DELETE FROM products WHERE id = ?").run(productId);
  if (Number(res.changes) === 0) throw new Error("Product not found");
  notifyStoreMutated();
}

export function upsertChocolate(
  input: Omit<ChocolateOption, "id"> & { id?: string },
  existingId?: string,
): ChocolateOption {
  const db = getDb();
  const id = existingId || slugify(input.id || input.name) || `choc-${Date.now()}`;
  const isUpdate = Boolean(existingId && db.prepare("SELECT id FROM chocolate_options WHERE id = ?").get(existingId));

  if (isUpdate && existingId) {
    db.prepare(
      `UPDATE chocolate_options
       SET name = ?, short_name = ?, description_phrase = ?, color_primary = ?, color_secondary = ?,
           color_tertiary = ?, ground = ?, sort_order = ?, is_active = ?
       WHERE id = ?`,
    ).run(
      input.name.trim(),
      input.shortName.trim() || input.name.trim(),
      input.descriptionPhrase.trim() || input.name.trim().toLowerCase(),
      input.colorPrimary.trim() || "#8a4420",
      input.colorSecondary?.trim() || null,
      input.colorTertiary?.trim() || null,
      input.ground || "pink",
      input.sortOrder ?? 0,
      input.isActive ? 1 : 0,
      existingId,
    );
  } else {
    let uniqueId = id;
    let n = 2;
    while (db.prepare("SELECT id FROM chocolate_options WHERE id = ?").get(uniqueId)) {
      uniqueId = `${id}-${n++}`;
    }
    const maxOrder = Number(db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM chocolate_options").get()?.m ?? 0);
    db.prepare(
      `INSERT INTO chocolate_options
       (id, name, short_name, description_phrase, color_primary, color_secondary, color_tertiary, ground, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      uniqueId,
      input.name.trim(),
      input.shortName.trim() || input.name.trim(),
      input.descriptionPhrase.trim() || input.name.trim().toLowerCase(),
      input.colorPrimary.trim() || "#8a4420",
      input.colorSecondary?.trim() || null,
      input.colorTertiary?.trim() || null,
      input.ground || "pink",
      input.sortOrder || maxOrder + 1,
      input.isActive ? 1 : 0,
    );
    notifyStoreMutated();
    return readStoreDataFromDb().chocolates.find((c) => c.id === uniqueId)!;
  }

  notifyStoreMutated();
  return readStoreDataFromDb().chocolates.find((c) => c.id === id)!;
}

export function deleteChocolate(id: string): void {
  const db = getDb();
  const res = db.prepare("DELETE FROM chocolate_options WHERE id = ?").run(id);
  if (Number(res.changes) === 0) throw new Error("Chocolate option not found");
  notifyStoreMutated();
}

export function upsertSize(input: Omit<SizeOption, "id"> & { id?: string }, existingId?: string): SizeOption {
  const db = getDb();
  const id = existingId || slugify(input.id || input.label) || `size-${Date.now()}`;
  const isUpdate = Boolean(existingId && db.prepare("SELECT id FROM sizes WHERE id = ?").get(existingId));

  if (isUpdate && existingId) {
    db.prepare("UPDATE sizes SET label = ?, servings = ?, sort_order = ?, is_active = ? WHERE id = ?").run(
      input.label.trim(),
      input.servings.trim(),
      input.sortOrder ?? 0,
      input.isActive ? 1 : 0,
      existingId,
    );
    notifyStoreMutated();
    return readStoreDataFromDb().sizes.find((s) => s.id === existingId)!;
  }

  let uniqueId = id;
  let n = 2;
  while (db.prepare("SELECT id FROM sizes WHERE id = ?").get(uniqueId)) {
    uniqueId = `${id}-${n++}`;
  }
  const maxOrder = Number(db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM sizes").get()?.m ?? 0);
  db.prepare("INSERT INTO sizes (id, label, servings, sort_order, is_active) VALUES (?, ?, ?, ?, ?)").run(
    uniqueId,
    input.label.trim(),
    input.servings.trim(),
    input.sortOrder || maxOrder + 1,
    input.isActive ? 1 : 0,
  );
  notifyStoreMutated();
  return readStoreDataFromDb().sizes.find((s) => s.id === uniqueId)!;
}

export function deleteSize(id: string): void {
  const db = getDb();
  const res = db.prepare("DELETE FROM sizes WHERE id = ?").run(id);
  if (Number(res.changes) === 0) throw new Error("Size not found");
  notifyStoreMutated();
}

export function upsertExtra(input: Omit<StoreExtra, "id">, existingId?: number): StoreExtra {
  const db = getDb();
  if (existingId) {
    db.prepare(
      "UPDATE extras SET name = ?, default_price = ?, image_url = ?, is_active = ?, sort_order = ? WHERE id = ?",
    ).run(
      input.name.trim(),
      Math.max(0, Math.round(input.defaultPrice)),
      input.imageUrl?.trim() || null,
      input.isActive ? 1 : 0,
      input.sortOrder ?? 0,
      existingId,
    );
    notifyStoreMutated();
    return readStoreDataFromDb().extras.find((e) => e.id === existingId)!;
  }

  const maxOrder = Number(db.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM extras").get()?.m ?? 0);
  const res = db
    .prepare("INSERT INTO extras (name, default_price, image_url, is_active, sort_order) VALUES (?, ?, ?, ?, ?)")
    .run(
      input.name.trim(),
      Math.max(0, Math.round(input.defaultPrice)),
      input.imageUrl?.trim() || null,
      input.isActive ? 1 : 0,
      input.sortOrder || maxOrder + 1,
    );
  notifyStoreMutated();
  return readStoreDataFromDb().extras.find((e) => e.id === Number(res.lastInsertRowid))!;
}

export function deleteExtra(id: number): void {
  const db = getDb();
  const res = db.prepare("DELETE FROM extras WHERE id = ?").run(id);
  if (Number(res.changes) === 0) throw new Error("Extra not found");
  notifyStoreMutated();
}

export function updateStoreSettings(next: StoreSettings): StoreSettings {
  const db = getDb();
  db.prepare(
    `UPDATE store_settings
     SET store_name = ?, address = ?, hours_label = ?, open_hour = ?, open_minute = ?,
         close_hour = ?, close_minute = ?, availability_mode = ?, closed_note = ?,
         whatsapp_phone = ?, orders_contact_name = ?, instagram_handle = ?,
         instagram_url = ?, maps_url = ?, fssai = ?, makers_json = ?
     WHERE id = 1`,
  ).run(
    next.storeName.trim(),
    next.address.trim(),
    next.hoursLabel.trim(),
    Math.min(23, Math.max(0, Math.round(next.openHour))),
    Math.min(59, Math.max(0, Math.round(next.openMinute))),
    Math.min(23, Math.max(0, Math.round(next.closeHour))),
    Math.min(59, Math.max(0, Math.round(next.closeMinute))),
    next.availabilityMode,
    next.closedNote.trim(),
    next.whatsappPhone.trim(),
    next.ordersContactName.trim(),
    next.instagramHandle.trim(),
    next.instagramUrl.trim(),
    next.mapsUrl.trim(),
    next.fssai.trim(),
    JSON.stringify(next.makers),
  );
  notifyStoreMutated();
  return readStoreDataFromDb().settings;
}

export function updateSiteContent(next: SiteContent): SiteContent {
  const db = getDb();
  db.prepare(
    `UPDATE site_content
     SET hero_eyebrow = ?, hero_title = ?, hero_formula = ?, hero_tagline = ?, hero_cta_label = ?, hero_image_url = ?,
         statement_prefix = ?, statement_suffix = ?, statement_note = ?,
         desserts_heading = ?, desserts_tagline = ?, cone_enabled = ?,
         party_invite_heading = ?, party_invite_note = ?, party_invite_cta = ?,
         parties_heading = ?, parties_note = ?, parties_image_url = ?,
         parties_ideas_heading = ?, parties_enquiry_note = ?, parties_cta_label = ?
     WHERE id = 1`,
  ).run(
    next.heroEyebrow.trim(),
    next.heroTitle.trim(),
    next.heroFormula.trim(),
    next.heroTagline.trim(),
    next.heroCtaLabel.trim(),
    next.heroImageUrl.trim(),
    next.statementPrefix.trim(),
    next.statementSuffix.trim(),
    next.statementNote.trim(),
    next.dessertsHeading.trim(),
    next.dessertsTagline.trim(),
    next.coneEnabled ? 1 : 0,
    next.partyInviteHeading.trim(),
    next.partyInviteNote.trim(),
    next.partyInviteCta.trim(),
    next.partiesHeading.trim(),
    next.partiesNote.trim(),
    next.partiesImageUrl.trim(),
    next.partiesIdeasHeading.trim(),
    next.partiesEnquiryNote.trim(),
    next.partiesCtaLabel.trim(),
  );
  notifyStoreMutated();
  return readStoreDataFromDb().content;
}
