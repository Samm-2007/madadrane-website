"use client";

import { useCallback, useEffect, useState } from "react";
import {
  clearSubmissions,
  deleteSubmission,
  FORM_SUBMISSIONS_STORAGE_KEY,
  getSubmissions,
  type FormSubmission,
} from "@/lib/formStore";

function formatSubmissionDate(value: string): string {
  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}

function getSortedSubmissions(): FormSubmission[] {
  return getSubmissions().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export default function AdminContactMessages() {
  const [submissions, setSubmissions] = useState<FormSubmission[]>(() => {
    try {
      return getSortedSubmissions();
    } catch {
      return [];
    }
  });
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadSubmissions = useCallback(() => {
    try {
      const list = getSortedSubmissions();
      setSubmissions(list);
      setErrorMessage("");
    } catch {
      setErrorMessage("خواندن پیام‌ها با خطا مواجه شد.");
    }
  }, []);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key === FORM_SUBMISSIONS_STORAGE_KEY
      ) {
        loadSubmissions();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [loadSubmissions]);

  function handleDeleteMessage(id: string) {
    if (!window.confirm("این پیام حذف شود؟")) {
      return;
    }

    const deleted = deleteSubmission(id);

    if (!deleted) {
      setErrorMessage("پیام مورد نظر پیدا نشد.");
      return;
    }

    loadSubmissions();
    setStatusMessage("پیام حذف شد.");
    setErrorMessage("");
  }

  function handleClearAllMessages() {
    if (!window.confirm("همه پیام‌ها حذف شوند؟")) {
      return;
    }

    clearSubmissions();
    loadSubmissions();
    setStatusMessage("همه پیام‌ها حذف شدند.");
    setErrorMessage("");
  }

  return (
    <section className="mt-8 rounded-2xl border border-emerald-100 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h4 font-bold text-[#0D0D26]">پیام‌های ارتباط با ما</h2>
          <p className="mt-1 text-sm text-[#0D0D26]/60">
            تعداد کل پیام‌ها: {submissions.length}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadSubmissions}
            className="rounded-xl border border-emerald-200 px-4 py-2 text-sm text-emerald-700 hover:bg-emerald-50"
          >
            بروزرسانی
          </button>
          <button
            type="button"
            onClick={handleClearAllMessages}
            disabled={!submissions.length}
            className="rounded-xl border border-red-300 px-4 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            حذف همه
          </button>
        </div>
      </div>

      {errorMessage ? (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-red-700">{errorMessage}</p>
      ) : null}

      {statusMessage ? (
        <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-emerald-700">
          {statusMessage}
        </p>
      ) : null}

      {!submissions.length ? (
        <div className="mt-4 rounded-xl border border-dashed border-emerald-200 bg-[#f9fdfb] p-4 text-[#0D0D26]/70">
          هنوز پیامی ثبت نشده است.
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {submissions.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-gray-200 bg-[#fcfefe] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#0D0D26]">{item.subject}</h3>
                <span className="text-xs text-[#0D0D26]/60">
                  {formatSubmissionDate(item.createdAt)}
                </span>
              </div>

              <div className="mt-3 grid gap-2 text-sm text-[#0D0D26]/80 md:grid-cols-2">
                <p>
                  <span className="font-bold">نام:</span> {item.name}
                </p>
                <p dir="ltr">
                  <span className="font-bold">تلفن:</span> {item.phone}
                </p>
                <p dir="ltr">
                  <span className="font-bold">ایمیل:</span> {item.email || "-"}
                </p>
              </div>

              <p className="mt-3 whitespace-pre-wrap rounded-lg bg-white p-3 text-sm text-[#0D0D26]/80">
                {item.message}
              </p>

              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => handleDeleteMessage(item.id)}
                  className="rounded-lg border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50"
                >
                  حذف پیام
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
