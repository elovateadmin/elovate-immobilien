import { gql } from "@apollo/client";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { BlogNewsletter } from "../../blog-newsletter";
import { HomeFooter } from "../../home-footer";
import { HomeHeader } from "../../home-interactions";
import { client } from "../../lib/apollo-client";
import { fallbackPosts, formatPostDate, type Post, type PostQuery, type PostsQuery } from "../../lib/posts";

export default function PostPage({ params }: PageProps<"/posts/[slug]">) {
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
        <PostContent params={params} />
      </Suspense>
    </ViewTransition>
  );
}

async function PostContent({
  params,
}: {
  params: PageProps<"/posts/[slug]">["params"];
}) {
  const { slug } = await params;
  let post: Post | null = null;
  let relatedPosts: Post[] = [];

  try {
    // Fetch current post + all posts in one round-trip
    const [postResult, allResult] = await Promise.all([
      client.query<PostQuery>({
        query: gql`
          query postBySlug($slug: ID!) {
            post(id: $slug, idType: SLUG) {
              id
              slug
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
        `,
        variables: { slug },
        fetchPolicy: "no-cache",
      }),
      client.query<PostsQuery>({
        query: gql`
          query allPostsForRelated {
            posts {
              nodes {
                id
                slug
                title
                date
                excerpt
                categories {
                  nodes {
                    name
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
      }),
    ]);

    if (postResult.data?.post) {
      post = {
        ...postResult.data.post,
        category: (postResult.data.post as Post & { categories?: { nodes?: { name: string }[] } })
          .categories?.nodes?.[0]?.name ?? undefined,
      };
    }

    // Related = other published posts, max 3
    if (allResult.data?.posts?.nodes?.length) {
      relatedPosts = allResult.data.posts.nodes
        .filter((p) => p.slug !== slug)
        .slice(0, 3)
        .map((p) => ({
          ...p,
          category: (p as Post & { categories?: { nodes?: { name: string }[] } })
            .categories?.nodes?.[0]?.name ?? undefined,
        }));
    }
  } catch {
    // WP offline — use fallback for the post itself
    post = fallbackPosts.find((p) => p.slug === slug) ?? null;
    relatedPosts = [];
  }

  if (!post) {
    post = fallbackPosts.find((p) => p.slug === slug) ?? null;
  }

  if (!post) {
    notFound();
  }

  const image = post.featuredImage?.node;
  // Strip HTML tags from excerpt — only show if meaningful text remains
  const rawExcerpt = post.excerpt ?? "";
  const plainExcerpt = rawExcerpt
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

  // Hide subtitle if it's empty or is a generic WP default
  const showSubtitle =
    plainExcerpt.length > 0 &&
    !plainExcerpt.toLowerCase().startsWith("welcome to wordpress");

  return (
    <div className="home-page blog-page single-post-page">
      <HomeHeader theme="light" active="Blog" />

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
                ← Back to Journal
              </Link>
              <h1 className="single-article-title">{post.title}</h1>
              {showSubtitle && (
                <p className="single-article-subtitle">{plainExcerpt}</p>
              )}
              <div className="single-article-meta-row">
                <span className="single-article-category">
                  {post.category?.toUpperCase() ?? "PROPERTY MANAGEMENT"}
                </span>
                <span className="single-article-byline">
                  By {post.author?.node?.name ?? "the Editorial Team"} ·{" "}
                  {formatPostDate(post.date)} · {post.readTime ?? "5 min read"}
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
                A considered management plan brings clarity to maintenance,
                operations, and long-term value.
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
              <h3>Thinking about your property’s next chapter?</h3>
              <p>
                Our team can review your property data and propose an operational
                plan for management, renovation or transition.
              </p>
              <Link href="/#contact" className="single-cta-link">
                Talk to our team <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* Share Article Row */}
            <div className="single-share-row">
              <span className="single-share-label">Share this article</span>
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
                <h2 id="more-heading">More perspectives</h2>
                <Link
                  href="/posts"
                  className="blog-more-link"
                  transitionTypes={["nav-back"]}
                >
                  View all articles <span aria-hidden="true">→</span>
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
                          {relPost.category ?? "Property management"}
                        </span>
                        <h3>
                          <Link
                            href={`/posts/${relPost.slug}`}
                            transitionTypes={["nav-forward"]}
                          >
                            {relPost.title}
                          </Link>
                        </h3>
                        <p className="blog-card-excerpt">{relPost.excerpt}</p>
                        <div className="blog-card-footer">
                          <span className="blog-card-meta">
                            {formatPostDate(relPost.date)} ·{" "}
                            {relPost.readTime ?? "5 min read"}
                          </span>
                          <Link
                            href={`/posts/${relPost.slug}`}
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
            </div>
          </section>
        )}

        {/* Newsletter Section */}
        <BlogNewsletter />
      </main>

      <HomeFooter />
    </div>
  );
}
