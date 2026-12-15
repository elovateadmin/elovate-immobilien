import Image from "next/image";
import Link from "next/link";
import { Suspense, ViewTransition } from "react";
import { HomeFooter } from "../home-footer";
import { HomeHeader, HomeMotion } from "../home-interactions";
import { getDefaultHomeContent } from "../lib/i18n";
import { getRequestLocale } from "../lib/locale";
import {
  getDefaultSiteData,
  getHomeWordPressData,
  type HomeWordPressData,
} from "../lib/wordpress";

function AboutPartnerMark({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="about-partner-logo" aria-hidden="true">
        <Image
          src="/images/partner-wordmark-one.svg"
          alt=""
          width={148}
          height={34}
        />
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="about-partner-logo about-partner-logo-combo" aria-hidden="true">
        <Image
          src="/images/partner-logomark-main.svg"
          alt=""
          width={32}
          height={28}
        />
        <Image
          src="/images/partner-logotype-main.svg"
          alt=""
          width={120}
          height={18}
        />
      </div>
    );
  }
  return (
    <div className="about-partner-logo about-partner-logo-combo" aria-hidden="true">
      <Image
        src="/images/partner-logogram-two.svg"
        alt=""
        width={40}
        height={28}
      />
      <Image
        src="/images/partner-logotype-two.svg"
        alt=""
        width={96}
        height={18}
      />
    </div>
  );
}

function AboutView({
  data,
  withMotion,
}: {
  data: HomeWordPressData;
  withMotion: boolean;
}) {
  const { site, content } = data;
  const locale = site.language;
  const about = content.about;

  return (
    <div className="home-page blog-page about-page">
      {withMotion && <HomeMotion />}
      <HomeHeader
        theme="light"
        active="About us"
        siteTitle={site.title}
        siteLogoUrl={site.siteLogoUrl}
        navLinks={site.headerLinks}
        initialLanguage={locale === "de" ? "German (Deutsch)" : "English"}
        locale={locale}
        headerCopy={content.header}
      />

      <main id="main-content">
        {/* Hero Header + Architectural Cover */}
        <section className="blog-hero-section about-hero-section">
          <div className="home-container">
            <span className="blog-eyebrow">{about.eyebrow}</span>
            <div className="blog-hero-split">
              <h1 className="blog-hero-title">
                <span>{about.heroTitleTop}</span>
                <em>{about.heroTitleEmphasis}</em>
              </h1>
              <p className="blog-hero-copy">{about.heroCopy}</p>
            </div>

            <figure className="about-hero-media">
              <div className="about-hero-image-wrap">
                <Image
                  src="/images/property-lisbon.png"
                  alt={about.heroImageAlt}
                  width={1440}
                  height={620}
                  priority
                  sizes="(max-width: 760px) 100vw, 1184px"
                />
              </div>
              <figcaption className="about-hero-caption">
                {about.heroImageCaption}
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Our History */}
        <section className="home-section about-history-section">
          <div className="home-container">
            <div className="home-section-heading">
              <h2>
                <span>{about.historyHeadingTop}</span>
                <em>{about.historyHeadingEmphasis}</em>
              </h2>
            </div>

            <div className="about-history-grid">
              <div className="about-history-stat">
                <strong>{about.historyYears}</strong>
                <span>{about.historyYearsLabel}</span>
              </div>
              <div className="about-history-copy">
                <h3>{about.historySubheading}</h3>
                <p>{about.historyParagraph1}</p>
                <p>{about.historyParagraph2}</p>
              </div>
            </div>

            <p className="about-history-quote">{about.historyQuote}</p>
          </div>
        </section>

        {/* What Guides Us */}
        <section className="home-section about-guides-section">
          <div className="home-container">
            <div className="home-section-heading">
              <h2>
                <span>{about.guidesHeading}</span>
              </h2>
            </div>

            <div className="about-pillars-grid">
              {about.guides.map((pillar, index) => (
                <article className="about-pillar" key={`${index}-${pillar.title}`}>
                  <span className="about-pillar-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Leadership */}
        <section className="home-section about-people-section">
          <div className="home-container">
            <div className="home-section-heading">
              <h2>
                <span>{about.teamHeading}</span>
              </h2>
            </div>
            <div className="about-team-grid">
              {about.teamMembers.map((member) => (
                <article className="about-team-member" key={member.name}>
                  <div className="about-team-member-photo">
                    <Image
                      src={member.image}
                      alt={member.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 960px) 50vw, 33vw"
                      unoptimized={!member.image.startsWith("/")}
                    />
                  </div>
                  <div className="about-team-member-info">
                    <div>
                      <h3>{member.name}</h3>
                      <p>{member.role}</p>
                    </div>
                    {member.linkedinUrl && (
                      <a
                        aria-label={`${member.name} on LinkedIn`}
                        className="about-team-linkedin"
                        href={member.linkedinUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <span className="linkedin-mark" aria-hidden="true">
                          in
                        </span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Credentials & Memberships */}
        <section className="home-section about-credentials-section">
          <div className="home-container">
            <div className="home-section-heading">
              <h2>
                <span>{about.credentialsHeadingTop}</span>
                <em>{about.credentialsHeadingEmphasis}</em>
              </h2>
              <p>{about.credentialsIntro}</p>
            </div>

            <div className="about-credentials-grid">
              {about.credentials.map((item, index) => (
                <article
                  className="about-credential-card"
                  key={`${index}-${item.title}`}
                >
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <span>{item.footnote}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Partnership / Our Partners */}
        <section className="home-section about-partners-section">
          <div className="home-container">
            <div className="home-section-heading">
              <h2>
                <span>{about.partnersHeadingTop}</span>
                <em>{about.partnersHeadingEmphasis}</em>
              </h2>
              <p>{about.partnersIntro}</p>
            </div>

            <div className="about-partners-grid">
              {about.partnerCards.map((card, index) => (
                <article
                  className="about-partner-card"
                  key={`${index}-${card.title}`}
                >
                  <AboutPartnerMark index={index} />
                  <h3>{card.title}</h3>
                  <p>{card.subtitle}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Let's Look Ahead, Together CTA Band */}
        <section className="about-cta-section">
          <div className="home-container">
            <div className="about-cta-band">
              <div className="about-cta-copy">
                <h2>
                  <span>{about.ctaTitleTop}</span>
                  <em>{about.ctaTitleEmphasis}</em>
                </h2>
                <p>{about.ctaCopy}</p>
              </div>
              <Link
                href="/contact"
                className="home-button home-button-primary about-cta-button"
              >
                {about.ctaButton}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <HomeFooter site={site} content={content} locale={locale} />
    </div>
  );
}

async function AboutLocalized({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const locale = await getRequestLocale(searchParams);
  const wpData = await getHomeWordPressData(locale);
  return <AboutView data={wpData} withMotion />;
}

export default function AboutPage({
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
      <Suspense fallback={<AboutView data={fallbackData} withMotion={false} />}>
        <AboutLocalized searchParams={searchParams} />
      </Suspense>
    </ViewTransition>
  );
}
