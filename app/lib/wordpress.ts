import { gql } from "@apollo/client";
import { cacheLife } from "next/cache";
import { cache } from "react";
import { client } from "./apollo-client";
import { WP_BASE_URL } from "./wordpress-config";
import {
  DEFAULT_LOCALE,
  getDefaultHomeContent,
  normalizeLocale,
  type AboutTeamMember,
  type HomeContentData,
  type HomeNumberCardItem,
  type Locale,
} from "./i18n";
import { type Post } from "./posts";
import {
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  DEFAULT_SOCIAL_LINKS,
  getDefaultFooterMenuLinks,
  getDefaultHeaderLinks,
  getDefaultLegalLinks,
  getDefaultSiteData,
  type HomeWordPressData,
  type NavLinkItem,
  type WordPressPage,
  type WordPressSiteData,
} from "./wordpress-types";

export type { HomeWordPressData, NavLinkItem, WordPressPage, WordPressSiteData };
export {
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  DEFAULT_SOCIAL_LINKS,
  getDefaultFooterMenuLinks,
  getDefaultHeaderLinks,
  getDefaultLegalLinks,
  getDefaultSiteData,
};

export { WP_BASE_URL };

function isNextPrerenderControlFlowError(
  error: unknown,
): error is Error & { digest: "HANGING_PROMISE_REJECTION" } {
  return (
    error instanceof Error &&
    "digest" in error &&
    error.digest === "HANGING_PROMISE_REJECTION"
  );
}

type WpGraphqlMenu = {
  id: string;
  name: string;
  slug: string;
  locations?: string[] | null;
  menuItems?: {
    nodes: Array<{
      id: string;
      label: string | null;
      url: string | null;
      path: string | null;
      uri: string | null;
      target: string | null;
      parentId: string | null;
    }>;
  } | null;
};

type WpGraphqlPostNode = Post & {
  databaseId?: number;
  uri?: string | null;
  categories?: { nodes?: Array<{ name: string; slug: string }> } | null;
};

type WpGraphqlPageNode = WordPressPage & {
  databaseId?: number;
};

type WpGraphqlHomepageFields = {
  bannerImage?: {
    node?: {
      sourceUrl?: string | null;
    } | null;
  } | null;
  titleFirstLine?: string | null;
  titleSecondLine?: string | null;
  heroText?: string | null;
  mainCtaLabel?: string | null;
  mainCtaLabelCopy?: string | null;
  secondCtaLink?: string | null;
  numbersText?: string | null;
  showSection?: boolean | null;
};

type WpGraphqlHomepagePageResult = {
  page?: {
    homepage?: WpGraphqlHomepageFields | null;
  } | null;
};

type WpGraphqlNumberResult = {
  numberCPT?: {
    databaseId: number;
    title?: string | null;
    numbersAcf?: {
      numbersValue?: string | null;
    } | null;
  } | null;
};

type WpHomeQueryResult = {
  generalSettings?: {
    title?: string | null;
    description?: string | null;
    url?: string | null;
    homeUrl?: string | null;
    language?: string | null;
    siteIconUrl?: string | null;
  } | null;
  menus?: {
    nodes: WpGraphqlMenu[];
  } | null;
  pages?: {
    nodes: WpGraphqlPageNode[];
  } | null;
  posts?: {
    nodes: WpGraphqlPostNode[];
  } | null;
};

type WpRestRoot = {
  name?: string;
  description?: string;
  url?: string;
  home?: string;
  site_logo?: number;
  site_icon?: number;
  site_icon_url?: string;
};

type WpRestItem = {
  id: number;
  slug: string;
  link?: string;
  title?: { rendered?: string };
  content?: { rendered?: string };
  excerpt?: { rendered?: string };
  date?: string;
  lang?: string;
  translations?: Record<string, number | { id?: number; slug?: string }>;
  acf?: Record<string, unknown> | unknown[];
  _embedded?: {
    author?: Array<{ name?: string }>;
    "wp:featuredmedia"?: Array<{
      source_url?: string;
      alt_text?: string;
      title?: { rendered?: string };
    }>;
    "wp:term"?: Array<Array<{ name?: string; slug?: string; taxonomy?: string }>>;
  };
};

function decodeBasicEntities(input: string): string {
  return input
    .replace(/&#8217;/g, "’")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8220;/g, "“")
    .replace(/&#8221;/g, "”")
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function normalizeWpHref(rawUrl: string | null | undefined, wpUrl: string): string {
  if (!rawUrl) return "/";
  const trimmed = rawUrl.trim();
  if (
    trimmed.startsWith("#") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return trimmed;
  }

  const baseCandidates = [wpUrl, WP_BASE_URL].filter(Boolean);
  for (const base of baseCandidates) {
    const cleanBase = base.replace(/\/+$/, "");
    if (trimmed.startsWith(cleanBase)) {
      let rest = trimmed.slice(cleanBase.length) || "/";
      rest = rest.replace(/^\/(en|de)(?=\/|$)/, "") || "/";
      if (rest.startsWith("/#") || rest === "/" || rest.startsWith("/posts")) {
        return rest;
      }
      if (rest.startsWith("#")) {
        return `/${rest}`;
      }
      return rest.startsWith("/") ? rest : `/${rest}`;
    }
  }

  return trimmed;
}

function detectLocaleFromUri(uriOrLink?: string | null, slug?: string): Locale | null {
  if (uriOrLink) {
    if (/\/de(\/|$)/i.test(uriOrLink)) return "de";
    if (/\/en(\/|$)/i.test(uriOrLink)) return "en";
  }
  if (slug) {
    const lower = slug.toLowerCase();
    if (lower.endsWith("-de") || lower === "startseite") return "de";
    if (lower.endsWith("-en")) return "en";
  }
  return null;
}

function mapMenuItems(
  menu: WpGraphqlMenu | undefined,
  wpUrl: string,
  pages: WordPressPage[],
): NavLinkItem[] {
  const nodes = menu?.menuItems?.nodes ?? [];
  const topLevel = nodes.filter((item) => !item.parentId && item.label);
  const pageSlugSet = new Set(pages.map((p) => p.slug.toLowerCase()));

  return topLevel.map((item) => {
    let href = normalizeWpHref(item.url || item.path || item.uri, wpUrl);
    const cleanPath = href.replace(/^\/+|\/+$/g, "").toLowerCase();
    if (cleanPath && pageSlugSet.has(cleanPath)) {
      href = `/pages/${cleanPath}`;
    }
    return {
      label: item.label ?? "",
      href,
      target: item.target,
    };
  });
}

function findMenuByLocaleAndKeywords(
  menus: WpGraphqlMenu[],
  locale: Locale,
  keywords: string[],
): WpGraphqlMenu | undefined {
  const localeMatches = menus.filter((menu) => {
    const haystack = [menu.slug, menu.name, ...(menu.locations ?? [])]
      .join(" ")
      .toLowerCase();
    const hasLangMarker =
      haystack.includes(`-${locale}`) ||
      haystack.includes(`___${locale}`) ||
      haystack.includes(`_${locale}`) ||
      new RegExp(`\\b${locale}\\b`).test(haystack);
    return hasLangMarker && keywords.some((kw) => haystack.includes(kw));
  });

  if (localeMatches.length > 0) {
    return localeMatches[0];
  }

  // Only fall back to non-suffixed generic menu for English or when no other language suffix is present
  return menus.find((menu) => {
    const haystack = [menu.slug, menu.name, ...(menu.locations ?? [])]
      .join(" ")
      .toLowerCase();
    const hasOtherLang =
      locale === "en"
        ? haystack.includes("-de") ||
          haystack.includes("___de") ||
          /\bde\b/.test(haystack)
        : haystack.includes("-en") ||
          haystack.includes("___en") ||
          /\ben\b/.test(haystack);
    return !hasOtherLang && keywords.some((kw) => haystack.includes(kw));
  });
}

function buildLegalLinks(
  menus: WpGraphqlMenu[],
  pages: WordPressPage[],
  wpUrl: string,
  locale: Locale,
): NavLinkItem[] {
  const legalMenu = findMenuByLocaleAndKeywords(menus, locale, [
    "legal",
    "footer-bottom",
    "policy",
  ]);
  const mappedMenu = mapMenuItems(legalMenu, wpUrl, pages);
  const requiredLinks = getDefaultLegalLinks(locale);
  const additionalLinks = mappedMenu
    .filter(
      ({ label, href }) =>
        !/^(agb|terms(?:\s*&\s*conditions)?|terms and conditions|datenschutz(?:erklärung)?|privacy policy|impressum|imprint)$/i.test(
          label.trim(),
        ) && href !== "/#contact" && href !== "#contact",
    )
    .map((link) =>
      /cookie/i.test(link.label)
        ? { ...link, href: "/privacy-policy#cookies" }
        : link,
    );
  return [...requiredLinks, ...additionalLinks];
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 2500): Promise<T | null> {
  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      console.error(`[wordpress] Request to ${url} failed with HTTP ${res.status}.`);
      return null;
    }
    return (await res.json()) as T;
  } catch (error) {
    if (isNextPrerenderControlFlowError(error)) {
      throw error;
    }
    console.error(`[wordpress] Request to ${url} failed.`, error);
    return null;
  }
}

async function fetchAllWordPressPosts(
  locale: Locale,
): Promise<WpRestItem[] | null> {
  const perPage = 100;
  const posts: WpRestItem[] = [];
  let totalPages = 1;

  for (let page = 1; page <= totalPages; page += 1) {
    const url = `${WP_BASE_URL}/wp-json/wp/v2/posts?_embed&per_page=${perPage}&page=${page}&lang=${locale}`;

    try {
      const response = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        console.error(
          `[wordpress] Request to ${url} failed with HTTP ${response.status}.`,
        );
        return null;
      }

      const pagePosts = (await response.json()) as WpRestItem[];
      if (!Array.isArray(pagePosts)) {
        console.error(`[wordpress] Expected an array of posts from ${url}.`);
        return null;
      }
      posts.push(...pagePosts);

      const totalPagesHeader = response.headers.get("X-WP-TotalPages");
      const reportedTotalPages =
        totalPagesHeader === null ? Number.NaN : Number(totalPagesHeader);
      if (Number.isFinite(reportedTotalPages)) {
        totalPages = reportedTotalPages;
      } else {
        totalPages = pagePosts.length === perPage ? page + 1 : page;
      }
    } catch (error) {
      if (isNextPrerenderControlFlowError(error)) {
        throw error;
      }
      console.error(`[wordpress] Request to ${url} failed.`, error);
      return null;
    }
  }

  return posts;
}

