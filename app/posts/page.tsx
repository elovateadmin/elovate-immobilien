import { gql } from "@apollo/client";
import Image from "next/image";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { BlogNewsletter } from "../blog-newsletter";
import { HomeFooter } from "../home-footer";
import { HomeHeader } from "../home-interactions";
import { client } from "../lib/apollo-client";
import { formatPostDate, getPostExcerpt, type Post, type PostsQuery } from "../lib/posts";
import { getWordPressSiteData } from "../lib/wordpress";
import { BlogArchiveClient } from "./blog-archive-client";

export default function PostsPage() {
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
        <PostsArchive />
      </Suspense>
    </ViewTransition>
  );
}

async function PostsArchive() {
  let posts: Post[] = [];
  const sitePromise = getWordPressSiteData();

  try {
    const { data } = await client.query<PostsQuery>({
      query: gql`
        query allPosts {
          posts {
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
      `,
      fetchPolicy: "no-cache",
    });
    if (data?.posts?.nodes?.length) {
      posts = data.posts.nodes.map((p: Post) => {
        const cats = (p.categories?.nodes ?? []) as Array<{ name: string; slug?: string }>;
        const preferred = cats.find((c) => c.slug !== "uncategorized") ?? cats[0];
        return {
          ...p,
          category: preferred?.name ?? undefined,
        };
      });
    }
  } catch {
    // WordPress not reachable — show empty state
    posts = [];
  }

  const site = await sitePromise;
  const featuredPost = posts[0] ?? null;
  const gridPosts = posts.length > 1 ? posts.slice(1) : [];

  // Unique category names from real WP posts (preserving insertion order)
  const wpCategories = [
    ...new Set(
      posts
        .map((p) => p.category)
        .filter((c): c is string => c !== undefined && c !== null && c.trim().length > 0),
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
        initialLanguage={site.language === "de" ? "German (Deutsch)" : "English"}
      />

      <main id="main-content">
        {/* Blog Hero Heading */}
        <section className="blog-hero-section">
          <div className="home-container">
            <span className="blog-eyebrow">THE ELOVATE JOURNAL</span>
            <div className="blog-hero-split">
              <h1 className="blog-hero-title">
                <span>Perspectives on property,</span>
                <em>for lasting value.</em>
              </h1>
              <p className="blog-hero-copy">
                Ideas, expertise and considered perspectives on property
                management, investment and the places we call home.
              </p>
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
                    FEATURED ARTICLE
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
                      {formatPostDate(featuredPost.date)} ·{" "}
                      {featuredPost.readTime ?? "5 min read"}
                    </span>
                    <Link
                      href={`/posts/${featuredPost.slug}`}
                      className="blog-featured-link"
                      transitionTypes={["nav-forward"]}
                    >
                      Read the story <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          </section>
        )}

        {/* Empty state when WordPress is offline / no posts */}
        {!featuredPost && (
          <section className="blog-featured-section">
            <div className="home-container">
              <div className="blog-empty-hero">
                <p>No articles published yet. Check back soon.</p>
              </div>
            </div>
          </section>
        )}

        {/* Latest Perspectives Grid with Filters and Pagination */}
        <BlogArchiveClient posts={gridPosts} categories={wpCategories} />

        {/* Newsletter Callout */}
        <BlogNewsletter />
      </main>

      <HomeFooter site={site} />
    </div>
  );
}
