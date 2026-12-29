import "server-only";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_PASSWORD = "Madarane1234";
export const ADMIN_SESSION_COOKIE = "madar_admin_session";
export const ADMIN_PANEL_PATH = "/admin-panel";
export const ADMIN_LOGIN_PATH = "/admin-panel/login";

const ADMIN_SESSION_VALUE = "madar_admin_authenticated";

export const adminSessionOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 8, // 8 hours
};

export function isValidAdminPassword(password: string): boolean {
  return password === ADMIN_PASSWORD;
}

export function createAdminSessionValue(): string {
  return ADMIN_SESSION_VALUE;
}

export function isAdminSessionValid(cookieValue?: string): boolean {
  return cookieValue === ADMIN_SESSION_VALUE;
}

export async function hasAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return isAdminSessionValid(session);
}

export function hasAdminSessionInRequest(request: NextRequest): boolean {
  const session = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return isAdminSessionValid(session);
}