async function fetchMediaUrlByDatabaseId(id: number): Promise<string | null> {
  if (!id || id <= 0) return null;
  try {
    const { data } = await client.query<{
      mediaItem?: { sourceUrl?: string | null } | null;
    }>({
      query: gql`
        query mediaById($id: ID!) {
          mediaItem(id: $id, idType: DATABASE_ID) {
            sourceUrl
          }
        }
      `,
      variables: { id: String(id) },
      fetchPolicy: "no-cache",
    });
    return data?.mediaItem?.sourceUrl ?? null;
  } catch {
    return null;
  }
}

function readAcfString(
  acf: Record<string, unknown>,
  key: string,
  locale: Locale,
): string | undefined {
  const candidates = [acf[`${key}_${locale}`], acf[key]];
  for (const val of candidates) {
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
    if (typeof val === "number") {
      return String(val);
    }
  }
  return undefined;
}

function readAcfImageUrl(
  acf: Record<string, unknown>,
  key: string,
  locale: Locale,
): string | undefined {
  const candidates = [acf[`${key}_${locale}`], acf[key]];
  for (const val of candidates) {
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
    if (val && typeof val === "object" && "url" in val) {
      const url = (val as { url?: unknown }).url;
      if (typeof url === "string" && url.trim().length > 0) {
        return url.trim();
      }
    }
  }
  return undefined;
}

function readAcfLinkedInUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || value.trim().length === 0) return undefined;

  try {
    const url = new URL(value.trim());
    if (
      url.protocol === "https:" &&
      ["linkedin.com", "www.linkedin.com"].includes(url.hostname.toLowerCase())
    ) {
      return url.toString();
    }
  } catch {
    return undefined;
  }

  return undefined;
}

function applyKnownEnglishCorrections(content: HomeContentData): void {
  content.contact.addressLine1 = "Kurfürstendamm 96";
  content.contact.addressLine2 = "10709 Berlin, Germany";
  content.contact.hoursValue =
    "Our hotline is available on Tuesdays from 09:00 to 17:00 and Thursdays from 09:00 to 17:00 at +49 30-23593605.";
  content.contact.quickForm.title =
    "Leave a message, we'll get back to you!";
  content.contact.quickForm.submitLabel = "Send";

  content.about.heroCopy =
    "Elovate is a certified property management company based in Berlin. Founded by Katharina Prahm, who has over 25 years of experience in property management, both in condominium and special property management, and in asset management, Elovate combines in-depth expertise with a strong network of experts. We currently manage more than 500 residential and commercial units in Berlin and Brandenburg – reliably, transparently, and with a clear focus on the individual needs of our clients.";
  content.about.historySubheading = "What does Elovate mean?";
  content.about.historyParagraph1 =
    "The name Elovate combines two word elements: Elevate and Elo. Elevate means to raise, improve or bring to a new level. That is exactly what we do: we rethink property management to unlock opportunities for owners to increase value and returns, with an individual and sustainable view of each property.";
  content.about.historyParagraph2 =
    "Elo means connection. We connect what belongs together: classical property management and professional asset management. We also place great importance on long-term, trusting relationships with our clients. Our strong network of industry associations, tradespeople and construction specialists also supports us in securing value growth, efficiency and sustainability.";
  content.about.teamHeading = "Our management";
  content.about.ctaButton = "Contact us";
}

