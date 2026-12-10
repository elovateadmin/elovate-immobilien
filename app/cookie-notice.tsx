"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  normalizeLocale,
  type Locale,
} from "./lib/i18n";

const CONSENT_COOKIE_NAME = "elovate_cookie_notice";
const CONSENT_COOKIE_VALUE = "accepted";
const CONSENT_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const CONSENT_CHANGE_EVENT = "elovate-cookie-notice-change";
const GERMAN_PAGE_SLUGS = new Set([
  "agb",
  "cookie-richtlinie",
  "datenschutz",
  "impressum",
  "startseite",
]);

const COPY = {
  en: {
    title: "Your privacy matters",
    message:
      "We use an essential cookie to remember your language preference. Read our privacy and cookie policies to learn more.",
    linksLabel: "Legal information",
    privacy: "Privacy policy",
    cookies: "Cookie policy",
    imprint: "Imprint",
    accept: "Accept",
  },
  de: {
    title: "Ihre Privatsphäre ist uns wichtig",
    message:
      "Wir verwenden ein erforderliches Cookie, um Ihre Spracheinstellung zu speichern. Weitere Informationen finden Sie in unserer Datenschutzerklärung und Cookie-Richtlinie.",
    linksLabel: "Rechtliche Informationen",
    privacy: "Datenschutzerklärung",
    cookies: "Cookie-Richtlinie",
    imprint: "Impressum",
    accept: "Akzeptieren",
  },
} satisfies Record<Locale, Record<string, string>>;

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;

  const prefix = `${name}=`;
  const match = document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix));

  return match ? match.slice(prefix.length) : null;
}

function getLocale(requestedLocale: string | null, pathname: string | null) {
  const savedLocale = readCookie(LOCALE_COOKIE_NAME);
  if (requestedLocale || savedLocale) {
    return normalizeLocale(requestedLocale ?? savedLocale);
  }

  const slug = pathname?.split("/").pop();
  return slug && GERMAN_PAGE_SLUGS.has(slug) ? "de" : DEFAULT_LOCALE;
}

function subscribeToConsent(onStoreChange: () => void) {
  window.addEventListener(CONSENT_CHANGE_EVENT, onStoreChange);
  return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onStoreChange);
}

function getConsentSnapshot() {
  return readCookie(CONSENT_COOKIE_NAME) !== CONSENT_COOKIE_VALUE;
}

function getServerConsentSnapshot() {
  return false;
}

export function CookieNotice() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedLocale = searchParams.get("lang");
  const locale = getLocale(requestedLocale, pathname);
  const isVisible = useSyncExternalStore(
    subscribeToConsent,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );

  function acceptNotice() {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_COOKIE_NAME}=${CONSENT_COOKIE_VALUE}; Path=/; Max-Age=${CONSENT_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  }

  if (!isVisible) return null;

  const copy = COPY[locale];
  const legalPages =
    locale === "de"
      ? [
          { href: "/pages/datenschutz", label: copy.privacy },
          { href: "/pages/cookie-richtlinie", label: copy.cookies },
          { href: "/pages/impressum", label: copy.imprint },
        ]
      : [
          { href: "/pages/privacy-policy", label: copy.privacy },
          { href: "/pages/cookie-policy", label: copy.cookies },
          { href: "/pages/imprint", label: copy.imprint },
        ];

  return (
    <aside className="cookie-notice" aria-labelledby="cookie-notice-title">
      <div className="cookie-notice-copy">
        <h2 id="cookie-notice-title">{copy.title}</h2>
        <p>{copy.message}</p>
        <nav className="cookie-notice-links" aria-label={copy.linksLabel}>
          {legalPages.map(({ href, label }) => (
            <Link href={href} key={href}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <button
        className="cookie-notice-accept"
        onClick={acceptNotice}
        type="button"
      >
        {copy.accept}
      </button>
    </aside>
  );
}
