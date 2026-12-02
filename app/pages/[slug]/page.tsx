import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { HomeFooter } from "../../home-footer";
import { HomeHeader } from "../../home-interactions";
import {
  getWordPressPageBySlug,
  getWordPressSiteData,
} from "../../lib/wordpress";

export default function WordPressPageRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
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
        <WordPressPageContent params={params} />
      </Suspense>
    </ViewTransition>
  );
}

async function WordPressPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [page, site] = await Promise.all([
    getWordPressPageBySlug(slug),
    getWordPressSiteData(),
  ]);

  if (!page) {
    notFound();
  }

  const coverImage = page.featuredImage?.node;

  return (
    <div className="home-page blog-page single-post-page">
      <HomeHeader
        theme="light"
        siteTitle={site.title}
        siteLogoUrl={site.siteLogoUrl}
        navLinks={site.headerLinks}
        initialLanguage={
          site.language === "de" ? "German (Deutsch)" : "English"
        }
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
                ← Back to Home
              </Link>
              <h1 className="single-article-title">{page.title}</h1>
              <div className="single-article-meta-row">
                <span className="single-article-category">PAGE</span>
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

      <HomeFooter site={site} />
    </div>
  );
}
