import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { HomeFooter } from "../../home-footer";
import { HomeHeader } from "../../home-interactions";
import { getRequestLocale } from "../../lib/locale";
import {
  getHomeWordPressData,
  getWordPressPageBySlug,
} from "../../lib/wordpress";

export default function WordPressPageRoute({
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
            <HomeHeader theme="light" />
            <main className="home-container" style={{ paddingBlock: "120px" }}>
              <p>Loading page...</p>
            </main>
            <HomeFooter />
          </div>
        }
      >
        <WordPressPageContent params={params} searchParams={searchParams} />
      </Suspense>
    </ViewTransition>
  );
}

async function WordPressPageContent({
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
  const [wpData, page] = await Promise.all([
    getHomeWordPressData(locale),
    getWordPressPageBySlug(slug, locale),
  ]);

  if (!page) {
    notFound();
  }

  const { site, content } = wpData;
  const coverImage = page.featuredImage?.node;

  return (
    <div className="home-page blog-page single-post-page">
      <HomeHeader
        theme="light"
        siteTitle={site.title}
        siteLogoUrl={site.siteLogoUrl}
        navLinks={site.headerLinks}
        initialLanguage={locale === "de" ? "German (Deutsch)" : "English"}
        locale={locale}
        translations={page.translations}
        translationBasePath="/pages"
        headerCopy={content.header}
      />

      <main id="main-content">
        <article className="single-article">
          <header className="single-article-header">
            <div className="home-container single-article-container">
              <Link
                href="/"
                className="single-back-link"
                transitionTypes={["nav-back"]}
              >
                {content.blog.backToHome}
              </Link>
              <h1 className="single-article-title">{page.title}</h1>
              <div className="single-article-meta-row">
                <span className="single-article-category">
                  {content.blog.pageLabel}
                </span>
                <span className="single-article-byline">{site.title}</span>
              </div>
            </div>
          </header>

          {coverImage?.sourceUrl && (
            <div className="home-container single-article-container">
              <figure className="single-article-cover">
                <div className="single-article-image-wrap">
                  <Image
                    src={coverImage.sourceUrl}
                    alt={coverImage.altText || page.title}
                    width={1400}
                    height={800}
                    priority
                    unoptimized
                  />
                </div>
              </figure>
            </div>
          )}

          <div className="home-container single-body-container">
            <div
              className="single-article-body"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          </div>
        </article>
      </main>

      <HomeFooter site={site} content={content} locale={locale} />
    </div>
  );
}
