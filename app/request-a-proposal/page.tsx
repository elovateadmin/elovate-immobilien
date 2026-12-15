import { Suspense, ViewTransition } from "react";
import { ContactForm, HomeHeader, HomeMotion } from "../home-interactions";
import { HomeFooter } from "../home-footer";
import { LoadingScreen } from "../loading-screen";
import { getRequestLocale } from "../lib/locale";
import { getHomeWordPressData } from "../lib/wordpress";

export default function ProposalRequestPage({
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
      <Suspense fallback={<LoadingScreen />}>
        <ProposalRequestPageContent searchParams={searchParams} />
      </Suspense>
    </ViewTransition>
  );
}

async function ProposalRequestPageContent({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const locale = await getRequestLocale(searchParams);
  const { site, content } = await getHomeWordPressData(locale);
  const heading =
    locale === "de"
      ? { first: "Ihre", second: "Angebotsanfrage" }
      : { first: "Request a", second: "proposal" };

  return (
    <div className="home-page blog-page contact-page">
      <HomeMotion />
      <HomeHeader
        theme="light"
        active="Request a proposal"
        siteTitle={site.title}
        siteLogoUrl={site.siteLogoUrl}
        navLinks={site.headerLinks}
        initialLanguage={locale === "de" ? "German (Deutsch)" : "English"}
        locale={locale}
        headerCopy={content.header}
      />
      <main id="main-content">
        <section className="blog-hero-section contact-hero-section">
          <div className="home-container">
            <span className="blog-eyebrow">
              {locale === "de" ? "ANGEBOTSANFRAGE" : "REQUEST A PROPOSAL"}
            </span>
            <div className="blog-hero-split">
              <h1 className="blog-hero-title">
                <span>{heading.first}</span>
                <em>{heading.second}</em>
              </h1>
              <p className="blog-hero-copy">{content.contact.formIntro}</p>
            </div>
            <div className="contact-form-shell">
              <ContactForm copy={content.contact.form} />
            </div>
          </div>
        </section>
      </main>
      <HomeFooter site={site} content={content} locale={locale} />
    </div>
  );
}
