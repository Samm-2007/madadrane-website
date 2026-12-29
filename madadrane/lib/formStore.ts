// Simple frontend database using localStorage

export interface FormSubmission {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export const FORM_SUBMISSIONS_STORAGE_KEY = "madaraneh_form_submissions";

function generateSubmissionId(): string {
  if (typeof globalThis !== "undefined") {
    const webCrypto = globalThis.crypto;

    if (webCrypto?.randomUUID) {
      return webCrypto.randomUUID();
    }

    if (webCrypto?.getRandomValues) {
      const bytes = new Uint8Array(16);
      webCrypto.getRandomValues(bytes);

      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;

      const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
      return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex
        .slice(6, 8)
        .join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
    }
  }

  return `submission-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// Get all submissions
export function getSubmissions(): FormSubmission[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(FORM_SUBMISSIONS_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

// Add a new submission
export function addSubmission(
  submission: Omit<FormSubmission, "id" | "createdAt">
): FormSubmission {
  const submissions = getSubmissions();
  const newSubmission: FormSubmission = {
    ...submission,
    id: generateSubmissionId(),
    createdAt: new Date().toISOString(),
  };
  submissions.push(newSubmission);
  localStorage.setItem(FORM_SUBMISSIONS_STORAGE_KEY, JSON.stringify(submissions));
  return newSubmission;
}

// Delete a submission by id
export function deleteSubmission(id: string): boolean {
  const submissions = getSubmissions();
  const filtered = submissions.filter((s) => s.id !== id);
  if (filtered.length !== submissions.length) {
    localStorage.setItem(FORM_SUBMISSIONS_STORAGE_KEY, JSON.stringify(filtered));
    return true;
  }
  return false;
}

// Clear all submissions
export function clearSubmissions(): void {
  localStorage.removeItem(FORM_SUBMISSIONS_STORAGE_KEY);
}
