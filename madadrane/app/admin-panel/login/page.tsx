import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_PANEL_PATH,
  ADMIN_SESSION_COOKIE,
  isAdminSessionValid,
} from "@/lib/admin-auth";
import LoginForm from "./login-form";

export default async function AdminLoginPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (isAdminSessionValid(session)) {
    redirect(ADMIN_PANEL_PATH);
  }

  return <LoginForm />;
}
