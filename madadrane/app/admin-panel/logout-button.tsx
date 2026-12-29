"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type LogoutResult = {
  redirectTo?: string;
};

export default function LogoutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      const result = (await response.json()) as LogoutResult;
      router.replace(result.redirectTo ?? "/admin-panel/login");
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoading}
      className="rounded-xl border border-emerald-600 px-4 py-2 text-emerald-700 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoading ? "..." : "خروج"}
    </button>
  );
}
