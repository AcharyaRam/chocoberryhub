import crypto from "node:crypto";
import { accessSync, constants, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { scenes } from "../components/product/scenes.ts";
import { menu } from "../data/menu.ts";
import { directionsUrl, instagramUrl, orders, stall } from "../data/stall.ts";

const RANGE_IMAGE_KEYS: Record<string, string> = {
  "brownie-bowl": "static:range/brownie-bowl",
  "brownie-waffle-cone": "static:range/brownie-waffle-cone",
  "brownie-waffle-bowl": "static:range/brownie-waffle-bowl",
  "strawberry-cone": "static:range/strawberry-cone",
  "strawberry-bowl": "static:range/strawberry-bowl",
  "strawberry-in-glass": "static:range/strawberry-in-glass",
  "strawberry-in-plate": "static:range/strawberry-in-plate",
  "fruit-dish-platter": "static:range/fruit-dish-platter",
};

const VARIANT_IMAGE_KEYS: Record<string, Partial<Record<string, string>>> = {
  "brownie-bowl": {
    milk: "static:range/brownie-bowl",
    dark: "static:product/brownie-bowl-dark",
    white: "static:product/brownie-bowl-white",
  },
  "brownie-waffle-cone": {
    milk: "static:range/brownie-waffle-cone",
    dark: "static:product/brownie-waffle-cone-dark",
    white: "static:product/brownie-waffle-cone-white",
  },
  "brownie-waffle-bowl": {
    milk: "static:range/brownie-waffle-bowl",
    dark: "static:product/brownie-waffle-bowl-dark",
    white: "static:product/brownie-waffle-bowl-white",
  },
  "strawberry-cone": {
    milk: "static:range/strawberry-cone",
    dark: "static:product/strawberry-cone-dark",
    white: "static:product/strawberry-cone-white",
    double: "static:product/strawberry-cone-double",
    triple: "static:product/strawberry-cone-triple",
  },
  "strawberry-bowl": {
    milk: "static:range/strawberry-bowl",
    dark: "static:product/strawberry-bowl-dark",
    white: "static:product/strawberry-bowl-white",
    double: "static:product/strawberry-bowl-double",
    triple: "static:product/strawberry-bowl-triple",
  },
  "strawberry-in-glass": {
    milk: "static:range/strawberry-in-glass",
    dark: "static:product/strawberry-in-glass-dark",
    white: "static:product/strawberry-in-glass-white",
  },
  "strawberry-in-plate": {
    double: "static:range/strawberry-in-plate",
    triple: "static:product/strawberry-in-plate-triple",
  },
};

const EXTRA_IMAGES: Record<string, string> = {
  "Choco chips": "static:extra/choco-chips",
  Gems: "static:extra/gems",
  Strawberries: "static:extra/strawberry",
  "Strawberry Delight": "static:extra/strawberry",
};

const DEFAULT_CHOCOLATES = [
  {
    id: "milk",
    name: "Milk Chocolate",
    short_name: "Milk",
    description_phrase: "milk chocolate",
    color_primary: "#8a4420",
    color_secondary: null,
    color_tertiary: null,
    ground: "pink",
    sort_order: 1,
  },
  {
    id: "dark",
    name: "Dark Chocolate",
    short_name: "Dark",
    description_phrase: "dark chocolate",
    color_primary: "#37120a",
    color_secondary: null,
    color_tertiary: null,
    ground: "cream",
    sort_order: 2,
  },
  {
    id: "white",
    name: "White Chocolate",
    short_name: "White",
    description_phrase: "white chocolate",
    color_primary: "#f7e6c6",
    color_secondary: null,
    color_tertiary: null,
    ground: "chocolate",
    sort_order: 3,
  },
  {
    id: "double",
    name: "Double Chocolate",
    short_name: "Double",
    description_phrase: "milk & dark chocolate",
    color_primary: "#8a4420",
    color_secondary: "#37120a",
    color_tertiary: null,
    ground: "wafer",
    sort_order: 4,
  },
  {
    id: "triple",
    name: "Triple Chocolate",
    short_name: "Triple",
    description_phrase: "milk, dark & white chocolate",
    color_primary: "#f7e6c6",
    color_secondary: "#8a4420",
    color_tertiary: "#37120a",
    ground: "berry",
    sort_order: 5,
  },
] as const;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function getDataDir(): string {
  if (process.env.CHOCOBERRY_DATA_DIR) {
    return path.resolve(process.env.CHOCOBERRY_DATA_DIR);
  }
  if (process.env.VERCEL === "1") {
    return path.join(os.tmpdir(), "chocoberry-data");
  }
  const localDir = path.join(process.cwd(), "data");
  try {
    mkdirSync(localDir, { recursive: true });
    accessSync(localDir, constants.W_OK);
    return localDir;
  } catch {
    return path.join(os.tmpdir(), "chocoberry-data");
  }
}

export function getUploadsDir(): string {
  const dir = path.join(getDataDir(), "uploads");
  mkdirSync(dir, { recursive: true });
  return dir;
}

const globalForDb = globalThis as typeof globalThis & {
  __chocoberryDb?: DatabaseSync;
  __chocoberryDbPath?: string;
};

export function getDb(): DatabaseSync {
  const dbPath = process.env.CHOCOBERRY_DB_PATH
    ? path.resolve(process.env.CHOCOBERRY_DB_PATH)
    : path.join(getDataDir(), "chocoberry.db");

  if (globalForDb.__chocoberryDb && globalForDb.__chocoberryDbPath === dbPath) {
    return globalForDb.__chocoberryDb;
  }

  mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
  `);

  migrateSchema(db);
  seedDatabase(db);

  globalForDb.__chocoberryDb = db;
  globalForDb.__chocoberryDbPath = dbPath;
  return db;
}

function migrateSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS app_secrets (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chocolate_options (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      description_phrase TEXT NOT NULL,
      color_primary TEXT NOT NULL,
      color_secondary TEXT,
      color_tertiary TEXT,
      ground TEXT NOT NULL DEFAULT 'pink',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS sizes (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      servings TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'strawberry',
      about TEXT NOT NULL,
      image_url TEXT,
      is_available INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      scene_json TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_sizes (
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      size_id TEXT NOT NULL REFERENCES sizes(id) ON DELETE CASCADE,
      label_override TEXT,
      servings_override TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (product_id, size_id)
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      chocolate_id TEXT REFERENCES chocolate_options(id) ON DELETE SET NULL,
      option_key TEXT NOT NULL,
      custom_label TEXT,
      description TEXT,
      image_url TEXT,
      base_price INTEGER NOT NULL DEFAULT 0,
      is_enabled INTEGER NOT NULL DEFAULT 1,
      is_custom_option INTEGER NOT NULL DEFAULT 0,
      color_primary TEXT,
      color_secondary TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      UNIQUE (product_id, option_key)
    );

    CREATE TABLE IF NOT EXISTS product_variant_prices (
      variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
      size_id TEXT NOT NULL REFERENCES sizes(id) ON DELETE CASCADE,
      price INTEGER NOT NULL,
      PRIMARY KEY (variant_id, size_id)
    );

    CREATE TABLE IF NOT EXISTS extras (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      default_price INTEGER NOT NULL DEFAULT 0,
      image_url TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS product_extras (
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      extra_id INTEGER NOT NULL REFERENCES extras(id) ON DELETE CASCADE,
      price INTEGER NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (product_id, extra_id)
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      store_name TEXT NOT NULL,
      address TEXT NOT NULL,
      hours_label TEXT NOT NULL,
      open_hour INTEGER NOT NULL DEFAULT 22,
      open_minute INTEGER NOT NULL DEFAULT 0,
      close_hour INTEGER NOT NULL DEFAULT 3,
      close_minute INTEGER NOT NULL DEFAULT 0,
      availability_mode TEXT NOT NULL DEFAULT 'auto',
      closed_note TEXT NOT NULL DEFAULT '',
      whatsapp_phone TEXT NOT NULL,
      orders_contact_name TEXT NOT NULL,
      instagram_handle TEXT NOT NULL,
      instagram_url TEXT NOT NULL,
      maps_url TEXT NOT NULL,
      fssai TEXT NOT NULL DEFAULT '',
      makers_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_content (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      hero_eyebrow TEXT NOT NULL,
      hero_title TEXT NOT NULL,
      hero_formula TEXT NOT NULL,
      hero_tagline TEXT NOT NULL,
      hero_cta_label TEXT NOT NULL,
      hero_image_url TEXT NOT NULL DEFAULT '',
      statement_prefix TEXT NOT NULL,
      statement_suffix TEXT NOT NULL,
      statement_note TEXT NOT NULL,
      desserts_heading TEXT NOT NULL,
      desserts_tagline TEXT NOT NULL,
      cone_enabled INTEGER NOT NULL DEFAULT 1,
      party_invite_heading TEXT NOT NULL,
      party_invite_note TEXT NOT NULL,
      party_invite_cta TEXT NOT NULL,
      parties_heading TEXT NOT NULL,
      parties_note TEXT NOT NULL,
      parties_image_url TEXT NOT NULL DEFAULT '',
      parties_ideas_heading TEXT NOT NULL,
      parties_enquiry_note TEXT NOT NULL,
      parties_cta_label TEXT NOT NULL
    );
  `);
}