function mergeAcfIntoHomeContent(
  acf: Record<string, unknown> | null,
  locale: Locale,
): HomeContentData {
  const base = getDefaultHomeContent(locale);
  if (!acf || Object.keys(acf).length === 0) {
    if (locale === "en") applyKnownEnglishCorrections(base);
    return base;
  }

  const str = (key: string, fallback: string) =>
    readAcfString(acf, key, locale) ?? fallback;

  const content: HomeContentData = structuredClone(base);

  // Hero
  content.hero.titlePrefix = str("hero_title_prefix", content.hero.titlePrefix);
  content.hero.titleEmphasis = str("hero_title_emphasis", content.hero.titleEmphasis);
  content.hero.description = str("hero_description", content.hero.description);
  content.hero.primaryCta = str("hero_primary_cta", content.hero.primaryCta);
  content.hero.secondaryCta = str("hero_secondary_cta", content.hero.secondaryCta);
  content.hero.primaryCtaHref = str(
    "hero_primary_cta_href",
    content.hero.primaryCtaHref ?? "",
  );
  content.hero.bannerImageUrl = readAcfImageUrl(
    acf,
    "hero_banner_image",
    locale,
  );
  content.hero.secondaryCtaHref = str(
    "hero_secondary_cta_link",
    content.hero.secondaryCtaHref ?? "",
  );

  // Numbers
  content.numbers.source = str("numbers_source", content.numbers.source);
  if (typeof acf.numbers_show_section === "boolean") {
    content.numbers.visible = acf.numbers_show_section;
  }
  content.numbers.metrics = content.numbers.metrics.map((m, idx) => ({
    ...m,
    label: str(`metric_${idx + 1}_label`, m.label),
    value: str(`metric_${idx + 1}_value`, m.value),
  }));
  // Services & Steps
  content.services.headingTop = str("services_heading_top", content.services.headingTop);
  content.services.headingEmphasis = str(
    "services_heading_emphasis",
    content.services.headingEmphasis,
  );
  content.services.intro = str("services_intro", content.services.intro);
  content.services.ctaLabel = str("services_cta_label", content.services.ctaLabel);
  content.services.howItWorksTitle = str(
    "how_it_works_title",
    content.services.howItWorksTitle,
  );
  content.services.options = content.services.options.map((opt, idx) => ({
    title: str(`service_${idx + 1}_title`, opt.title),
    description: str(`service_${idx + 1}_description`, opt.description),
  }));
  content.services.steps = content.services.steps.map((step, idx) => ({
    title: str(`step_${idx + 1}_title`, step.title),
    text: str(`step_${idx + 1}_text`, step.text),
  }));

  // Properties
  content.properties.headingTop = str(
    "properties_heading_top",
    content.properties.headingTop,
  );
  content.properties.headingEmphasis = str(
    "properties_heading_emphasis",
    content.properties.headingEmphasis,
  );
  content.properties.intro = str("properties_intro", content.properties.intro);
  content.properties.viewAllLabel = str(
    "properties_view_all_label",
    content.properties.viewAllLabel,
  );
  content.properties.bottomNote = str(
    "properties_bottom_note",
    content.properties.bottomNote,
  );
  content.properties.items = content.properties.items.map((prop, idx) => {
    const n = idx + 1;
    const customImg = readAcfImageUrl(acf, `property_${n}_image`, locale);
    const customSpecsRaw = readAcfString(acf, `property_${n}_specs`, locale);
    const customSpecs = customSpecsRaw
      ? customSpecsRaw
          .split("|")
          .map((s) => s.trim())
          .filter(Boolean)
      : null;

    const updatedFigures = prop.figures
      ? ([
          [
            str(`property_${n}_invest_label`, prop.figures[0][0]),
            str(`property_${n}_invest_value`, prop.figures[0][1]),
          ],
          [
            prop.figures[1][0],
            str(`property_${n}_irr`, prop.figures[1][1]),
          ],
          [
            str(`property_${n}_return_label`, prop.figures[2][0]),
            str(`property_${n}_return_value`, prop.figures[2][1]),
          ],
        ] as Array<[string, string]>)
      : undefined;

    return {
      ...prop,
      name: str(`property_${n}_name`, prop.name),
      location: str(`property_${n}_location`, prop.location),
      description: str(`property_${n}_description`, prop.description),
      image: customImg || prop.image,
      imageCrop: customImg ? undefined : prop.imageCrop,
      specs:
        customSpecs && customSpecs.length >= 4
          ? customSpecs.slice(0, 4)
          : prop.specs,
      figures: updatedFigures,
    };
  });

  // Partners
  content.partners.headingTop = str("partners_heading_top", content.partners.headingTop);
  content.partners.headingEmphasis = str(
    "partners_heading_emphasis",
    content.partners.headingEmphasis,
  );
  content.partners.description = str(
    "partners_description",
    content.partners.description,
  );

  // Testimonials & Case study
  content.testimonials.headingTop = str(
    "testimonials_heading_top",
    content.testimonials.headingTop,
  );
  content.testimonials.headingEmphasis = str(
    "testimonials_heading_emphasis",
    content.testimonials.headingEmphasis,
  );
  content.testimonials.disclaimer = str(
    "testimonials_disclaimer",
    content.testimonials.disclaimer,
  );
  content.testimonials.items = content.testimonials.items.map((item, idx) => ({
    ...item,
    name: str(`testimonial_${idx + 1}_name`, item.name),
    role: str(`testimonial_${idx + 1}_role`, item.role),
    quote: str(`testimonial_${idx + 1}_quote`, item.quote),
    image: readAcfImageUrl(acf, `testimonial_${idx + 1}_image`, locale) || item.image,
  }));
  content.testimonials.caseStudy.title = str(
    "case_study_title",
    content.testimonials.caseStudy.title,
  );
  content.testimonials.caseStudy.description = str(
    "case_study_description",
    content.testimonials.caseStudy.description,
  );
  content.testimonials.caseStudy.beforeCaption = str(
    "case_study_before_caption",
    content.testimonials.caseStudy.beforeCaption,
  );
  content.testimonials.caseStudy.afterCaption = str(
    "case_study_after_caption",
    content.testimonials.caseStudy.afterCaption,
  );

  // Sustainability
  content.sustainability.headingTop = str(
    "sustainability_heading_top",
    content.sustainability.headingTop,
  );
  content.sustainability.headingEmphasis = str(
    "sustainability_heading_emphasis",
    content.sustainability.headingEmphasis,
  );
  content.sustainability.intro = str(
    "sustainability_intro",
    content.sustainability.intro,
  );
  content.sustainability.label = str(
    "sustainability_label",
    content.sustainability.label,
  );
  content.sustainability.imageCaption = str(
    "sustainability_image_caption",
    content.sustainability.imageCaption,
  );
  content.sustainability.closingNote = str(
    "sustainability_closing_note",
    content.sustainability.closingNote,
  );
  content.sustainability.priorities = content.sustainability.priorities.map(
    (p, idx) => ({
      title: str(`priority_${idx + 1}_title`, p.title),
      text: str(`priority_${idx + 1}_text`, p.text),
    }),
  );

  // FAQ
  content.faq.heading = str("faq_heading", content.faq.heading);
  content.faq.intro = str("faq_intro", content.faq.intro);
  content.faq.items = content.faq.items.map((item, idx) => ({
    question: str(`faq_${idx + 1}_question`, item.question),
    answer: str(`faq_${idx + 1}_answer`, item.answer),
  }));

  // Journal section
  content.journal.headingTop = str("journal_heading_top", content.journal.headingTop);
  content.journal.headingEmphasis = str(
    "journal_heading_emphasis",
    content.journal.headingEmphasis,
  );
  content.journal.intro = str("journal_intro", content.journal.intro);
  content.journal.viewAllLabel = str(
    "journal_view_all_label",
    content.journal.viewAllLabel,
  );

  // Contact
  content.contact.headingTop = str("contact_heading_top", content.contact.headingTop);
  content.contact.headingEmphasis = str(
    "contact_heading_emphasis",
    content.contact.headingEmphasis,
  );
  content.contact.disclaimer = str("contact_disclaimer", content.contact.disclaimer);
  content.contact.detailsTitle = str(
    "contact_details_title",
    content.contact.detailsTitle,
  );
  content.contact.phoneValue = str("contact_phone", content.contact.phoneValue);
  content.contact.emailValue = str("contact_email", content.contact.emailValue);
  content.contact.addressLine1 = str(
    "contact_address_line1",
    content.contact.addressLine1,
  );
  content.contact.addressLine2 = str(
    "contact_address_line2",
    content.contact.addressLine2,
  );
  content.contact.hoursValue = str("contact_hours", content.contact.hoursValue);
  content.contact.emergencyTitle = str(
    "contact_emergency_title",
    content.contact.emergencyTitle,
  );
  content.contact.emergencyDescription = str(
    "contact_emergency_description",
    content.contact.emergencyDescription,
  );
  content.contact.emergencyNumberValue = str(
    "contact_emergency_number",
    content.contact.emergencyNumberValue,
  );
  content.contact.form.title =
    locale === "de"
      ? base.contact.form.title
      : str("contact_form_title", content.contact.form.title);
  content.contact.form.submitLabel = str(
    "contact_form_submit",
    content.contact.form.submitLabel,
  );

  // Blog hero overrides
  content.blog.eyebrow = str("blog_eyebrow", content.blog.eyebrow);
  content.blog.heroTitleTop = str("blog_hero_title_top", content.blog.heroTitleTop);
  content.blog.heroTitleEmphasis = str(
    "blog_hero_title_emphasis",
    content.blog.heroTitleEmphasis,
  );
  content.blog.heroCopy = str("blog_hero_copy", content.blog.heroCopy);

  // About us overrides
  content.about.eyebrow = str("about_eyebrow", content.about.eyebrow);
  content.about.heroTitleTop = str("about_hero_title_top", content.about.heroTitleTop);
  content.about.heroTitleEmphasis = str(
    "about_hero_title_emphasis",
    content.about.heroTitleEmphasis,
  );
  content.about.heroCopy = str("about_hero_copy", content.about.heroCopy);
  content.about.heroImageCaption = str(
    "about_hero_image_caption",
    content.about.heroImageCaption,
  );
  content.about.historyHeadingTop = str(
    "about_history_heading_top",
    content.about.historyHeadingTop,
  );
  content.about.historyHeadingEmphasis = str(
    "about_history_heading_emphasis",
    content.about.historyHeadingEmphasis,
  );
  content.about.historyYears = str(
    "about_history_years",
    content.about.historyYears,
  );
  content.about.historyYearsLabel = str(
    "about_history_years_label",
    content.about.historyYearsLabel,
  );
  content.about.historySubheading = str(
    "about_history_subheading",
    content.about.historySubheading,
  );
  content.about.historyParagraph1 = str(
    "about_history_paragraph_1",
    content.about.historyParagraph1,
  );
  content.about.historyParagraph2 = str(
    "about_history_paragraph_2",
    content.about.historyParagraph2,
  );
  content.about.historyQuote = str(
    "about_history_quote",
    content.about.historyQuote,
  );
  content.about.guidesHeading = str(
    "about_guides_heading",
    content.about.guidesHeading,
  );
  content.about.guides = content.about.guides.map((item, idx) => ({
    title: str(`about_guide_${idx + 1}_title`, item.title),
    text: str(`about_guide_${idx + 1}_text`, item.text),
  }));
  content.about.peopleHeadingTop = str(
    "about_people_heading_top",
    content.about.peopleHeadingTop,
  );
  content.about.peopleHeadingEmphasis = str(
    "about_people_heading_emphasis",
    content.about.peopleHeadingEmphasis,
  );
  content.about.peopleIntro = str(
    "about_people_intro",
    content.about.peopleIntro,
  );
  content.about.peopleSubheading = str(
    "about_people_subheading",
    content.about.peopleSubheading,
  );
  content.about.peopleBody = str("about_people_body", content.about.peopleBody);
  if (Array.isArray(acf.about_team_members)) {
    const teamMembers = acf.about_team_members.flatMap((item): AboutTeamMember[] => {
      if (!item || typeof item !== "object") return [];
      const row = item as Record<string, unknown>;
      const name = readAcfString(row, "name", locale);
      const role = readAcfString(row, "role", locale);
      const bio =
        readAcfString(row, "bio", locale) ??
        readAcfString(row, "description", locale) ??
        "";
      const image = readAcfImageUrl(row, "photo", locale);
      const linkedinUrl = readAcfLinkedInUrl(row.linkedin_url);
      if (!name || !role) return [];
      return [{ name, role, bio, image, linkedinUrl: linkedinUrl ?? "" }];
    });
    if (teamMembers.length > 0) {
      content.about.teamMembers = teamMembers;
    }
  }
  content.about.teamCardEyebrow = str(
    "about_team_card_eyebrow",
    content.about.teamCardEyebrow,
  );
  content.about.teamCardTitleTop = str(
    "about_team_card_title_top",
    content.about.teamCardTitleTop,
  );
  content.about.teamCardTitleEmphasis = str(
    "about_team_card_title_emphasis",
    content.about.teamCardTitleEmphasis,
  );
  content.about.teamCardNote = str(
    "about_team_card_note",
    content.about.teamCardNote,
  );
  content.about.teamCardCaption = str(
    "about_team_card_caption",
    content.about.teamCardCaption,
  );
  content.about.credentialsHeadingTop = str(
    "about_credentials_heading_top",
    content.about.credentialsHeadingTop,
  );
  content.about.credentialsHeadingEmphasis = str(
    "about_credentials_heading_emphasis",
    content.about.credentialsHeadingEmphasis,
  );
  content.about.credentialsIntro = str(
    "about_credentials_intro",
    content.about.credentialsIntro,
  );
  content.about.credentials = content.about.credentials.map((item, idx) => ({
    title: str(`about_credential_${idx + 1}_title`, item.title),
    text: str(`about_credential_${idx + 1}_text`, item.text),
    footnote: str(`about_credential_${idx + 1}_footnote`, item.footnote),
  }));
  content.about.partnersHeadingTop = str(
    "about_partners_heading_top",
    content.about.partnersHeadingTop,
  );
  content.about.partnersHeadingEmphasis = str(
    "about_partners_heading_emphasis",
    content.about.partnersHeadingEmphasis,
  );
  content.about.partnersIntro = str(
    "about_partners_intro",
    content.about.partnersIntro,
  );
  content.about.partnerCards = content.about.partnerCards.map((item, idx) => ({
    title: str(`about_partner_${idx + 1}_title`, item.title),
    subtitle: str(`about_partner_${idx + 1}_subtitle`, item.subtitle),
  }));
  content.about.ctaTitleTop = str("about_cta_title_top", content.about.ctaTitleTop);
  content.about.ctaTitleEmphasis = str(
    "about_cta_title_emphasis",
    content.about.ctaTitleEmphasis,
  );
  content.about.ctaCopy = str("about_cta_copy", content.about.ctaCopy);
  content.about.ctaButton = str("about_cta_button", content.about.ctaButton);

  if (locale === "en") applyKnownEnglishCorrections(content);
  return content;
}

