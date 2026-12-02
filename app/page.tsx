import Image from "next/image";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowRight,
  BedDouble,
  ChevronDown,
  Droplets,
  Layers3,
  Maximize,
} from "lucide-react";
import {
  ContactForm,
  HomeHeader,
  HomeMotion,
  PartnerCarousel,
  ServiceSelector,
} from "./home-interactions";
import { HomeFooter } from "./home-footer";
import { getDefaultHomeContent } from "./lib/i18n";
import { getRequestLocale } from "./lib/locale";
import { formatPostDate, getPostExcerpt } from "./lib/posts";
import {
  getDefaultSiteData,
  getHomeWordPressData,
  type HomeWordPressData,
} from "./lib/wordpress";

function HomeView({
  data,
  withMotion,
}: {
  data: HomeWordPressData;
  withMotion: boolean;
}) {
  const { site, content, latestPosts } = data;
  const locale = site.language;

  return (
    <main className="home-page">
      {withMotion && <HomeMotion />}
      <section className="home-hero" id="top">
        <div className="home-hero-image" aria-hidden="true">
          <Image src="/images/hero.png" alt="" fill priority sizes="100vw" />
        </div>
        <HomeHeader
          siteTitle={site.title}
          siteLogoUrl={site.siteLogoUrl}
          navLinks={site.headerLinks}
          initialLanguage={locale === "de" ? "German (Deutsch)" : "English"}
          locale={locale}
          headerCopy={content.header}
        />
        <div className="home-container home-hero-copy">
          <div className="home-hero-heading">
            <h1>
              {content.hero.titlePrefix} <em>{content.hero.titleEmphasis}</em>
            </h1>
            <p>{content.hero.description}</p>
          </div>
          <div className="home-button-row">
            <a className="home-button home-button-light" href="#contact">
              {content.hero.primaryCta}
            </a>
            <a
              className="home-button home-button-outline-light"
              href="#services"
            >
              {content.hero.secondaryCta}
            </a>
          </div>
        </div>
        <a
          className="home-scroll-cue"
          href="#numbers"
          aria-label={content.hero.scrollLabel}
        >
          <ArrowDown size={20} />
        </a>
      </section>

      <section className="home-section home-numbers" id="numbers">
        <div className="home-container">
          <div className="home-section-heading home-heading-split">
            <h2>
              <span>{content.numbers.headingTop}</span>
              <em>{content.numbers.headingEmphasis}</em>
            </h2>
            <div className="home-intro-copy">
              <p>{content.numbers.introParagraph1}</p>
              <p>{content.numbers.introParagraph2}</p>
            </div>
          </div>
          <div className="home-metric-grid">
            {content.numbers.metrics.map((metric) => (
              <article className="home-metric" key={metric.label}>
                <p>{metric.label}</p>
                <strong>{metric.value}</strong>
                <div className="home-bars" aria-hidden="true">
                  {metric.bars.map((bar, index) => (
                    <i
                      className={index > 5 ? "is-accent" : ""}
                      style={{ height: `${bar}px` }}
                      key={`${metric.label}-${index}`}
                    />
                  ))}
                </div>
              </article>
            ))}
          </div>
          <p className="home-source">{content.numbers.source}</p>
        </div>
      </section>

      <section className="home-section home-services" id="services">
        <div className="home-container">
          <div className="home-section-heading home-heading-split">
            <h2>
              <span>{content.services.headingTop}</span>
              <em>{content.services.headingEmphasis}</em>
            </h2>
            <p className="home-intro-copy">{content.services.intro}</p>
          </div>
          <div className="home-service-feature">
            <ServiceSelector
              options={content.services.options}
              ctaLabel={content.services.ctaLabel}
              ariaLabel={content.services.selectorAriaLabel}
            />
            <div className="home-service-photo">
              <Image
                src="/images/building.jpg"
                alt={content.services.imageAlt}
                width={808}
                height={608}
                unoptimized
                style={{
                  bottom: "auto",
                  height: "136.94%",
                  left: "-56.52%",
                  maxWidth: "none",
                  objectFit: "fill",
                  right: "auto",
                  top: "-34.01%",
                  width: "159.68%",
                }}
                sizes="(max-width: 760px) 100vw, 65vw"
              />
            </div>
          </div>
          <div className="home-process" id="how-it-works">
            <h3>{content.services.howItWorksTitle}</h3>
            <div className="home-process-grid">
              {content.services.steps.map((step, index) => (
                <article className="home-process-card" key={`${index}-${step.title}`}>
                  <p>
                    {content.services.stepLabel} {index + 1}
                  </p>
                  <h4>{step.title}</h4>
                  <div>{step.text}</div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="home-section home-properties" id="properties">
        <div className="home-container">
          <div className="home-section-heading home-heading-split">
            <h2>
              <span>{content.properties.headingTop}</span>
              <em>{content.properties.headingEmphasis}</em>
            </h2>
            <div className="home-intro-copy">
              <p>{content.properties.intro}</p>
              <a className="home-text-link" href="#contact">
                {content.properties.viewAllLabel} <ArrowRight size={16} />
              </a>
            </div>
          </div>
          <div className="home-property-list">
            {content.properties.items.map((property) => (
              <article className="home-property" key={property.name}>
                <div
                  className={`home-property-image${property.imageCrop ? ` home-property-image-${property.imageCrop}` : ""}`}
                >
                  <Image
                    src={property.image}
                    alt={`${property.name}, ${property.location}`}
                    width={837}
                    height={445}
                    unoptimized={property.imageCrop !== "lisbon"}
                    style={
                      property.imageCrop === "azura"
                        ? {
                          bottom: "auto",
                          height: "257.23%",
                          left: "-15.32%",
                          objectFit: "fill",
                          right: "auto",
                          top: "-36.42%",
                          width: "337.5%",
                        }
                        : property.imageCrop === "serenity"
                          ? {
                            bottom: "auto",
                            height: "255.75%",
                            left: "-15.32%",
                            objectFit: "fill",
                            right: "auto",
                            top: "-150%",
                            width: "337.5%",
                          }
                          : undefined
                    }
                    sizes="(max-width: 760px) 100vw, 320px"
                  />
                </div>
                <div className="home-property-info">
                  <div>
                    <div className="home-property-title">
                      <h3>{property.name}</h3>
                      {property.illustrative && (
                        <span>{content.properties.illustrativeBadge}</span>
                      )}
                    </div>
                    <p className="home-property-location">
                      {property.location}
                    </p>
                  </div>
                  <ul className="home-specs">
                    <li>
                      <Maximize size={13} />
                      {property.specs[0]}
                    </li>
                    <li>
                      <Layers3 size={13} />
                      {property.specs[1]}
                    </li>
                    <li>
                      <BedDouble size={13} />
                      {property.specs[2]}
                    </li>
                    <li>
                      <Droplets size={13} />
                      {property.specs[3]}
                    </li>
                  </ul>
                  <p className="home-property-description">
                    {property.description}
                  </p>
                  <div className="home-property-actions">
                    <a className="home-button home-button-primary" href="#contact">
                      {content.properties.bookNowLabel}
                    </a>
                    <a className="home-button home-button-outline" href="#contact">
                      {content.properties.brochureLabel}{" "}
                      <ArrowDownToLine size={14} />
                    </a>
                  </div>
                </div>
                <aside className="home-investment">
                  {property.illustrative ? (
                    <p className="home-illustrative-note">
                      {content.properties.illustrativeNoteLine1}
                      <br />
                      {content.properties.illustrativeNoteLine2}
                    </p>
                  ) : (
                    property.figures?.map(([label, value]) => (
                      <div key={label}>
                        <span>{label}</span>
                        <strong className={label === "IRR" ? "is-blue" : ""}>
                          {value}
                        </strong>
                      </div>
                    ))
                  )}
                </aside>
              </article>
            ))}
          </div>
          <div className="home-properties-bottom">
            <span>{content.properties.bottomNote}</span>
            <a className="home-button home-button-outline" href="#contact">
              {content.properties.viewAllLabel} <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      <section className="home-section home-partners" id="partners">
        <div className="home-container">
          <div className="home-section-heading">
            <h2>
              <span>{content.partners.headingTop}</span>
              <em>{content.partners.headingEmphasis}</em>
            </h2>
            <p>{content.partners.description}</p>
          </div>
          <PartnerCarousel ariaLabel={content.partners.carouselAriaLabel} />
        </div>
      </section>

      <section className="home-section home-stories" id="stories">
        <div className="home-container">
          <div className="home-section-heading">
            <h2>
              <span>{content.testimonials.headingTop}</span>
              <em>{content.testimonials.headingEmphasis}</em>
            </h2>
            <p>{content.testimonials.disclaimer}</p>
          </div>
          <div className="home-testimonial-grid">
            {content.testimonials.items.map((item) => (
              <article className="home-testimonial" key={item.name}>
                <div className="home-author">
                  <Image src={item.image} alt="" width={56} height={56} unoptimized />
                  <div>
                    <h3>{item.name}</h3>
                    <p>{item.role}</p>
                  </div>
                </div>
                <blockquote>“{item.quote}”</blockquote>
              </article>
            ))}
          </div>
          <article className="home-case-study">
            <div>
              <h3>{content.testimonials.caseStudy.title}</h3>
              <p>{content.testimonials.caseStudy.description}</p>
            </div>
            <div className="home-before-after">
              <figure>
                <div className="home-case-image home-case-image-before">
                  <Image
                    src="/images/case-study.png"
                    alt={content.testimonials.caseStudy.beforeAlt}
                    width={1584}
                    height={672}
                    unoptimized
                    style={{
                      bottom: "auto",
                      height: "262.42%",
                      left: "-1.56%",
                      objectFit: "fill",
                      right: "auto",
                      top: "-101.73%",
                      width: "203.17%",
                    }}
                    sizes="(max-width: 760px) 100vw, 50vw"
                  />
                </div>
                <figcaption>
                  {content.testimonials.caseStudy.beforeCaption}
                </figcaption>
              </figure>
              <figure>
                <div className="home-case-image home-case-image-after">
                  <Image
                    src="/images/case-study.png"
                    alt={content.testimonials.caseStudy.afterAlt}
                    width={1584}
                    height={672}
                    unoptimized
                    style={{
                      bottom: "auto",
                      height: "259.4%",
                      left: "-100.44%",
                      objectFit: "fill",
                      right: "auto",
                      top: "-114.24%",
                      width: "200.84%",
                    }}
                    sizes="(max-width: 760px) 100vw, 50vw"
                  />
                </div>
                <figcaption>
                  {content.testimonials.caseStudy.afterCaption}
                </figcaption>
              </figure>
            </div>
          </article>
        </div>
      </section>

      <section className="home-section home-sustainability" id="sustainability">
        <div className="home-container">
          <div className="home-section-heading home-heading-split">
            <h2>
              <span>{content.sustainability.headingTop}</span>
              <em>{content.sustainability.headingEmphasis}</em>
            </h2>
            <p className="home-intro-copy">{content.sustainability.intro}</p>
          </div>
          <div className="home-sustainability-grid">
            <figure>
              <div className="home-sustainability-image">
                <Image
                  src="/images/sustainability.png"
                  alt={content.sustainability.imageAlt}
                  fill
                  sizes="(max-width: 760px) 100vw, 46vw"
                />
              </div>
              <figcaption>{content.sustainability.imageCaption}</figcaption>
            </figure>
            <div className="home-priorities">
              <p className="home-green-label">{content.sustainability.label}</p>
              {content.sustainability.priorities.map((item, index) => (
                <article key={`${index}-${item.title}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </article>
              ))}
              <i />
              <p>{content.sustainability.closingNote}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="home-section home-faq" id="faq">
        <div className="home-container">
          <div className="home-section-heading">
            <h2>
              <span>{content.faq.heading}</span>
            </h2>
            <p>{content.faq.intro}</p>
          </div>
          <div className="home-faq-list">
            {content.faq.items.map((item, index) => (
              <details key={`${index}-${item.question}`} open={index === 0}>
                <summary>
                  {item.question}
                  <ChevronDown size={19} />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section home-contact" id="contact">
        <div className="home-container">
          <div className="home-section-heading">
            <h2>
              <span>{content.contact.headingTop}</span>
              <em>{content.contact.headingEmphasis}</em>
            </h2>
            <p>{content.contact.disclaimer}</p>
          </div>
          <div className="home-contact-grid">
            <ContactForm copy={content.contact.form} />
            <aside className="home-contact-details">
              <h3>{content.contact.detailsTitle}</h3>
              <dl>
                <div>
                  <dt>{content.contact.phoneLabel}</dt>
                  <dd>{content.contact.phoneValue}</dd>
                </div>
                <div>
                  <dt>{content.contact.emailLabel}</dt>
                  <dd>
                    <a href={`mailto:${content.contact.emailValue}`}>
                      {content.contact.emailValue}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>{content.contact.addressLabel}</dt>
                  <dd>
                    {content.contact.addressLine1}
                    <span>{content.contact.addressLine2}</span>
                  </dd>
                </div>
                <div>
                  <dt>{content.contact.hoursLabel}</dt>
                  <dd>{content.contact.hoursValue}</dd>
                </div>
              </dl>
              <div className="home-map">
                <Image
                  src="/images/area-map.png"
                  alt={content.contact.mapAlt}
                  fill
                  sizes="(max-width: 760px) 100vw, 50vw"
                />
              </div>
              <div className="home-emergency">
                <h4>{content.contact.emergencyTitle}</h4>
                <p>{content.contact.emergencyDescription}</p>
                <strong>
                  {content.contact.emergencyNumberPrefix}{" "}
                  {content.contact.emergencyNumberValue}
                </strong>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {latestPosts.length > 0 && (
        <section className="home-section home-journal" id="journal">
          <div className="home-container">
            <div className="home-section-heading home-heading-split">
              <h2>
                <span>{content.journal.headingTop}</span>
                <em>{content.journal.headingEmphasis}</em>
              </h2>
              <div className="home-intro-copy">
                <p>{content.journal.intro}</p>
                <Link
                  className="home-text-link"
                  href="/posts"
                  transitionTypes={["nav-forward"]}
                >
                  {content.journal.viewAllLabel} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
            <div className="blog-card-grid home-journal-grid">
              {latestPosts.map((post) => {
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
                          {post.readTime ?? content.journal.minReadLabel}
                        </span>
                        <Link
                          href={`/posts/${post.slug}`}
                          className="blog-card-link"
                          transitionTypes={["nav-forward"]}
                        >
                          {content.journal.readArticleLabel}{" "}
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

      <HomeFooter site={site} content={content} locale={locale} />
    </main>
  );
}

async function HomeLocalized({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const locale = await getRequestLocale(searchParams);
  const wpData = await getHomeWordPressData(locale);
  return <HomeView data={wpData} withMotion />;
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const fallbackData: HomeWordPressData = {
    site: getDefaultSiteData("en"),
    content: getDefaultHomeContent("en"),
    latestPosts: [],
    pages: [],
  };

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
      <Suspense fallback={<HomeView data={fallbackData} withMotion={false} />}>
        <HomeLocalized searchParams={searchParams} />
      </Suspense>
    </ViewTransition>
  );
}
