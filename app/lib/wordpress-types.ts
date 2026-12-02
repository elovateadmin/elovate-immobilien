import {
  DEFAULT_LOCALE,
  type HomeContentData,
  type Locale,
} from "./i18n";

export type NavLinkItem = {
  label: string;
  href: string;
  target?: string | null;
};

export type WordPressPage = {
  id: string;
  title: string;
  slug: string;
  uri: string;
  content: string;
  date?: string;
  lang?: string;
  translations?: Partial<Record<Locale, string>>;
  featuredImage?: {
    node: {
      sourceUrl: string;
      altText: string | null;
    };
  } | null;
};

export type WordPressSiteData = {
  title: string;
  description: string;
  url: string;
  language: Locale;
  siteIconUrl: string | null;
  siteLogoUrl: string | null;
  headerLinks: NavLinkItem[];
  footerMenuLinks: NavLinkItem[];
  socialLinks: NavLinkItem[];
  legalLinks: NavLinkItem[];
};

export const DEFAULT_SITE_TITLE = "Elovate Immobilien";
export const DEFAULT_SITE_DESCRIPTION =
  "Strategic property management for maximum yield, long-term appreciation, and sustainable value creation across residential and commercial assets.";

export function getDefaultHeaderLinks(locale: Locale = DEFAULT_LOCALE): NavLinkItem[] {
  if (locale === "de") {
    return [
      { label: "Über uns", href: "/#numbers" },
      { label: "Unsere Gebäude", href: "/#properties" },
      { label: "Blog", href: "/posts" },
      { label: "Kontakt", href: "/#contact" },
    ];
  }
  return [
    { label: "About us", href: "/#numbers" },
    { label: "Our Buildings", href: "/#properties" },
    { label: "Blog", href: "/posts" },
    { label: "Contact us", href: "/#contact" },
  ];
}

export function getDefaultFooterMenuLinks(locale: Locale = DEFAULT_LOCALE): NavLinkItem[] {
  if (locale === "de") {
    return [
      { label: "Leistungen", href: "/#services" },
      { label: "So funktioniert es", href: "/#how-it-works" },
      { label: "Ausgewählte Objekte", href: "/#properties" },
      { label: "Partner", href: "/#partners" },
      { label: "Referenzen", href: "/#stories" },
      { label: "FAQ", href: "/#faq" },
      { label: "Journal", href: "/posts" },
      { label: "Kontakt", href: "/#contact" },
    ];
  }
  return [
    { label: "Services", href: "/#services" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Featured properties", href: "/#properties" },
    { label: "Partners", href: "/#partners" },
    { label: "Testimonials", href: "/#stories" },
    { label: "FAQ", href: "/#faq" },
    { label: "Journal", href: "/posts" },
    { label: "Contact", href: "/#contact" },
  ];
}

export function getDefaultLegalLinks(locale: Locale = DEFAULT_LOCALE): NavLinkItem[] {
  if (locale === "de") {
    return [
      { label: "AGB", href: "/#contact" },
      { label: "Datenschutz", href: "/#contact" },
      { label: "Cookie-Richtlinie / Einstellungen", href: "/#contact" },
      { label: "Impressum", href: "/#contact" },
    ];
  }
  return [
    { label: "Terms & Conditions", href: "/#contact" },
    { label: "Privacy Policy", href: "/#contact" },
    { label: "Cookie Policy / Cookie Settings", href: "/#contact" },
    { label: "Imprint", href: "/#contact" },
  ];
}

export const DEFAULT_HEADER_LINKS: NavLinkItem[] = getDefaultHeaderLinks("en");
export const DEFAULT_FOOTER_MENU_LINKS: NavLinkItem[] = getDefaultFooterMenuLinks("en");
export const DEFAULT_LEGAL_LINKS: NavLinkItem[] = getDefaultLegalLinks("en");

export const DEFAULT_SOCIAL_LINKS: NavLinkItem[] = [
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "X / Twitter", href: "https://x.com" },
  { label: "YouTube", href: "https://youtube.com" },
];

export function getDefaultSiteData(locale: Locale = DEFAULT_LOCALE): WordPressSiteData {
  return {
    title: DEFAULT_SITE_TITLE,
    description: "",
    url: "http://elovate-immobilien.local",
    language: locale,
    siteIconUrl: null,
    siteLogoUrl: null,
    headerLinks: getDefaultHeaderLinks(locale),
    footerMenuLinks: getDefaultFooterMenuLinks(locale),
    socialLinks: DEFAULT_SOCIAL_LINKS,
    legalLinks: getDefaultLegalLinks(locale),
  };
}

export type HomeWordPressData = {
  site: WordPressSiteData;
  content: HomeContentData;
  latestPosts: import("./posts").Post[];
  pages: WordPressPage[];
};
