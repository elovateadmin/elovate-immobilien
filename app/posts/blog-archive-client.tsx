"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatPostDate, getPostExcerpt, type Post } from "../lib/posts";

export function BlogArchiveClient({
  posts,
  categories,
}: {
  posts: Post[];
  categories: string[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All articles");
  const [currentPage, setCurrentPage] = useState(1);

  // Nothing to show at all — hide the whole section
  if (posts.length === 0) {
    return null;
  }

  const allCategories = ["All articles", ...categories];

  const filteredPosts =
    selectedCategory === "All articles"
      ? posts
      : posts.filter(
          (p) =>
            p.category?.toLowerCase() === selectedCategory.toLowerCase(),
        );

  const countString = String(filteredPosts.length).padStart(2, "0");

  return (
    <section className="blog-latest-section" aria-labelledby="latest-heading">
      <div className="home-container">
        <div className="blog-latest-header">
          <h2 id="latest-heading">Latest perspectives</h2>
          <span className="blog-article-count">{countString} ARTICLES</span>
        </div>

        {/* Category filters — only rendered if there's more than one category */}
        <div className="blog-category-filters" role="group" aria-label="Filter by category">
          {allCategories.map((cat) => (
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

        {filteredPosts.length > 0 ? (
          <div className="blog-card-grid">
            {filteredPosts.map((post) => {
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
                        {formatPostDate(post.date)} · {post.readTime ?? "5 min read"}
                      </span>
                      <Link
                        href={`/posts/${post.slug}`}
                        className="blog-card-link"
                        transitionTypes={["nav-forward"]}
                      >
                        Read article <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="blog-empty-state">
            No articles found in this category.
          </p>
        )}

        <nav className="blog-pagination" aria-label="Pagination">
          <button
            type="button"
            className={currentPage === 1 ? "is-active" : ""}
            onClick={() => setCurrentPage(1)}
            aria-current={currentPage === 1 ? "page" : undefined}
          >
            1
          </button>
          <button
            type="button"
            className={currentPage === 2 ? "is-active" : ""}
            onClick={() => setCurrentPage(2)}
            aria-current={currentPage === 2 ? "page" : undefined}
          >
            2
          </button>
          <button
            type="button"
            className={currentPage === 3 ? "is-active" : ""}
            onClick={() => setCurrentPage(3)}
            aria-current={currentPage === 3 ? "page" : undefined}
          >
            3
          </button>
          <button
            type="button"
            className="blog-pagination-next"
            onClick={() => setCurrentPage((p) => Math.min(3, p + 1))}
          >
            Next <span aria-hidden="true">→</span>
          </button>
        </nav>
      </div>
    </section>
  );
}
