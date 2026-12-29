import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

const tempDir = mkdtempSync(path.join(tmpdir(), "chocoberry-admin-test-"));
process.env.CHOCOBERRY_DATA_DIR = tempDir;
process.env.CHOCOBERRY_DB_PATH = path.join(tempDir, "test.db");

const {
  authenticateAdmin,
  createAdminSession,
  getAdminFromCookieValue,
  revokeSessionCookie,
  updateAdminCredentials,
} = await import("../src/lib/auth-core.ts");
const { getDb } = await import("../src/lib/db.ts");
const { add, detailsOf, orderMessage, totalOfCart } = await import("../src/lib/order.ts");
const {
  createProduct,
  deleteChocolate,
  deleteExtra,
  deleteProduct,
  deleteSize,
  duplicateProduct,
  patchProductFlags,
  readStoreDataFromDb,
  reorderProducts,
  updateProduct,
  updateSiteContent,
  updateStoreSettings,
  upsertChocolate,
  upsertExtra,
  upsertSize,
} = await import("../src/lib/storefront-core.ts");

after(() => {
  try {
    getDb().close();
  } catch {
    // ignore
  }
  rmSync(tempDir, { recursive: true, force: true });
});

test("database seeds all 8 existing products, 35 variants, exact extras, and store settings", () => {
  const data = readStoreDataFromDb();
  assert.equal(data.products.length, 8);
  assert.equal(
    data.products.reduce((sum, p) => sum + p.variants.length, 0),
    35,
  );
  assert.equal(data.chocolates.length, 5);
  assert.equal(data.sizes.length, 2);
  assert.equal(data.extras.length, 4);

  const bowl = data.products.find((p) => p.slug === "brownie-bowl")!;
  assert.equal(bowl.sizes.length, 2);
  assert.equal(bowl.extras.find((e) => e.name === "Strawberry Delight")?.price, 50);

  const waffleCone = data.products.find((p) => p.slug === "brownie-waffle-cone")!;
  assert.equal(waffleCone.sizes.length, 0);
  assert.equal(waffleCone.extras.find((e) => e.name === "Strawberry Delight")?.price, 10);

  assert.equal(data.settings.address, "Trident Complex, Racecourse, Vadodara");
  assert.equal(data.settings.whatsappPhone, "7567982057");
});

test("admin authentication verifies password hashes, signed cookies, revocation, and credential updates", async () => {
  const bad = await authenticateAdmin("admin@chocoberryhub.com", "wrong-pass");
  assert.equal(bad, null);

  const user = await authenticateAdmin("admin@chocoberryhub.com", "ChocoBerry@2026");
  assert.ok(user);
  assert.equal(user.email, "admin@chocoberryhub.com");

  const { cookieValue } = await createAdminSession(user.id);
  assert.equal(getAdminFromCookieValue(cookieValue)?.id, user.id);
  assert.equal(getAdminFromCookieValue(`${cookieValue}tampered`), null);
  const flipped = cookieValue.slice(0, -1) + (cookieValue.endsWith("0") ? "1" : "0");
  assert.equal(getAdminFromCookieValue(flipped), null);

  await revokeSessionCookie(cookieValue);
  assert.equal(getAdminFromCookieValue(cookieValue), null);

  const failUpdate = updateAdminCredentials(user.id, {
    currentPassword: "wrong",
    newPassword: "NewPassword@2026",
  });
  assert.equal(failUpdate.ok, false);

  const okUpdate = updateAdminCredentials(user.id, {
    currentPassword: "ChocoBerry@2026",
    newName: "Krupa Admin",
    newPassword: "NewPassword@2026",
  });
  assert.equal(okUpdate.ok, true);
  assert.equal(await authenticateAdmin("admin@chocoberryhub.com", "ChocoBerry@2026"), null);
  assert.ok(await authenticateAdmin("admin@chocoberryhub.com", "NewPassword@2026"));
});

