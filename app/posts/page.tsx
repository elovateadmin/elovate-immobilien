import Image from "next/image";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { BlogNewsletter } from "../blog-newsletter";
import { HomeFooter } from "../home-footer";
import { HomeHeader } from "../home-interactions";
import { getRequestLocale } from "../lib/locale";
import { formatPostDate, getPostExcerpt } from "../lib/posts";
import {
  getHomeWordPressData,
  getWordPressPosts,
} from "../lib/wordpress";
import { BlogArchiveClient } from "./blog-archive-client";

export default function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  return (
    <ViewTransition
      enter={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "none",
      }}
      exit={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "none",
      }}
      default="none"
    >
      <Suspense
        fallback={
          <div className="home-page blog-page loading-state">
            <HomeHeader theme="light" active="Blog" />
            <main className="home-container" style={{ paddingBlock: "120px" }}>
              <p>Loading journal...</p>
            </main>
            <HomeFooter />
          </div>
        }
      >
        <PostsArchive searchParams={searchParams} />
      </Suspense>
    </ViewTransition>
  );
}

async function PostsArchive({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const locale = await getRequestLocale(searchParams);
  const [wpData, posts] = await Promise.all([
    getHomeWordPressData(locale),
    getWordPressPosts(locale),
  ]);

  const { site, content } = wpData;
  const blogCopy = content.blog;

  const featuredPost = posts[0] ?? null;
  const gridPosts = posts.length > 1 ? posts.slice(1) : [];

  const wpCategories = [
    ...new Set(
      posts
        .map((p) => p.category)
        .filter(
          (c): c is string =>
            c !== undefined && c !== null && c.trim().length > 0,
        ),
    ),
  ];

  return (
    <div className="home-page blog-page">
      <HomeHeader
        theme="light"
        active="Blog"
        siteTitle={site.title}
        siteLogoUrl={site.siteLogoUrl}
        navLinks={site.headerLinks}
        initialLanguage={locale === "de" ? "German (Deutsch)" : "English"}
        locale={locale}
        headerCopy={content.header}
      />

      <main id="main-content">
        {/* Blog Hero Heading */}
        <section className="blog-hero-section">
          <div className="home-container">
            <span className="blog-eyebrow">{blogCopy.eyebrow}</span>
            <div className="blog-hero-split">
              <h1 className="blog-hero-title">
                <span>{blogCopy.heroTitleTop}</span>
                <em>{blogCopy.heroTitleEmphasis}</em>
              </h1>
              <p className="blog-hero-copy">{blogCopy.heroCopy}</p>
            </div>
          </div>
        </section>

        {/* Featured Article Banner — only if WP returned posts */}
        {featuredPost && (
          <section className="blog-featured-section">
            <div className="home-container">
              <article className="blog-featured-card">
                <Link
                  href={`/posts/${featuredPost.slug}`}
                  className="blog-featured-media"
                  transitionTypes={["nav-forward"]}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <Image
                    src={
                      featuredPost.featuredImage?.node?.sourceUrl ??
                      "/images/services-architecture.png"
                    }
                    alt={
                      featuredPost.featuredImage?.node?.altText ||
                      featuredPost.title
                    }
                    width={1000}
                    height={640}
                    priority
                    unoptimized
                  />
                  <div className="blog-blueprint-badge" aria-hidden="true">
                    <Image
                      src="/images/faq-texture.jpg"
                      alt=""
                      width={180}
                      height={100}
                      unoptimized
                    />
                  </div>
                </Link>
                <div className="blog-featured-content">
                  <span className="blog-featured-tag">
                    {blogCopy.featuredTag}
                    {featuredPost.category
                      ? ` / ${featuredPost.category.toUpperCase()}`
                      : ""}
                  </span>
                  <h2>
                    <Link
                      href={`/posts/${featuredPost.slug}`}
                      transitionTypes={["nav-forward"]}
                    >
                      {featuredPost.title}
                    </Link>
                  </h2>
                  <p className="blog-featured-excerpt">
                    {getPostExcerpt(featuredPost.excerpt, 180)}
                  </p>
                  <div className="blog-featured-meta">
                    <span>
                      {formatPostDate(featuredPost.date, locale)} ·{" "}
                      {featuredPost.readTime ?? blogCopy.minReadSuffix}
                    </span>
                    <Link
                      href={`/posts/${featuredPost.slug}`}
                      className="blog-featured-link"
                      transitionTypes={["nav-forward"]}
                    >
                      {blogCopy.readStoryLabel} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          </section>
        )}

        {/* Empty state when WordPress is offline / no posts in selected language */}
        {!featuredPost && (
          <section className="blog-featured-section">
            <div className="home-container">
              <div className="blog-empty-hero">
                <p>{blogCopy.emptyHero}</p>
              </div>
            </div>
          </section>
        )}

        {/* Latest Perspectives Grid with Filters and Pagination */}
        <BlogArchiveClient
          posts={gridPosts}
          categories={wpCategories}
          locale={locale}
          copy={blogCopy}
        />

        {/* Newsletter Callout */}
        <BlogNewsletter locale={locale} copy={blogCopy} />
      </main>

      <HomeFooter site={site} content={content} locale={locale} />
    </div>
  );
}
