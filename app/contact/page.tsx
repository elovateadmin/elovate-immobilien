import { Suspense, ViewTransition } from "react";
import {
  HomeHeader,
  HomeMotion,
  QuickContactForm,
} from "../home-interactions";
import { HomeFooter } from "../home-footer";
import { LoadingScreen } from "../loading-screen";
import { getRequestLocale } from "../lib/locale";
import { getHomeWordPressData } from "../lib/wordpress";

export default function ContactPage({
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
        <ContactPageContent searchParams={searchParams} />
      </Suspense>
    </ViewTransition>
  );
}

async function ContactPageContent({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const locale = await getRequestLocale(searchParams);
  const { site, content } = await getHomeWordPressData(locale);
  const contact = content.contact;

  return (
    <div className="home-page blog-page contact-page">
      <HomeMotion />
      <HomeHeader
        theme="light"
        active="Contact"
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
              {locale === "de" ? "KONTAKT" : "CONTACT"}
            </span>
            <div className="blog-hero-split">
              <h1 className="blog-hero-title">
                <span>{contact.headingTop}</span>
                <em>{contact.headingEmphasis}</em>
              </h1>
              <p className="blog-hero-copy">{contact.formIntro}</p>
            </div>
            <div className="contact-form-shell">
              <QuickContactForm copy={contact.quickForm} />
            </div>
          </div>
        </section>
      </main>
      <HomeFooter site={site} content={content} locale={locale} />
    </div>
  );
}