function pickPageAcfBySlugs(
  restPages: WpRestItem[],
  locale: Locale,
  enSlugs: string[],
  deSlugs: string[],
): Record<string, unknown> | null {
  const candidates = restPages.filter(
    (p) => p.acf && !Array.isArray(p.acf) && Object.keys(p.acf).length > 0,
  );
  if (candidates.length === 0) return null;

  const isGermanSlug = (s: string) => deSlugs.includes(s.toLowerCase());
  const isEnglishSlug = (s: string) => enSlugs.includes(s.toLowerCase());

  if (locale === "de") {
    const exactDe =
      candidates.find((p) => p.lang?.toLowerCase().startsWith("de") && isGermanSlug(p.slug)) ??
      candidates.find((p) => isGermanSlug(p.slug)) ??
      candidates.find(
        (p) =>
          p.lang?.toLowerCase().startsWith("de") &&
          p.link &&
          deSlugs.some((slug) => p.link!.toLowerCase().includes(`/${slug}`)),
      );
    if (exactDe) return exactDe.acf as Record<string, unknown>;
  } else {
    const exactEn =
      candidates.find(
        (p) => p.lang?.toLowerCase().startsWith("en") && isEnglishSlug(p.slug),
      ) ?? candidates.find((p) => isEnglishSlug(p.slug));
    if (exactEn) return exactEn.acf as Record<string, unknown>;
  }

  const shared = candidates.find((p) => isEnglishSlug(p.slug));
  return shared ? (shared.acf as Record<string, unknown>) : null;
}

