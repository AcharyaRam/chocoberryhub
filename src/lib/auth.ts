import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminFromCookieValue, SESSION_COOKIE_NAME, type AdminUser } from "./auth-core.ts";

export {
  authenticateAdmin,
  createAdminSession,
  getAdminFromCookieValue,
  revokeSessionCookie,
  SESSION_COOKIE_NAME,
  updateAdminCredentials,
  type AdminUser,
} from "./auth-core.ts";

export async function getAdminSession(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getAdminFromCookieValue(cookieValue);
}

export async function requireAdminPage(): Promise<AdminUser> {
  const user = await getAdminSession();
  if (!user) {
    redirect("/admin/login");
  }
  return user;
}

export async function requireAdminApi(): Promise<AdminUser | null> {
  return getAdminSession();
}
