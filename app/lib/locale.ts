import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  normalizeLocale,
  type Locale,
} from "./i18n";

export async function getRequestLocale(
  searchParams?: Promise<{ lang?: string | string[] }>,
): Promise<Locale> {
  if (searchParams) {
    const resolved = await searchParams;
    const rawParam = Array.isArray(resolved?.lang)
      ? resolved.lang[0]
      : resolved?.lang;
    if (rawParam) {
      return normalizeLocale(rawParam);
    }
  }

  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  if (cookieLang) {
    return normalizeLocale(cookieLang);
  }

  return DEFAULT_LOCALE;
}