function pickHomePageAcf(
  restPages: WpRestItem[],
  locale: Locale,
): Record<string, unknown> | null {
  const specific = pickPageAcfBySlugs(
    restPages,
    locale,
    ["homepage", "home", "home-en", "front-page"],
    ["home-de", "startseite", "inicio-de"],
  );
  if (specific) return specific;

  const candidates = restPages.filter(
    (p) => p.acf && !Array.isArray(p.acf) && Object.keys(p.acf).length > 0,
  );
  if (candidates.length === 0) return null;

  if (locale === "de") {
    const byLang = candidates.find(
      (p) =>
        p.lang?.toLowerCase().startsWith("de") ||
        (p.link && /\/de(\/|$)/i.test(p.link)),
    );
    if (byLang) return byLang.acf as Record<string, unknown>;
  }

  return (candidates[0].acf as Record<string, unknown>) ?? null;
}

function findHomePageRestItem(
  restPages: WpRestItem[],
  locale: Locale,
): WpRestItem | undefined {
  const slugs =
    locale === "de"
      ? ["startseite", "home-de", "inicio-de"]
      : ["homepage", "home", "home-en", "front-page"];

  return restPages.find((page) => slugs.includes(page.slug.toLowerCase()));
}

function mapHomepageGraphqlFields(
  fields: WpGraphqlHomepageFields | null | undefined,
): Record<string, unknown> {
  if (!fields) return {};

  const mapped: Record<string, unknown> = {};
  const assignString = (key: string, value: string | null | undefined) => {
    if (typeof value === "string" && value.trim().length > 0) {
      mapped[key] = value.trim();
    }
  };

  assignString("hero_title_prefix", fields.titleFirstLine);
  assignString("hero_title_emphasis", fields.titleSecondLine);
  assignString("hero_description", fields.heroText);
  assignString("hero_primary_cta", fields.mainCtaLabel);
  assignString("hero_banner_image", fields.bannerImage?.node?.sourceUrl);
  assignString("hero_secondary_cta_link", fields.secondCtaLink);
  assignString("numbers_intro_1", fields.numbersText);
  const ambiguousCtaValue = fields.mainCtaLabelCopy?.trim();
  if (ambiguousCtaValue) {
    if (/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(ambiguousCtaValue)) {
      mapped.hero_primary_cta_href = ambiguousCtaValue;
    } else {
      mapped.hero_secondary_cta = ambiguousCtaValue;
    }
  }

  if (typeof fields.showSection === "boolean") {
    mapped.numbers_show_section = fields.showSection;
  }

  return mapped;
}

function mapHomepageRestFields(
  acf: Record<string, unknown> | null,
): Record<string, unknown> {
  if (!acf) return {};

  const mapped: Record<string, unknown> = { ...acf };
  const fieldMap: Record<string, string> = {
    title_first_line: "hero_title_prefix",
    title_second_line: "hero_title_emphasis",
    hero_text: "hero_description",
    main_cta_label: "hero_primary_cta",
    main_cta_link: "hero_primary_cta_href",
    second_cta_label_copy: "hero_secondary_cta",
    second_cta_link: "hero_secondary_cta_link",
    banner_image: "hero_banner_image",
    numbers_title_first_line: "numbers_heading_top",
    numbers_title_second_line: "numbers_heading_emphasis",
    numbers_text: "numbers_intro_1",
  };
  for (const [source, target] of Object.entries(fieldMap)) {
    if (acf[source] !== undefined && acf[source] !== null) {
      mapped[target] = acf[source];
    }
  }

  const showNumbers = acf.show_numbers;
  if (typeof showNumbers === "boolean") {
    mapped.numbers_show_section = showNumbers;
  } else if (showNumbers === 0 || showNumbers === "0") {
    mapped.numbers_show_section = false;
  } else if (showNumbers === 1 || showNumbers === "1") {
    mapped.numbers_show_section = true;
  }
  return mapped;
}