test("chocolates, sizes, extras, products, variants, and custom options integrate with cart & WhatsApp orders", () => {
  const ruby = upsertChocolate({
    name: "Ruby Chocolate",
    shortName: "Ruby",
    descriptionPhrase: "tangy ruby chocolate",
    colorPrimary: "#d85a7f",
    colorSecondary: null,
    colorTertiary: null,
    ground: "pink",
    sortOrder: 6,
    isActive: true,
  });
  assert.equal(ruby.id, "ruby-chocolate");

  const familySize = upsertSize({
    label: "Family",
    servings: "4-5 servings",
    sortOrder: 3,
    isActive: true,
  });
  assert.equal(familySize.id, "family");

  const almonds = upsertExtra({
    name: "Roasted Almonds",
    defaultPrice: 35,
    imageUrl: null,
    isActive: true,
    sortOrder: 5,
  });
  assert.equal(almonds.defaultPrice, 35);

  const created = createProduct({
    name: "Berry Crunch Cup",
    kind: "strawberry",
    about: "Crisp wafer layers with {chocolate} and fresh berries.",
    imageUrl: "/api/uploads/sample-cup.webp",
    isAvailable: true,
    isFeatured: true,
    sizes: [
      { sizeId: "regular", labelOverride: "Regular", servingsOverride: "1 cup" },
      { sizeId: familySize.id, labelOverride: "Family", servingsOverride: "4 cups" },
    ],
    variants: [
      {
        chocolateId: ruby.id,
        optionKey: ruby.id,
        basePrice: 160,
        isEnabled: true,
        sizePrices: { regular: 160, [familySize.id]: 340 },
      },
      {
        chocolateId: null,
        optionKey: "hazelnut-praline",
        customLabel: "Hazelnut Praline",
        description: "Roasted hazelnut swirl over strawberries.",
        basePrice: 190,
        isEnabled: true,
        isCustomOption: true,
        colorPrimary: "#7a4a24",
        colorSecondary: "#e6c38c",
        sizePrices: { regular: 190, [familySize.id]: 390 },
      },
    ],
    extras: [{ extraId: almonds.id, price: 40 }],
  });

  assert.equal(created.slug, "berry-crunch-cup");
  assert.equal(created.variants.length, 2);
  assert.equal(created.sizes.length, 2);
  assert.equal(created.extras[0].price, 40);

  // Verify live catalog order & WhatsApp calculations
  const store = readStoreDataFromDb();
  const catalog = {
    products: store.products,
    chocolates: store.chocolates,
    storeName: store.settings.storeName,
  };
  const cart = add(
    [],
    {
      slug: created.slug,
      chocolate: "hazelnut-praline",
      size: familySize.id,
      extras: ["Roasted Almonds"],
    },
    catalog,
  );
  assert.equal(cart.length, 1);
  assert.equal(detailsOf(cart[0], catalog).each, 430);
  assert.equal(totalOfCart(cart, catalog), 430);
  assert.match(
    orderMessage(cart, catalog),
    /1 x Berry Crunch Cup, Hazelnut Praline, Family, with Roasted Almonds: ₹430/,
  );

  // Duplicate, reorder, update, toggle flags, and delete
  const dup = duplicateProduct(created.id);
  assert.equal(dup.slug, "berry-crunch-cup-copy");
  assert.equal(dup.isFeatured, false);

  const updated = updateProduct(created.id, {
    name: created.name,
    slug: created.slug,
    kind: created.kind,
    about: created.about,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    sizes: [{ sizeId: "regular" }],
    variants: [
      {
        chocolateId: ruby.id,
        optionKey: ruby.id,
        basePrice: 175,
        isEnabled: true,
        sizePrices: { regular: 175 },
      },
    ],
    extras: [],
  });
  assert.equal(updated.imageUrl, null);
  assert.equal(updated.variants[0].basePrice, 175);

  const toggled = patchProductFlags(dup.id, { isAvailable: false });
  assert.equal(toggled.isAvailable, false);

  const currentIds = readStoreDataFromDb().products.map((p) => p.id);
  reorderProducts([...currentIds].reverse());
  assert.equal(readStoreDataFromDb().products[0].id, currentIds.at(-1));

  deleteProduct(dup.id);
  deleteProduct(created.id);
  deleteExtra(almonds.id);
  deleteSize(familySize.id);
  deleteChocolate(ruby.id);
});

test("store settings and site content persist updates", () => {
  const before = readStoreDataFromDb();
  const nextSettings = updateStoreSettings({
    ...before.settings,
    availabilityMode: "closed",
    closedNote: "Closed for private event tonight.",
    fssai: "12345678901234",
  });
  assert.equal(nextSettings.availabilityMode, "closed");
  assert.equal(nextSettings.fssai, "12345678901234");

  const nextContent = updateSiteContent({
    ...before.content,
    heroTagline: "Pure joy every night",
    coneEnabled: false,
  });
  assert.equal(nextContent.heroTagline, "Pure joy every night");
  assert.equal(nextContent.coneEnabled, false);
});