function seedDatabase(db: DatabaseSync): void {
  // Ensure session signing secret exists
  const secretRow = db.prepare("SELECT value FROM app_secrets WHERE key = 'session_secret'").get();
  if (!secretRow) {
    db.prepare("INSERT INTO app_secrets (key, value) VALUES (?, ?)").run(
      "session_secret",
      crypto.randomBytes(32).toString("hex"),
    );
  }

  // Ensure default admin exists
  const adminCount = Number(db.prepare("SELECT COUNT(*) AS count FROM admin_users").get()?.count ?? 0);
  if (adminCount === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@chocoberryhub.com").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "ChocoBerry@2026";
    db.prepare("INSERT INTO admin_users (email, name, password_hash) VALUES (?, ?, ?)").run(
      email,
      "ChocoBerry Owner",
      hashPassword(password),
    );
  }

  // Ensure chocolates exist
  const chocCount = Number(db.prepare("SELECT COUNT(*) AS count FROM chocolate_options").get()?.count ?? 0);
  if (chocCount === 0) {
    const insertChoc = db.prepare(
      `INSERT INTO chocolate_options
       (id, name, short_name, description_phrase, color_primary, color_secondary, color_tertiary, ground, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    );
    for (const c of DEFAULT_CHOCOLATES) {
      insertChoc.run(
        c.id,
        c.name,
        c.short_name,
        c.description_phrase,
        c.color_primary,
        c.color_secondary,
        c.color_tertiary,
        c.ground,
        c.sort_order,
      );
    }
  }

  // Ensure default sizes exist
  const sizeCount = Number(db.prepare("SELECT COUNT(*) AS count FROM sizes").get()?.count ?? 0);
  if (sizeCount === 0) {
    const insertSize = db.prepare(
      "INSERT INTO sizes (id, label, servings, sort_order, is_active) VALUES (?, ?, ?, ?, 1)",
    );
    insertSize.run("regular", "Regular", "1 serving", 1);
    insertSize.run("large", "Large", "2-3 servings", 2);
  }

  // Ensure store settings exist
  const settingsCount = Number(db.prepare("SELECT COUNT(*) AS count FROM store_settings").get()?.count ?? 0);
  if (settingsCount === 0) {
    db.prepare(
      `INSERT INTO store_settings
       (id, store_name, address, hours_label, open_hour, open_minute, close_hour, close_minute,
        availability_mode, closed_note, whatsapp_phone, orders_contact_name, instagram_handle,
        instagram_url, maps_url, fssai, makers_json)
       VALUES (1, ?, ?, ?, 22, 0, 3, 0, 'auto', ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      "ChocoBerry Hub",
      stall.address,
      stall.hours,
      "We’re closed right now. Send your order and we’ll reply after 10 PM.",
      orders.phone,
      orders.name,
      stall.instagram,
      instagramUrl,
      directionsUrl,
      stall.fssai,
      JSON.stringify(stall.makers),
    );
  }

  // Ensure site content exists
  const contentCount = Number(db.prepare("SELECT COUNT(*) AS count FROM site_content").get()?.count ?? 0);
  if (contentCount === 0) {
    db.prepare(
      `INSERT INTO site_content
       (id, hero_eyebrow, hero_title, hero_formula, hero_tagline, hero_cta_label, hero_image_url,
        statement_prefix, statement_suffix, statement_note, desserts_heading, desserts_tagline,
        cone_enabled, party_invite_heading, party_invite_note, party_invite_cta,
        parties_heading, parties_note, parties_image_url, parties_ideas_heading,
        parties_enquiry_note, parties_cta_label)
       VALUES (1, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, '', ?, ?, ?)`,
    ).run(
      "Real",
      "Strawberries.",
      "Fresh strawberries + rich chocolate = pure bliss",
      "Real happiness",
      "See the desserts",
      "Fresh strawberries, covered in rich",
      "chocolate, for midnight cravings.",
      "More strawberries, more happiness",
      "Our eight desserts.",
      "Because every bite is a little piece of happiness.",
      "Planning a party?",
      "Party orders accepted",
      "Plan a party",
      "Planning a party?",
      "Party orders accepted",
      "Pick from all eight.",
      "replies in WhatsApp. Nothing is booked until then.",
      "Ask on WhatsApp",
    );
  }

  // Seed products, sizes, variants, variant prices, and extras from src/data/menu.ts
  const productCount = Number(db.prepare("SELECT COUNT(*) AS count FROM products").get()?.count ?? 0);
  if (productCount === 0) {
    const extraIdByName = new Map<string, number>();
    const insertExtra = db.prepare(
      "INSERT INTO extras (name, default_price, image_url, is_active, sort_order) VALUES (?, ?, ?, 1, ?)",
    );
    const defaultExtras: { name: string; defaultPrice: number }[] = [
      { name: "Strawberries", defaultPrice: 10 },
      { name: "Choco chips", defaultPrice: 10 },
      { name: "Gems", defaultPrice: 10 },
      { name: "Strawberry Delight", defaultPrice: 50 },
    ];
    defaultExtras.forEach((extra, idx) => {
      const res = insertExtra.run(extra.name, extra.defaultPrice, EXTRA_IMAGES[extra.name] ?? null, idx + 1);
      extraIdByName.set(extra.name, Number(res.lastInsertRowid));
    });

    const insertProduct = db.prepare(
      `INSERT INTO products (slug, name, kind, about, image_url, is_available, is_featured, sort_order, scene_json)
       VALUES (?, ?, ?, ?, ?, 1, 1, ?, ?)`,
    );
    const insertProductSize = db.prepare(
      `INSERT INTO product_sizes (product_id, size_id, label_override, servings_override, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
    );
    const insertVariant = db.prepare(
      `INSERT INTO product_variants
       (product_id, chocolate_id, option_key, custom_label, description, image_url, base_price, is_enabled, is_custom_option, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0, ?)`,
    );
    const insertVariantPrice = db.prepare(
      "INSERT INTO product_variant_prices (variant_id, size_id, price) VALUES (?, ?, ?)",
    );
    const insertProductExtra = db.prepare(
      "INSERT INTO product_extras (product_id, extra_id, price, sort_order) VALUES (?, ?, ?, ?)",
    );

    menu.forEach((line, productIdx) => {
      const scene = scenes[line.slug] ?? null;
      const res = insertProduct.run(
        line.slug,
        line.name,
        line.kind,
        line.about,
        RANGE_IMAGE_KEYS[line.slug] ?? null,
        productIdx + 1,
        scene ? JSON.stringify(scene) : null,
      );
      const productId = Number(res.lastInsertRowid);

      if (line.sizes) {
        line.sizes.forEach((size, sizeIdx) => {
          insertProductSize.run(productId, size.id, size.label, size.servings, sizeIdx + 1);
        });
      }

      line.variants.forEach((variant, variantIdx) => {
        const basePrice = typeof variant.price === "number" ? variant.price : variant.price.regular;
        const variantImage = VARIANT_IMAGE_KEYS[line.slug]?.[variant.chocolate] ?? null;
        const vRes = insertVariant.run(
          productId,
          variant.chocolate,
          variant.chocolate,
          variant.printedName ?? null,
          variant.description ?? null,
          variantImage,
          basePrice,
          variantIdx + 1,
        );
        const variantId = Number(vRes.lastInsertRowid);

        if (typeof variant.price !== "number" && line.sizes) {
          for (const size of line.sizes) {
            insertVariantPrice.run(variantId, size.id, variant.price[size.id]);
          }
        }
      });

      line.extras.forEach((extra, extraIdx) => {
        let extraId = extraIdByName.get(extra.name);
        if (!extraId) {
          const eRes = insertExtra.run(extra.name, extra.price, EXTRA_IMAGES[extra.name] ?? null, extraIdByName.size + 1);
          extraId = Number(eRes.lastInsertRowid);
          extraIdByName.set(extra.name, extraId);
        }
        insertProductExtra.run(productId, extraId, extra.price, extraIdx + 1);
      });
    });
  }
}
