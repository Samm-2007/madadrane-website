import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_LOGIN_PATH,
  ADMIN_SESSION_COOKIE,
  isAdminSessionValid,
} from "@/lib/admin-auth";
import LogoutButton from "./logout-button";
import AdminSectionsTabs from "./admin-sections-tabs";

export default async function AdminPanelPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (!isAdminSessionValid(session)) {
    redirect(ADMIN_LOGIN_PATH);
  }

  return (
    <main className="min-h-screen bg-[#f6faf8] p-6">
      <div className="mx-auto max-w-4xl rounded-2xl border border-emerald-100 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-h2 font-bold text-[#0D0D26]">Admin Panel</h1>
            <p className="mt-2 text-subtitle-sm text-[#0D0D26]/60">
              مدیریت بچه‌های مادرانه، اسلایدر صفحه اصلی، پیام‌ها و بازدیدهای سایت
            </p>
          </div>
          <LogoutButton />
        </div>

        <AdminSectionsTabs />
      </div>
    </main>
  );
}
