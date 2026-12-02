import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { BlogNewsletter } from "../../blog-newsletter";
import { HomeFooter } from "../../home-footer";
import { HomeHeader } from "../../home-interactions";
import { getRequestLocale } from "../../lib/locale";
import { fallbackPosts, formatPostDate, getPostExcerpt } from "../../lib/posts";
import {
  getHomeWordPressData,
  getWordPressPostBySlug,
} from "../../lib/wordpress";

export default function PostPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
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
              <p>Loading article...</p>
            </main>
            <HomeFooter />
          </div>
        }
      >
        <PostContent params={params} searchParams={searchParams} />
      </Suspense>
    </ViewTransition>
  );
}

async function PostContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const [{ slug }, locale] = await Promise.all([
    params,
    getRequestLocale(searchParams),
  ]);

  const [wpData, postResult] = await Promise.all([
    getHomeWordPressData(locale),
    getWordPressPostBySlug(slug, locale),
  ]);

  const post =
    postResult.post ?? fallbackPosts.find((p) => p.slug === slug) ?? null;

  if (!post) {
    notFound();
  }

  const { site, content } = wpData;
  const blogCopy = content.blog;
  const relatedPosts = postResult.relatedPosts;
  const image = post.featuredImage?.node;

  return (
    <div className="home-page blog-page single-post-page">
      <HomeHeader
        theme="light"
        active="Blog"
        siteTitle={site.title}
        siteLogoUrl={site.siteLogoUrl}
        navLinks={site.headerLinks}
        initialLanguage={locale === "de" ? "German (Deutsch)" : "English"}
        locale={locale}
        translations={post.translations}
        translationBasePath="/posts"
        headerCopy={content.header}
      />

      <main id="main-content">
        <article className="single-article">
          {/* Article Header */}
          <header className="single-article-header">
            <div className="home-container single-article-container">
              <Link
                href="/posts"
                className="single-back-link"
                transitionTypes={["nav-back"]}
              >
                {blogCopy.backToJournal}
              </Link>
              <h1 className="single-article-title">{post.title}</h1>
              <div className="single-article-meta-row">
                <span className="single-article-category">
                  {post.category?.toUpperCase() ?? "ARTICLE"}
                </span>
                <span className="single-article-byline">
                  {blogCopy.byPrefix}{" "}
                  {post.author?.node?.name ?? "the Editorial Team"} ·{" "}
                  {formatPostDate(post.date, locale)} ·{" "}
                  {post.readTime ?? blogCopy.minReadSuffix}
                </span>
              </div>
            </div>
          </header>

          {/* Featured Hero Cover */}
          <div className="home-container single-article-container">
            <figure className="single-article-cover">
              <div className="single-article-image-wrap">
                <Image
                  src={image?.sourceUrl ?? "/images/services-architecture.png"}
                  alt={image?.altText || post.title}
                  width={1400}
                  height={800}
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
              </div>
              <figcaption className="single-article-caption">
                {blogCopy.coverCaption}
              </figcaption>
            </figure>
          </div>

          {/* Article Body Content */}
          <div className="home-container single-body-container">
            <div
              className="single-article-body"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Next Chapter CTA Box */}
            <div className="single-cta-box">
              <h3>{blogCopy.ctaTitle}</h3>
              <p>{blogCopy.ctaCopy}</p>
              <Link href="/#contact" className="single-cta-link">
                {blogCopy.ctaLink} <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* Share Article Row */}
            <div className="single-share-row">
              <span className="single-share-label">{blogCopy.shareLabel}</span>
              <div className="single-share-links">
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                    `https://elovate-immobilien.de/posts/${post.slug}`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    post.title,
                  )}&url=${encodeURIComponent(
                    `https://elovate-immobilien.de/posts/${post.slug}`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Twitter
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    post.title,
                  )}&body=${encodeURIComponent(
                    `https://elovate-immobilien.de/posts/${post.slug}`,
                  )}`}
                >
                  Email
                </a>
              </div>
            </div>
          </div>
        </article>

        {/* More Perspectives Section — only when WP returned related posts */}
        {relatedPosts.length > 0 && (
          <section className="blog-more-section" aria-labelledby="more-heading">
            <div className="home-container">
              <div className="blog-latest-header">
                <h2 id="more-heading">{blogCopy.moreTitle}</h2>
                <Link
                  href="/posts"
                  className="blog-more-link"
                  transitionTypes={["nav-back"]}
                >
                  {blogCopy.viewAllArticles} <span aria-hidden="true">→</span>
                </Link>
              </div>

              <div className="blog-card-grid">
                {relatedPosts.map((relPost) => {
                  const relImage = relPost.featuredImage?.node;
                  return (
                    <article className="blog-card" key={relPost.id}>
                      <Link
                        href={`/posts/${relPost.slug}`}
                        className="blog-card-media"
                        transitionTypes={["nav-forward"]}
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <Image
                          src={relImage?.sourceUrl ?? "/property-fallback.jpg"}
                          alt={relImage?.altText || relPost.title}
                          width={600}
                          height={400}
                          unoptimized
                        />
                      </Link>
                      <div className="blog-card-content">
                        <span className="blog-card-category">
                          {relPost.category ?? ""}
                        </span>
                        <h3>
                          <Link
                            href={`/posts/${relPost.slug}`}
                            transitionTypes={["nav-forward"]}
                          >
                            {relPost.title}
                          </Link>
                        </h3>
                        <p className="blog-card-excerpt">
                          {getPostExcerpt(relPost.excerpt)}
                        </p>
                        <div className="blog-card-footer">
                          <span className="blog-card-meta">
                            {formatPostDate(relPost.date, locale)} ·{" "}
                            {relPost.readTime ?? blogCopy.minReadSuffix}
                          </span>
                          <Link
                            href={`/posts/${relPost.slug}`}
                            className="blog-card-link"
                            transitionTypes={["nav-forward"]}
                          >
                            {blogCopy.readArticleLabel}{" "}
                            <span aria-hidden="true">→</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Newsletter Section */}
        <BlogNewsletter locale={locale} copy={blogCopy} />
      </main>

      <HomeFooter site={site} content={content} locale={locale} />
    </div>
  );
}
