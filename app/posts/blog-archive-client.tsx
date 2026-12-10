"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  DEFAULT_LOCALE,
  getDefaultHomeContent,
  type HomeContentData,
  type Locale,
} from "../lib/i18n";
import { formatPostDate, getPostExcerpt, type Post } from "../lib/posts";

const ARTICLES_PER_PAGE = 6;

export function BlogArchiveClient({
  posts,
  categories,
  locale = DEFAULT_LOCALE,
  copy,
}: {
  posts: Post[];
  categories: string[];
  locale?: Locale;
  copy?: HomeContentData["blog"];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const resolved = copy ?? getDefaultHomeContent(locale).blog;

  // Nothing to show at all — hide the whole section
  if (posts.length === 0) {
    return null;
  }

  const filteredPosts = !selectedCategory
    ? posts
    : posts.filter(
        (p) => p.category?.toLowerCase() === selectedCategory.toLowerCase(),
      );
  const totalPages = Math.ceil(filteredPosts.length / ARTICLES_PER_PAGE);
  const activePage = Math.min(currentPage, Math.max(totalPages, 1));
  const visiblePosts = filteredPosts.slice(
    (activePage - 1) * ARTICLES_PER_PAGE,
    activePage * ARTICLES_PER_PAGE,
  );

  const countString = String(filteredPosts.length).padStart(2, "0");
  const countLabel =
    filteredPosts.length === 1
      ? resolved.articlesSingularLabel
      : resolved.articlesPluralLabel;

  return (
    <section className="blog-latest-section" aria-labelledby="latest-heading">
      <div className="home-container">
        <div className="blog-latest-header">
          <h2 id="latest-heading">{resolved.latestTitle}</h2>
          <span className="blog-article-count">
            {countString} {countLabel}
          </span>
        </div>

        <div
          className="blog-category-filters"
          role="group"
          aria-label={resolved.allArticlesLabel}
        >
          <button
            type="button"
            className={selectedCategory === null ? "is-active" : ""}
            onClick={() => {
              setSelectedCategory(null);
              setCurrentPage(1);
            }}
          >
            {resolved.allArticlesLabel}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={selectedCategory === cat ? "is-active" : ""}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {visiblePosts.length > 0 ? (
          <div className="blog-card-grid">
            {visiblePosts.map((post) => {
              const image = post.featuredImage?.node;
              return (
                <article className="blog-card" key={post.id}>
                  <Link
                    href={`/posts/${post.slug}`}
                    className="blog-card-media"
                    transitionTypes={["nav-forward"]}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <Image
                      src={image?.sourceUrl ?? "/property-fallback.jpg"}
                      alt={image?.altText || post.title}
                      width={600}
                      height={400}
                      unoptimized
                    />
                  </Link>
                  <div className="blog-card-content">
                    <span className="blog-card-category">
                      {post.category ?? ""}
                    </span>
                    <h3>
                      <Link
                        href={`/posts/${post.slug}`}
                        transitionTypes={["nav-forward"]}
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="blog-card-excerpt">
                      {getPostExcerpt(post.excerpt)}
                    </p>
                    <div className="blog-card-footer">
                      <span className="blog-card-meta">
                        {formatPostDate(post.date, locale)} ·{" "}
                        {post.readTime ?? resolved.minReadSuffix}
                      </span>
                      <Link
                        href={`/posts/${post.slug}`}
                        className="blog-card-link"
                        transitionTypes={["nav-forward"]}
                      >
                        {resolved.readArticleLabel}{" "}
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="blog-empty-state">{resolved.emptyCategory}</p>
        )}

        {totalPages > 1 && (
          <nav className="blog-pagination" aria-label="Pagination">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  className={activePage === pageNum ? "is-active" : ""}
                  onClick={() => setCurrentPage(pageNum)}
                  aria-current={activePage === pageNum ? "page" : undefined}
                >
                  {pageNum}
                </button>
              ),
            )}
            {activePage < totalPages && (
              <button
                type="button"
                className="blog-pagination-next"
                onClick={() => setCurrentPage(activePage + 1)}
              >
                {resolved.nextLabel} <span aria-hidden="true">→</span>
              </button>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
