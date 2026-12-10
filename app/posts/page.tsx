import Image from "next/image";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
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
          <div className="home-page blog-page journal-loading-page">
            <HomeHeader theme="light" active="Blog" />
            <main
              id="main-content"
              className="journal-loading-content"
              aria-busy="true"
              aria-label="Loading journal"
            >
              <section className="blog-hero-section" aria-hidden="true">
                <div className="home-container">
                  <span className="blog-loading-skeleton journal-loading-eyebrow" />
                  <div className="blog-hero-split">
                    <div className="journal-loading-heading">
                      <span className="blog-loading-skeleton journal-loading-heading-line journal-loading-heading-line-long" />
                      <span className="blog-loading-skeleton journal-loading-heading-line journal-loading-heading-line-short" />
                    </div>
                    <div className="journal-loading-copy">
                      <span className="blog-loading-skeleton" />
                      <span className="blog-loading-skeleton" />
                      <span className="blog-loading-skeleton journal-loading-copy-line-short" />
                    </div>
                  </div>
                </div>
              </section>

              <section
                className="blog-featured-section"
                aria-hidden="true"
              >
                <div className="home-container">
                  <div className="blog-featured-card">
                    <div className="blog-loading-skeleton journal-loading-featured-media" />
                    <div className="blog-featured-content journal-loading-featured-content">
                      <span className="blog-loading-skeleton journal-loading-featured-tag" />
                      <div className="journal-loading-featured-title">
                        <span className="blog-loading-skeleton" />
                        <span className="blog-loading-skeleton journal-loading-featured-title-line-short" />
                      </div>
                      <div className="journal-loading-lines">
                        <span className="blog-loading-skeleton" />
                        <span className="blog-loading-skeleton" />
                        <span className="blog-loading-skeleton journal-loading-copy-line-short" />
                      </div>
                      <div className="blog-featured-meta">
                        <span className="blog-loading-skeleton journal-loading-featured-meta" />
                        <span className="blog-loading-skeleton journal-loading-featured-link" />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="blog-latest-section" aria-hidden="true">
                <div className="home-container">
                  <div className="blog-latest-header journal-loading-latest-header">
                    <span className="blog-loading-skeleton journal-loading-latest-title" />
                    <span className="blog-loading-skeleton journal-loading-count" />
                  </div>
                  <div className="blog-category-filters journal-loading-filters">
                    <span className="blog-loading-skeleton journal-loading-filter-all" />
                    <span className="blog-loading-skeleton journal-loading-filter" />
                    <span className="blog-loading-skeleton journal-loading-filter" />
                  </div>
                  <div className="blog-card-grid">
                    {Array.from({ length: 3 }, (_, index) => (
                      <article className="blog-card" key={index}>
                        <div className="blog-loading-skeleton journal-loading-card-media" />
                        <div className="blog-card-content journal-loading-card-content">
                          <span className="blog-loading-skeleton journal-loading-card-category" />
                          <span className="blog-loading-skeleton journal-loading-card-title" />
                          <span className="blog-loading-skeleton journal-loading-card-title journal-loading-card-title-short" />
                          <div className="journal-loading-lines">
                            <span className="blog-loading-skeleton" />
                            <span className="blog-loading-skeleton journal-loading-copy-line-short" />
                          </div>
                          <span className="blog-loading-skeleton journal-loading-card-meta" />
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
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

      </main>

      <HomeFooter site={site} content={content} locale={locale} />
    </div>
  );
}
