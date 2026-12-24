import { cookies } from "next/headers";
import { LANG_COOKIE, type Lang } from "./i18n";

// Server-only helper (reads the language cookie). Client components import
// the dictionary and constants from lib/i18n instead.
export async function getLang(): Promise<Lang> {
  const store = await cookies();
  const value = store.get(LANG_COOKIE)?.value;
  return value === "fr" || value === "en" ? value : "ht";
}
