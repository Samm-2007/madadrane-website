"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type LoginResult = {
  success?: boolean;
  message?: string;
  redirectTo?: string;
};

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const result = (await response.json()) as LoginResult;

      if (!response.ok || !result.success) {
        setError(result.message ?? "ورود ناموفق بود.");
        return;
      }

      router.replace(result.redirectTo ?? "/admin-panel");
      router.refresh();
    } catch {
      setError("خطا در برقراری ارتباط با سرور.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f6faf8] p-6">
      <div className="w-full max-w-md rounded-2xl border border-emerald-100 bg-white p-8 shadow-sm">
        <h1 className="text-h3 text-[#0D0D26] font-bold">ورود به ادمین پنل</h1>
        <p className="text-subtitle-sm text-[#0D0D26]/60 mt-2">
          برای ورود رمز عبور را وارد کنید.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="password" className="block text-h6 text-[#0D0D26]/80">
              رمز عبور
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              className="mt-2 w-full rounded-xl border border-[#d9efe8] px-4 py-3 text-[#0D0D26] outline-none ring-0 focus:border-emerald-500"
            />
          </div>

          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "در حال بررسی..." : "ورود"}
          </button>
        </form>
      </div>
    </main>
  );
}
