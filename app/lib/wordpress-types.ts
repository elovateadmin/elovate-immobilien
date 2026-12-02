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
  language: "en" | "de";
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

export const DEFAULT_HEADER_LINKS: NavLinkItem[] = [
  { label: "About us", href: "/#numbers" },
  { label: "Our Buildings", href: "/#properties" },
  { label: "Blog", href: "/posts" },
  { label: "Contact us", href: "/#contact" },
];

export const DEFAULT_FOOTER_MENU_LINKS: NavLinkItem[] = [
  { label: "Services", href: "/#services" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Featured properties", href: "/#properties" },
  { label: "Partners", href: "/#partners" },
  { label: "Testimonials", href: "/#stories" },
  { label: "FAQ", href: "/#faq" },
  { label: "Journal", href: "/posts" },
  { label: "Contact", href: "/#contact" },
];

export const DEFAULT_SOCIAL_LINKS: NavLinkItem[] = [
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "X / Twitter", href: "https://x.com" },
  { label: "YouTube", href: "https://youtube.com" },
];

export const DEFAULT_LEGAL_LINKS: NavLinkItem[] = [
  { label: "Terms & Conditions", href: "/#contact" },
  { label: "Privacy Policy", href: "/#contact" },
  { label: "Cookie Policy / Cookie Settings", href: "/#contact" },
  { label: "Imprint", href: "/#contact" },
];
