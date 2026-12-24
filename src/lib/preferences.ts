export const LANGUAGES = ["en", "ms"] as const;
export type Language = (typeof LANGUAGES)[number];
export const LANGUAGE_COOKIE = "mi4-language";
export const LOCALE: Record<Language, string> = { en: "en-US", ms: "ms-MY" };

export function isLanguage(value: unknown): value is Language {
  return value === "en" || value === "ms";
}

// Session fallback keeps the language usable when cookies and storage are blocked.
let sessionLanguage: Language | null = null;
export function readLanguagePreference(): Language | null {
  if (typeof window === "undefined") return null;
  try {
    const cookie = document.cookie.split("; ").find((part) => part.startsWith(`${LANGUAGE_COOKIE}=`));
    const stored = cookie ? decodeURIComponent(cookie.slice(LANGUAGE_COOKIE.length + 1)) : localStorage.getItem(LANGUAGE_COOKIE);
    return isLanguage(stored) ? stored : sessionLanguage;
  } catch {
    return sessionLanguage;
  }
}
export function persistLanguagePreference(value: Language): void {
  sessionLanguage = value;
  try { localStorage.setItem(LANGUAGE_COOKIE, value); } catch { /* Cookies or session state still apply. */ }
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LANGUAGE_COOKIE}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event("mi4-language-change"));
}

let snapshot: { language: Language } | null = null;
export function getLanguageSnapshot(): { language: Language } {
  const language = readLanguagePreference() ?? "en";
  if (snapshot?.language !== language) snapshot = { language };
  return snapshot;
}
export function subscribeLanguage(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener("mi4-language-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("mi4-language-change", onChange);
  };
}
