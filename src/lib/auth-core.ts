import crypto from "node:crypto";
import { getDb, hashPassword, verifyPassword } from "./db.ts";

export const SESSION_COOKIE_NAME = "cbh_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type AdminUser = {
  id: number;
  email: string;
  name: string;
};

type TokenPayload = {
  t: string;
  uid: number;
  email: string;
  name: string;
  exp: number;
};

function getSigningSecret(): string {
  if (process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16) {
    return process.env.ADMIN_SESSION_SECRET;
  }
  if (process.env.VERCEL === "1") {
    // Deterministic fallback across serverless instances if ADMIN_SESSION_SECRET is not configured.
    const seed = `${process.env.VERCEL_PROJECT_ID || "chocoberry"}:${process.env.ADMIN_PASSWORD || "ChocoBerry@2026"}`;
    return crypto.createHash("sha256").update(seed).digest("hex");
  }
  const db = getDb();
  const row = db.prepare("SELECT value FROM app_secrets WHERE key = 'session_secret'").get();
  if (typeof row?.value === "string" && row.value.length > 0) {
    return row.value;
  }
  const generated = crypto.randomBytes(32).toString("hex");
  db.prepare("INSERT OR REPLACE INTO app_secrets (key, value) VALUES ('session_secret', ?)").run(generated);
  return generated;
}

function signPayload(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSigningSecret()).update(encoded).digest("hex");
  return `${encoded}.${sig}`;
}

function verifySignedCookie(cookieValue: string): TokenPayload | null {
  const dot = cookieValue.lastIndexOf(".");
  if (dot <= 0) return null;
  const encoded = cookieValue.slice(0, dot);
  const sigHex = cookieValue.slice(dot + 1);
  if (!encoded || !/^[0-9a-f]{64}$/i.test(sigHex)) return null;
  const expectedHex = crypto.createHmac("sha256", getSigningSecret()).update(encoded).digest("hex");
  const sigBuf = Buffer.from(sigHex, "hex");
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TokenPayload;
    if (!parsed || typeof parsed.t !== "string" || typeof parsed.uid !== "number" || typeof parsed.exp !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function authenticateAdmin(email: string, password: string): Promise<AdminUser | null> {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) return null;
  const row = db
    .prepare("SELECT id, email, name, password_hash FROM admin_users WHERE email = ?")
    .get(normalizedEmail);
  if (!row || typeof row.password_hash !== "string") return null;
  if (!verifyPassword(password, row.password_hash)) return null;
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
  };
}

export async function createAdminSession(userId: number): Promise<{ cookieValue: string; expiresAt: number }> {
  const db = getDb();
  const user = db.prepare("SELECT id, email, name FROM admin_users WHERE id = ?").get(userId);
  if (!user) throw new Error("Admin user not found");

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  db.prepare("DELETE FROM admin_sessions WHERE expires_at < ?").run(Math.floor(Date.now() / 1000));
  db.prepare("INSERT INTO admin_sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)").run(
    userId,
    tokenHash,
    expiresAt,
  );
  return {
    cookieValue: signPayload({
      t: rawToken,
      uid: Number(user.id),
      email: String(user.email),
      name: String(user.name),
      exp: expiresAt,
    }),
    expiresAt,
  };
}

export async function revokeSessionCookie(cookieValue: string | undefined): Promise<void> {
  if (!cookieValue) return;
  const payload = verifySignedCookie(cookieValue);
  if (!payload) return;
  const db = getDb();
  db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(hashToken(payload.t));
}

export function getAdminFromCookieValue(cookieValue: string | undefined): AdminUser | null {
  if (!cookieValue) return null;
  const payload = verifySignedCookie(cookieValue);
  if (!payload) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > unixepoch()`,
    )
    .get(hashToken(payload.t));
  if (row) {
    return {
      id: Number(row.id),
      email: String(row.email),
      name: String(row.name),
    };
  }
  // On Vercel serverless instances, /tmp SQLite is not shared across instances;
  // accept cryptographically verified unexpired cookies (using SQLite unixepoch() to stay SSR-safe).
  if (process.env.VERCEL === "1") {
    const nowSec = Number(db.prepare("SELECT unixepoch() AS now").get()?.now ?? 0);
    if (payload.exp > nowSec) {
      return { id: payload.uid, email: payload.email, name: payload.name };
    }
  }
  return null;
}

export function updateAdminCredentials(
  userId: number,
  input: { currentPassword: string; newEmail?: string; newName?: string; newPassword?: string },
): { ok: true; user: AdminUser } | { ok: false; error: string } {
  const db = getDb();
  const row = db
    .prepare("SELECT id, email, name, password_hash FROM admin_users WHERE id = ?")
    .get(userId);
  if (!row || typeof row.password_hash !== "string") {
    return { ok: false, error: "Administrator account not found." };
  }
  if (!verifyPassword(input.currentPassword, row.password_hash)) {
    return { ok: false, error: "Current password is incorrect." };
  }
  const nextEmail = input.newEmail?.trim().toLowerCase() || String(row.email);
  const nextName = input.newName?.trim() || String(row.name);
  const nextHash =
    input.newPassword && input.newPassword.length > 0
      ? hashPassword(input.newPassword)
      : String(row.password_hash);

  if (input.newPassword && input.newPassword.length < 8) {
    return { ok: false, error: "New password must be at least 8 characters." };
  }

  try {
    db.prepare(
      "UPDATE admin_users SET email = ?, name = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?",
    ).run(nextEmail, nextName, nextHash, userId);
  } catch {
    return { ok: false, error: "That email address is already in use." };
  }

  return {
    ok: true,
    user: { id: userId, email: nextEmail, name: nextName },
  };
}
