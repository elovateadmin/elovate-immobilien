import { gql } from "@apollo/client";
import { cacheLife } from "next/cache";
import { cache } from "react";
import { client } from "./apollo-client";
import { type Post } from "./posts";
import {
  DEFAULT_FOOTER_MENU_LINKS,
  DEFAULT_HEADER_LINKS,
  DEFAULT_LEGAL_LINKS,
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  DEFAULT_SOCIAL_LINKS,
  type NavLinkItem,
  type WordPressPage,
  type WordPressSiteData,
} from "./wordpress-types";

export type { NavLinkItem, WordPressPage, WordPressSiteData };
export {
  DEFAULT_FOOTER_MENU_LINKS,
  DEFAULT_HEADER_LINKS,
  DEFAULT_LEGAL_LINKS,
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  DEFAULT_SOCIAL_LINKS,
};

export const WP_BASE_URL = "http://elovate-immobilien.local";

export type HomeWordPressData = {
  site: WordPressSiteData;
  latestPosts: Post[];
  pages: WordPressPage[];
};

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
    nodes: WordPressPage[];
  } | null;
  posts?: {
    nodes: Array<
      Post & {
        categories?: { nodes?: Array<{ name: string; slug: string }> } | null;
      }
    >;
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
      const rest = trimmed.slice(cleanBase.length) || "/";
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

function findMenuByKeywords(
  menus: WpGraphqlMenu[],
  keywords: string[],
): WpGraphqlMenu | undefined {
  return menus.find((menu) => {
    const haystack = [
      menu.slug,
      menu.name,
      ...(menu.locations ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return keywords.some((kw) => haystack.includes(kw));
  });
}

function buildLegalLinks(
  menus: WpGraphqlMenu[],
  pages: WordPressPage[],
  wpUrl: string,
): NavLinkItem[] {
  const legalMenu = findMenuByKeywords(menus, ["legal", "footer-bottom", "policy"]);
  const mappedMenu = mapMenuItems(legalMenu, wpUrl, pages);
  if (mappedMenu.length > 0) {
    return mappedMenu;
  }

  const slugMap: Array<{ label: string; slugs: string[] }> = [
    { label: "Terms & Conditions", slugs: ["terms-and-conditions", "terms", "agb"] },
    { label: "Privacy Policy", slugs: ["privacy-policy", "privacy", "datenschutz"] },
    {
      label: "Cookie Policy / Cookie Settings",
      slugs: ["cookie-policy", "cookies", "cookie-settings"],
    },
    { label: "Imprint", slugs: ["imprint", "impressum"] },
  ];

  return slugMap.map(({ label, slugs }) => {
    const matchedPage = pages.find((p) => slugs.includes(p.slug.toLowerCase()));
    return {
      label,
      href: matchedPage ? `/pages/${matchedPage.slug}` : "/#contact",
    };
  });
}

async function fetchWpRestRoot(): Promise<WpRestRoot | null> {
  try {
    const res = await fetch(`${WP_BASE_URL}/wp-json`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    return (await res.json()) as WpRestRoot;
  } catch {
    return null;
  }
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

function getDefaultSiteData(): WordPressSiteData {
  return {
    title: DEFAULT_SITE_TITLE,
    description: "",
    url: WP_BASE_URL,
    language: "en",
    siteIconUrl: null,
    siteLogoUrl: null,
    headerLinks: DEFAULT_HEADER_LINKS,
    footerMenuLinks: DEFAULT_FOOTER_MENU_LINKS,
    socialLinks: DEFAULT_SOCIAL_LINKS,
    legalLinks: DEFAULT_LEGAL_LINKS,
  };
}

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
    menus(first: 10) {
      nodes {
        id
        name
        slug
        locations
        menuItems(first: 30) {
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
    pages(first: 20) {
      nodes {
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
    posts(first: 3) {
      nodes {
        id
        slug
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
  async (): Promise<HomeWordPressData> => {
  try {
    const [graphqlRes, restRoot] = await Promise.all([
      client.query<WpHomeQueryResult>({
        query: HOME_WP_QUERY,
        fetchPolicy: "no-cache",
      }),
      fetchWpRestRoot(),
    ]);

    const data = graphqlRes.data;
    const gs = data?.generalSettings;
    const wpUrl = gs?.url || restRoot?.url || WP_BASE_URL;
    const title = gs?.title?.trim() || restRoot?.name?.trim() || DEFAULT_SITE_TITLE;
    const description =
      gs?.description?.trim() || restRoot?.description?.trim() || "";
    const rawLang = (gs?.language || "").toLowerCase();
    const language: "en" | "de" = rawLang.startsWith("de") ? "de" : "en";
    const siteIconUrl =
      gs?.siteIconUrl ||
      (restRoot?.site_icon_url && restRoot.site_icon_url.length > 0
        ? restRoot.site_icon_url
        : null);

    const siteLogoUrl =
      restRoot?.site_logo && restRoot.site_logo > 0
        ? await fetchMediaUrlByDatabaseId(restRoot.site_logo)
        : null;

    const menus = data?.menus?.nodes ?? [];
    const pages = data?.pages?.nodes ?? [];

    const headerMenu = findMenuByKeywords(menus, [
      "primary",
      "header",
      "main",
      "top",
    ]);
    const footerMenu = findMenuByKeywords(menus, ["footer", "menu"]);
    const socialMenu = findMenuByKeywords(menus, ["social"]);

    const headerLinks = mapMenuItems(headerMenu, wpUrl, pages);
    const footerMenuLinks = mapMenuItems(footerMenu, wpUrl, pages);
    const socialLinks = mapMenuItems(socialMenu, wpUrl, pages);

    const latestPosts: Post[] = (data?.posts?.nodes ?? []).map((p) => {
      const cats = p.categories?.nodes ?? [];
      const preferredCategory =
        cats.find((c) => c.slug !== "uncategorized") ?? cats[0];
      return {
        ...p,
        category: preferredCategory?.name,
      };
    });

    return {
      site: {
        title,
        description,
        url: wpUrl,
        language,
        siteIconUrl,
        siteLogoUrl,
        headerLinks:
          headerLinks.length > 0 ? headerLinks : DEFAULT_HEADER_LINKS,
        footerMenuLinks:
          footerMenuLinks.length > 0
            ? footerMenuLinks
            : DEFAULT_FOOTER_MENU_LINKS,
        socialLinks:
          socialLinks.length > 0 ? socialLinks : DEFAULT_SOCIAL_LINKS,
        legalLinks: buildLegalLinks(menus, pages, wpUrl),
      },
      latestPosts,
      pages,
    };
  } catch {
    return {
      site: getDefaultSiteData(),
      latestPosts: [],
      pages: [],
    };
  }
});

export async function getWordPressSiteData(): Promise<WordPressSiteData> {
  const { site } = await getHomeWordPressData();
  return site;
}

export async function getCachedSiteMetadata() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 3600 });

  try {
    const [graphqlRes, restRoot] = await Promise.all([
      client.query<WpHomeQueryResult>({
        query: gql`
          query siteMetadata {
            generalSettings {
              title
              description
              language
              siteIconUrl
            }
          }
        `,
        fetchPolicy: "no-cache",
      }),
      fetchWpRestRoot(),
    ]);

    const gs = graphqlRes.data?.generalSettings;
    const title = gs?.title?.trim() || restRoot?.name?.trim() || DEFAULT_SITE_TITLE;
    const description =
      gs?.description?.trim() ||
      restRoot?.description?.trim() ||
      DEFAULT_SITE_DESCRIPTION;
    const siteIconUrl =
      gs?.siteIconUrl ||
      (restRoot?.site_icon_url && restRoot.site_icon_url.length > 0
        ? restRoot.site_icon_url
        : null);
    const rawLang = (gs?.language || "").toLowerCase();
    const language: "en" | "de" = rawLang.startsWith("de") ? "de" : "en";

    return {
      title,
      description,
      siteIconUrl,
      language,
    };
  } catch {
    return {
      title: DEFAULT_SITE_TITLE,
      description: DEFAULT_SITE_DESCRIPTION,
      siteIconUrl: null,
      language: "en" as const,
    };
  }
}

export async function getWordPressPageBySlug(
  slug: string,
): Promise<WordPressPage | null> {
  try {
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