function mapTranslationsMap(
  rawTranslations: WpRestItem["translations"],
  allItemsById: Map<number, { slug: string }>,
): Partial<Record<Locale, string>> | undefined {
  if (!rawTranslations || typeof rawTranslations !== "object") return undefined;
  const out: Partial<Record<Locale, string>> = {};
  for (const [key, val] of Object.entries(rawTranslations)) {
    const loc = normalizeLocale(key);
    if (typeof val === "number") {
      const target = allItemsById.get(val);
      if (target?.slug) out[loc] = target.slug;
    } else if (val && typeof val === "object" && val.slug) {
      out[loc] = val.slug;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function enrichPostsWithRestAndFilter(
  graphqlPosts: WpGraphqlPostNode[],
  restPosts: WpRestItem[],
  locale: Locale,
): Post[] {
  const restById = new Map<number, WpRestItem>();
  const restBySlug = new Map<string, WpRestItem>();
  for (const rp of restPosts) {
    restById.set(rp.id, rp);
    restBySlug.set(rp.slug, rp);
  }

  const mapRestPost = (rp: WpRestItem): Post => {
    const wpCats =
      rp._embedded?.["wp:term"]
        ?.flat()
        .filter((term) => term.taxonomy === "category") ?? [];
    const preferredCat =
      wpCats.find((category) => category.slug !== "uncategorized") ?? wpCats[0];
    const featuredMedia = rp._embedded?.["wp:featuredmedia"]?.[0];
    const authorName = rp._embedded?.author?.[0]?.name;

    return {
      id: String(rp.id),
      slug: rp.slug,
      title: decodeBasicEntities(rp.title?.rendered ?? ""),
      date: rp.date ?? "",
      content: rp.content?.rendered ?? "",
      excerpt: rp.excerpt?.rendered ?? "",
      category: preferredCat?.name,
      lang:
        rp.lang?.toLowerCase() ??
        detectLocaleFromUri(rp.link, rp.slug) ??
        undefined,
      translations: mapTranslationsMap(rp.translations, restById),
      author: authorName ? { node: { name: authorName } } : null,
      featuredImage: featuredMedia?.source_url
        ? {
            node: {
              sourceUrl: featuredMedia.source_url,
              altText: featuredMedia.alt_text ?? null,
              title:
                decodeBasicEntities(featuredMedia.title?.rendered ?? "").trim() ||
                null,
            },
          }
        : null,
    };
  };

  const graphqlIds = new Set(
    graphqlPosts
      .map((post) => post.databaseId)
      .filter((id): id is number => typeof id === "number"),
  );
  const graphqlSlugs = new Set(graphqlPosts.map((post) => post.slug));
  const enriched: Post[] = [
    ...graphqlPosts.map((post) => {
      const restMatch =
        (post.databaseId ? restById.get(post.databaseId) : undefined) ??
        restBySlug.get(post.slug);
      const categories = post.categories?.nodes ?? [];
      const preferredCategory =
        categories.find((category) => category.slug !== "uncategorized") ??
        categories[0];

      return {
        ...post,
        category: preferredCategory?.name,
        lang:
          restMatch?.lang?.toLowerCase() ??
          detectLocaleFromUri(restMatch?.link ?? post.uri, post.slug) ??
          post.lang,
        translations: mapTranslationsMap(restMatch?.translations, restById),
      };
    }),
    ...restPosts
      .filter((post) => !graphqlIds.has(post.id) && !graphqlSlugs.has(post.slug))
      .map(mapRestPost),
  ];

  return enriched
    .filter((post) => {
    const itemLocale = post.lang ? normalizeLocale(post.lang) : DEFAULT_LOCALE;
    return itemLocale === locale;
    })
    .sort((a, b) => {
      const aTime = Date.parse(a.date);
      const bTime = Date.parse(b.date);
      const normalizedATime = Number.isFinite(aTime)
        ? aTime
        : Number.NEGATIVE_INFINITY;
      const normalizedBTime = Number.isFinite(bTime)
        ? bTime
        : Number.NEGATIVE_INFINITY;
      if (normalizedATime === normalizedBTime) return 0;
      return normalizedATime < normalizedBTime ? 1 : -1;
    });
}

async function getHomeNumberCards(
  restNumbers: WpRestItem[],
  locale: Locale,
  defaultLocale: Locale,
  fallbackCards: HomeContentData["numbers"]["cards"],
): Promise<HomeContentData["numbers"]["cards"]> {
  const localizedNumbers = restNumbers
    .filter((item) => {
      const itemLocale =
        item.lang ??
        detectLocaleFromUri(item.link, item.slug) ??
        defaultLocale;
      return normalizeLocale(itemLocale) === locale;
    })
    .sort((a, b) => a.id - b.id);

  if (localizedNumbers.length === 0) {
    return fallbackCards;
  }

  const cards = await Promise.all(
    localizedNumbers.slice(0, fallbackCards.length).map(async (item, index) => {
      const restTitle = decodeBasicEntities(item.title?.rendered ?? "").trim();

      try {
        const { data } = await client.query<WpGraphqlNumberResult>({
          query: HOME_NUMBER_QUERY,
          variables: { id: String(item.id) },
          fetchPolicy: "no-cache",
        });
        const graphqlTitle = data?.numberCPT?.title
          ? decodeBasicEntities(data.numberCPT.title).trim()
          : "";
        // GraphQL POST bypasses Hostinger REST GET edge caching so edited titles update immediately.
        const label = graphqlTitle || restTitle;
        if (!label) {
          console.warn(`[wordpress] Number CPT item ${item.id} has no title.`);
          return null;
        }

        const value = data?.numberCPT?.numbersAcf?.numbersValue?.trim();
        if (!value) {
          console.warn(
            `[wordpress] Number CPT item ${item.id} has no numbersAcf.numbersValue.`,
          );
          return null;
        }

        const acf =
          item.acf && typeof item.acf === "object" && !Array.isArray(item.acf)
            ? item.acf
            : {};
        const iconValue = readAcfString(acf, "numbers_icon", locale)?.toLowerCase();
        const fallbackIcon = fallbackCards[index]?.icon ?? "trust";
        const icon: HomeNumberCardItem["icon"] =
          iconValue === "trust" ||
          iconValue === "foresight" ||
          iconValue === "responsibility"
            ? iconValue
            : fallbackIcon;

        return { title: label, text: value, icon };
      } catch (error) {
        if (isNextPrerenderControlFlowError(error)) {
          throw error;
        }
        console.error(
          `[wordpress] Failed to fetch Number CPT value for post ${item.id}.`,
          error,
        );
        return null;
      }
    }),
  );

  const validCards = cards.filter(
    (card): card is NonNullable<typeof card> => card !== null,
  );
  if (validCards.length === 0) return fallbackCards;

  return validCards;
}

function getNumbersDefaultLocale(
  restNumbers: WpRestItem[],
  siteLanguage?: string | null,
): Locale {
  const explicitLocales = new Set<Locale>();
  let hasUnmarkedNumbers = false;
  for (const item of restNumbers) {
    const itemLocale =
      item.lang ?? detectLocaleFromUri(item.link, item.slug);
    if (itemLocale) {
      explicitLocales.add(normalizeLocale(itemLocale));
    } else {
      hasUnmarkedNumbers = true;
    }
  }

  if (hasUnmarkedNumbers && explicitLocales.size === 1) {
    return explicitLocales.has("en") ? "de" : "en";
  }

  if (siteLanguage) {
    return normalizeLocale(siteLanguage);
  }

  return DEFAULT_LOCALE;
}

const HOME_NUMBER_QUERY = gql`
  query homeNumberById($id: ID!) {
    numberCPT(id: $id, idType: DATABASE_ID) {
      databaseId
      title
      numbersAcf {
        numbersValue
      }
    }
  }
`;

const HOME_PAGE_ACF_QUERY = gql`
  query homePageAcf($id: ID!) {
    page(id: $id, idType: DATABASE_ID) {
      homepage {
        bannerImage {
          node {
            sourceUrl
          }
        }
        titleFirstLine
        titleSecondLine
        heroText
        mainCtaLabel
        mainCtaLabelCopy
        secondCtaLink
        numbersText
        showSection
      }
    }
  }
`;

const HOME_WP_QUERY = gql`
  query homeWordPressData {
    generalSettings {
      title
      description
      url
      homeUrl
      language
      siteIconUrl
    }
    menus(first: 20) {
      nodes {
        id
        name
        slug
        locations
        menuItems(first: 40) {
          nodes {
            id
            label
            url
            path
            uri
            target
            parentId
          }
        }
      }
    }
    pages(first: 30) {
      nodes {
        id
        databaseId
        title
        slug
        uri
        content
        date
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
      }
    }
    posts(first: 30) {
      nodes {
        id
        databaseId
        slug
        uri
        title
        date
        excerpt
        author {
          node {
            name
          }
        }
        categories {
          nodes {
            name
            slug
          }
        }
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
      }
    }
  }
`;

export const getHomeWordPressData = cache(
  async (locale: Locale = DEFAULT_LOCALE): Promise<HomeWordPressData> => {
    const activeLocale = normalizeLocale(locale);

    try {
      const [graphqlRes, restRoot, restPages, restPosts, restNumbers] =
        await Promise.all([
          client
            .query<WpHomeQueryResult>({
              query: HOME_WP_QUERY,
              fetchPolicy: "no-cache",
            })
            .catch((error: unknown) => {
              if (isNextPrerenderControlFlowError(error)) {
                throw error;
              }
              return null;
            }),
          fetchJsonWithTimeout<WpRestRoot>(`${WP_BASE_URL}/wp-json`),
          fetchJsonWithTimeout<WpRestItem[]>(
            `${WP_BASE_URL}/wp-json/wp/v2/pages?_embed&per_page=30&lang=${activeLocale}`,
          ),
          fetchJsonWithTimeout<WpRestItem[]>(
            `${WP_BASE_URL}/wp-json/wp/v2/posts?_embed&per_page=30&lang=${activeLocale}`,
          ),
          fetchJsonWithTimeout<WpRestItem[]>(
            `${WP_BASE_URL}/wp-json/wp/v2/numbers?per_page=100`,
          ),
        ]);

      const data = graphqlRes?.data;
      const gs = data?.generalSettings;
      const safeRestPages = Array.isArray(restPages) ? restPages : [];
      const safeRestPosts = Array.isArray(restPosts) ? restPosts : [];
      const safeRestNumbers = Array.isArray(restNumbers) ? restNumbers : [];

      const homeRestPage = findHomePageRestItem(safeRestPages, activeLocale);
      let homepageGraphqlFields: WpGraphqlHomepageFields | null = null;
      if (homeRestPage) {
        try {
          const { data: homePageData } =
            await client.query<WpGraphqlHomepagePageResult>({
              query: HOME_PAGE_ACF_QUERY,
              variables: { id: String(homeRestPage.id) },
              fetchPolicy: "no-cache",
            });
          homepageGraphqlFields = homePageData?.page?.homepage ?? null;
        } catch (error) {
          if (isNextPrerenderControlFlowError(error)) {
            throw error;
          }
          console.error(
            `[wordpress] Failed to fetch Homepage ACF fields for page ${homeRestPage.id}.`,
            error,
          );
        }
      }

      const homeRestAcf = pickHomePageAcf(safeRestPages, activeLocale);
      if (homeRestPage && !homepageGraphqlFields && !homeRestAcf) {
        console.warn(
          `[wordpress] Homepage ACF group is unavailable for page ${homeRestPage.id}.`,
        );
      }
      const homeAcfFields = {
        ...mapHomepageRestFields(homeRestAcf),
        ...mapHomepageGraphqlFields(homepageGraphqlFields),
      };
      const homeAcf =
        Object.keys(homeAcfFields).length > 0 ? homeAcfFields : null;
      const aboutAcf = pickPageAcfBySlugs(
        safeRestPages,
        activeLocale,
        ["about", "about-us"],
        ["about-de", "ueber-uns", "uber-uns"],
      );
      const mergedAcf =
        homeAcf || aboutAcf
          ? { ...(homeAcf ?? {}), ...(aboutAcf ?? {}) }
          : null;
      const content = mergeAcfIntoHomeContent(mergedAcf, activeLocale);
      content.numbers.cards = await getHomeNumberCards(
        safeRestNumbers,
        activeLocale,
        getNumbersDefaultLocale(safeRestNumbers, gs?.language),
        content.numbers.cards,
      );

      const wpUrl = gs?.url || restRoot?.url || WP_BASE_URL;
      const acfSiteTitle = homeAcf
        ? readAcfString(homeAcf, "site_title", activeLocale)
        : undefined;
      const acfSiteTagline = homeAcf
        ? readAcfString(homeAcf, "site_tagline", activeLocale) ||
          readAcfString(homeAcf, "footer_description", activeLocale)
        : undefined;

      const title =
        acfSiteTitle ||
        gs?.title?.trim() ||
        restRoot?.name?.trim() ||
        DEFAULT_SITE_TITLE;
      const description =
        acfSiteTagline ||
        gs?.description?.trim() ||
        restRoot?.description?.trim() ||
        "";
      const siteIconUrl =
        gs?.siteIconUrl ||
        (restRoot?.site_icon_url && restRoot.site_icon_url.length > 0
          ? restRoot.site_icon_url
          : null);

      const siteLogoUrl =
        restRoot?.site_logo && restRoot.site_logo > 0
          ? await fetchMediaUrlByDatabaseId(restRoot.site_logo)
          : null;

      const restPageById = new Map<number, WpRestItem>();
      const restPageBySlug = new Map<string, WpRestItem>();
      for (const rp of safeRestPages) {
        restPageById.set(rp.id, rp);
        restPageBySlug.set(rp.slug, rp);
      }

      const graphqlPages = data?.pages?.nodes ?? [];
      const pages: WordPressPage[] =
        graphqlPages.length > 0
          ? graphqlPages.map((p) => {
              const restMatch =
                (p.databaseId ? restPageById.get(p.databaseId) : undefined) ??
                restPageBySlug.get(p.slug);
              return {
                ...p,
                lang:
                  restMatch?.lang?.toLowerCase() ??
                  detectLocaleFromUri(restMatch?.link ?? p.uri, p.slug) ??
                  undefined,
                translations: mapTranslationsMap(
                  restMatch?.translations,
                  restPageById,
                ),
              };
            })
          : safeRestPages.map((rp) => {
              const featuredMedia = rp._embedded?.["wp:featuredmedia"]?.[0];
              return {
                id: String(rp.id),
                title: decodeBasicEntities(rp.title?.rendered ?? ""),
                slug: rp.slug,
                uri: normalizeWpHref(rp.link, wpUrl),
                content: rp.content?.rendered ?? "",
                date: rp.date,
                lang:
                  rp.lang?.toLowerCase() ??
                  detectLocaleFromUri(rp.link, rp.slug) ??
                  undefined,
                translations: mapTranslationsMap(rp.translations, restPageById),
                featuredImage: featuredMedia?.source_url
                  ? {
                      node: {
                        sourceUrl: featuredMedia.source_url,
                        altText: featuredMedia.alt_text ?? null,
                      },
                    }
                  : null,
              };
            });

      const menus = data?.menus?.nodes ?? [];
      const headerMenu = findMenuByLocaleAndKeywords(menus, activeLocale, [
        "primary",
        "header",
        "main",
        "top",
      ]);
      const footerMenu = findMenuByLocaleAndKeywords(menus, activeLocale, [
        "footer",
        "menu",
      ]);
      const socialMenu = findMenuByLocaleAndKeywords(menus, activeLocale, [
        "social",
      ]);

      const headerLinks = mapMenuItems(headerMenu, wpUrl, pages);
      const footerMenuLinks = mapMenuItems(footerMenu, wpUrl, pages).filter(
        (link) =>
          content.testimonials.visible !== false || !/#stories$/i.test(link.href),
      );
      const socialLinks = mapMenuItems(socialMenu, wpUrl, pages);

      const filteredPosts = enrichPostsWithRestAndFilter(
        data?.posts?.nodes ?? [],
        safeRestPosts,
        activeLocale,
      );

      return {
        site: {
          title,
          description,
          url: wpUrl,
          language: activeLocale,
          siteIconUrl,
          siteLogoUrl,
          headerLinks:
            headerLinks.length > 0
              ? headerLinks
              : getDefaultHeaderLinks(activeLocale),
          footerMenuLinks:
            footerMenuLinks.length > 0
              ? footerMenuLinks
              : getDefaultFooterMenuLinks(activeLocale),
          socialLinks:
            socialLinks.length > 0 ? socialLinks : DEFAULT_SOCIAL_LINKS,
          legalLinks: buildLegalLinks(menus, pages, wpUrl, activeLocale),
        },
        content,
        latestPosts: filteredPosts.slice(0, 3),
        pages,
      };
    } catch (error) {
      if (isNextPrerenderControlFlowError(error)) {
        throw error;
      }
      return {
        site: getDefaultSiteData(activeLocale),
        content: getDefaultHomeContent(activeLocale),
        latestPosts: [],
        pages: [],
      };
    }
  },
);

export async function getWordPressPosts(
  locale: Locale = DEFAULT_LOCALE,
): Promise<Post[]> {
  const activeLocale = normalizeLocale(locale);
  try {
    const [graphqlRes, restPosts] = await Promise.all([
      client
        .query<WpHomeQueryResult>({
          query: gql`
            query allPostsMultilingual {
              posts(first: 50) {
                nodes {
                  id
                  databaseId
                  slug
                  uri
                  title
                  date
                  excerpt
                  author {
                    node {
                      name
                    }
                  }
                  categories {
                    nodes {
                      name
                      slug
                    }
                  }
                  featuredImage {
                    node {
                      sourceUrl
                      altText
                    }
                  }
                }
              }
            }
          `,
          fetchPolicy: "no-cache",
        })
        .catch(() => null),
      fetchAllWordPressPosts(activeLocale),
    ]);

    return enrichPostsWithRestAndFilter(
      graphqlRes?.data?.posts?.nodes ?? [],
      restPosts ?? [],
      activeLocale,
    );
  } catch {
    return [];
  }
}

export async function getWordPressPostBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<{ post: Post | null; relatedPosts: Post[] }> {
  const activeLocale = normalizeLocale(locale);
  try {
    const [postRes, restAllPosts, allGraphqlPosts] = await Promise.all([
      client
        .query<{ post?: WpGraphqlPostNode | null }>({
          query: gql`
            query postBySlug($slug: ID!) {
              post(id: $slug, idType: SLUG) {
                id
                databaseId
                slug
                uri
                title
                date
                content
                excerpt
                author {
                  node {
                    name
                  }
                }
                categories {
                  nodes {
                    name
                    slug
                  }
                }
                featuredImage {
                  node {
                    sourceUrl
                    altText
                    title
                  }
                }
              }
            }
          `,
          variables: { slug },
          fetchPolicy: "no-cache",
        })
        .catch(() => null),
      fetchJsonWithTimeout<WpRestItem[]>(
        `${WP_BASE_URL}/wp-json/wp/v2/posts?_embed&per_page=50`,
      ),
      getWordPressPosts(activeLocale),
    ]);

    const safeRestPosts = Array.isArray(restAllPosts) ? restAllPosts : [];
    const restById = new Map<number, WpRestItem>();
    const restBySlug = new Map<string, WpRestItem>();
    for (const rp of safeRestPosts) {
      restById.set(rp.id, rp);
      restBySlug.set(rp.slug, rp);
    }

    const gp = postRes?.data?.post;
    let post: Post | null = null;

    if (gp) {
      const restMatch =
        (gp.databaseId ? restById.get(gp.databaseId) : undefined) ??
        restBySlug.get(gp.slug);
      const restFeaturedMedia =
        restMatch?._embedded?.["wp:featuredmedia"]?.[0];
      const cats = gp.categories?.nodes ?? [];
      const preferred = cats.find((c) => c.slug !== "uncategorized") ?? cats[0];
      post = {
        ...gp,
        featuredImage: gp.featuredImage?.node
          ? {
              node: {
                ...gp.featuredImage.node,
                title:
                  gp.featuredImage.node.title?.trim() ||
                  (restFeaturedMedia?.title?.rendered
                    ? decodeBasicEntities(
                        restFeaturedMedia.title.rendered,
                      ).trim()
                    : null),
              },
            }
          : gp.featuredImage,
        category: preferred?.name ?? undefined,
        lang:
          restMatch?.lang?.toLowerCase() ??
          detectLocaleFromUri(restMatch?.link ?? gp.uri, gp.slug) ??
          undefined,
        translations: mapTranslationsMap(restMatch?.translations, restById),
      };
    } else if (restBySlug.has(slug)) {
      const rp = restBySlug.get(slug)!;
      const wpCats =
        rp._embedded?.["wp:term"]
          ?.flat()
          .filter((t) => t.taxonomy === "category") ?? [];
      const preferredCat =
        wpCats.find((c) => c.slug !== "uncategorized") ?? wpCats[0];
      const featuredMedia = rp._embedded?.["wp:featuredmedia"]?.[0];
      const authorName = rp._embedded?.author?.[0]?.name;
      post = {
        id: String(rp.id),
        slug: rp.slug,
        title: decodeBasicEntities(rp.title?.rendered ?? ""),
        date: rp.date ?? "",
        content: rp.content?.rendered ?? "",
        excerpt: rp.excerpt?.rendered ?? "",
        category: preferredCat?.name,
        lang:
          rp.lang?.toLowerCase() ??
          detectLocaleFromUri(rp.link, rp.slug) ??
          undefined,
        translations: mapTranslationsMap(rp.translations, restById),
        author: authorName ? { node: { name: authorName } } : null,
        featuredImage: featuredMedia?.source_url
          ? {
              node: {
                sourceUrl: featuredMedia.source_url,
                altText: featuredMedia.alt_text ?? null,
                title:
                  decodeBasicEntities(featuredMedia.title?.rendered ?? "").trim() ||
                  null,
              },
            }
          : null,
      };
    }

    const relatedPosts = allGraphqlPosts
      .filter((p) => p.slug !== slug)
      .slice(0, 3);

    return { post, relatedPosts };
  } catch {
    return { post: null, relatedPosts: [] };
  }
}

export async function getWordPressSiteData(
  locale: Locale = DEFAULT_LOCALE,
): Promise<WordPressSiteData> {
  const { site } = await getHomeWordPressData(locale);
  return site;
}

export async function getCachedSiteMetadata(locale: Locale = DEFAULT_LOCALE) {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 3600 });

  const { site } = await getHomeWordPressData(locale);
  if (!site.siteIconUrl) {
    console.warn(
      "[wordpress] WordPress Site Icon is not configured; no favicon will be served.",
    );
  }
  if (!site.description) {
    console.warn(
      "[wordpress] WordPress site description is empty; set the ACF Site Tagline or WordPress tagline.",
    );
  }

  return {
    title: site.title,
    description: site.description,
    siteIconUrl: site.siteIconUrl,
  };
}

export async function getWordPressPageBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<WordPressPage | null> {
  const { pages } = await getHomeWordPressData(locale);
  const directMatch = pages.find(
    (p) => p.slug.toLowerCase() === slug.toLowerCase(),
  );

  // If the current page has a Polylang translation matching active locale, return that translated page!
  if (directMatch?.translations?.[locale]) {
    const translatedSlug = directMatch.translations[locale];
    const translatedPage = pages.find(
      (p) => p.slug.toLowerCase() === translatedSlug?.toLowerCase(),
    );
    if (translatedPage) return translatedPage;
  }

  if (directMatch) return directMatch;

  try {
    const restBySlug = await fetchJsonWithTimeout<WpRestItem[]>(
      `${WP_BASE_URL}/wp-json/wp/v2/pages?_embed&slug=${encodeURIComponent(slug)}`,
    );
    const rp = Array.isArray(restBySlug) ? restBySlug[0] : undefined;
    if (rp) {
      const featuredMedia = rp._embedded?.["wp:featuredmedia"]?.[0];
      return {
        id: String(rp.id),
        title: decodeBasicEntities(rp.title?.rendered ?? ""),
        slug: rp.slug,
        uri: normalizeWpHref(rp.link, WP_BASE_URL),
        content: rp.content?.rendered ?? "",
        date: rp.date,
        lang:
          rp.lang?.toLowerCase() ??
          detectLocaleFromUri(rp.link, rp.slug) ??
          undefined,
        featuredImage: featuredMedia?.source_url
          ? {
              node: {
                sourceUrl: featuredMedia.source_url,
                altText: featuredMedia.alt_text ?? null,
              },
            }
          : null,
      };
    }

    const { data } = await client.query<{ page?: WordPressPage | null }>({
      query: gql`
        query pageBySlug($slug: ID!) {
          page(id: $slug, idType: URI) {
            id
            title
            slug
            uri
            content
            date
            featuredImage {
              node {
                sourceUrl
                altText
              }
            }
          }
        }
      `,
      variables: { slug },
      fetchPolicy: "no-cache",
    });
    return data?.page ?? null;
  } catch {
    return null;
  }
}
