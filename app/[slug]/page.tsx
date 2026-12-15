import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { HomeFooter } from "../home-footer";
import { HomeHeader } from "../home-interactions";
import { LoadingScreen } from "../loading-screen";
import { getRequestLocale } from "../lib/locale";
import type { Locale } from "../lib/i18n";
import { getHomeWordPressData } from "../lib/wordpress";

type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

type LegalDocument = {
  title: string;
  sections: LegalSection[];
};

const LEGAL_DOCUMENTS: Record<Locale, Record<string, LegalDocument>> = {
  de: {
    impressum: {
      title: "Impressum",
      sections: [
        {
          heading: "Anbieter",
          paragraphs: [
            "Elovate Immobilien GmbH",
            "Kurfürstendamm 96, 10709 Berlin, Deutschland",
            "E-Mail: info@elovate-immobilien.de · Telefon: +49 30-23593605",
          ],
        },
        {
          heading: "Vertretungsberechtigte Geschäftsführung",
          paragraphs: ["Katharina Prahm"],
        },
        {
          heading: "Register und Erlaubnis",
          paragraphs: [
            "Handelsregister: HRB 278431, Amtsgericht Berlin-Charlottenburg.",
            "Die Erlaubnis nach § 34c Abs. 1 Nr. 3b und Nr. 4 der Gewerbeordnung (GewO) liegt vor.",
          ],
        },
        {
          heading: "Steuerliche Angaben",
          paragraphs: [
            "Steuernummer: 29/276/30868",
            "Umsatzsteuer-ID: DE456635595",
          ],
        },
        {
          heading: "Verantwortlich für den Inhalt",
          paragraphs: ["Katharina Prahm, Kurfürstendamm 96, 10709 Berlin."],
        },
        {
          heading: "Haftung für externe Links",
          paragraphs: [
            "Trotz sorgfältiger inhaltlicher Kontrolle übernehmen wir keine Haftung für die Inhalte externer Links. Für den Inhalt der verlinkten Seiten sind ausschließlich deren Betreiber verantwortlich.",
          ],
        },
        {
          heading: "Urheberrecht",
          paragraphs: [
            "Sämtliche Inhalte, Texte, Bilder, Grafiken und Videos auf dieser Website sind urheberrechtlich geschützt. Eine Vervielfältigung oder Weiterverbreitung ohne ausdrückliche schriftliche Genehmigung der Elovate Immobilien GmbH ist untersagt.",
          ],
        },
      ],
    },
    "terms-conditions": {
      title: "Allgemeine Geschäftsbedingungen",
      sections: [
        {
          heading: "Geltungsbereich",
          paragraphs: [
            "Diese Allgemeinen Geschäftsbedingungen gelten für die Nutzung der Website der Elovate Immobilien GmbH und die über die Website bereitgestellten Informationen, unabhängig davon, ob der Zugriff über Desktop- oder Mobilgeräte erfolgt.",
          ],
        },
        {
          heading: "Anbieter",
          paragraphs: [
            "Elovate Immobilien GmbH, Kurfürstendamm 96, 10709 Berlin, Deutschland.",
            "E-Mail: info@elovate-immobilien.de · Telefon: +49 30-23593605",
            "Handelsregister: HRB 278431, Amtsgericht Berlin-Charlottenburg.",
            "Die Erlaubnis nach § 34c Abs. 1 Nr. 3b und Nr. 4 GewO liegt vor. Steuernummer: 29/276/30868. Umsatzsteuer-ID: DE456635595.",
          ],
        },
        {
          heading: "Leistungen der Website",
          paragraphs: [
            "Die Website dient ausschließlich der Information über die Leistungen der Elovate Immobilien GmbH, insbesondere Hausverwaltung und Asset-Management. Über die Website werden keine Produkte oder Dienstleistungen direkt verkauft.",
          ],
        },
        {
          heading: "Nutzung der Website",
          paragraphs: [
            "Die Inhalte der Website sind urheberrechtlich geschützt. Eine Nutzung, Vervielfältigung oder Verbreitung ohne ausdrückliche schriftliche Genehmigung der Elovate Immobilien GmbH ist nicht gestattet.",
            "Die Nutzung der Website erfolgt auf eigenes Risiko. Soweit gesetzlich zulässig, übernehmen wir keine Haftung für Schäden, die durch die Nutzung der Website entstehen.",
          ],
        },
        {
          heading: "Haftungsausschluss",
          paragraphs: [
            "Wir bemühen uns, die Informationen auf der Website aktuell und korrekt zu halten. Dennoch übernehmen wir keine Gewähr für deren Vollständigkeit, Richtigkeit oder Aktualität.",
            "Für direkte oder indirekte Schäden durch die Nutzung der Inhalte haften wir nicht, außer bei Vorsatz oder grober Fahrlässigkeit und soweit gesetzlich zulässig.",
          ],
        },
        {
          heading: "Externe Websites",
          paragraphs: [
            "Unsere Website kann Links zu externen Websites Dritter enthalten. Wir haben keinen Einfluss auf deren Inhalte und übernehmen dafür keine Haftung.",
          ],
        },
        {
          heading: "Datenschutz",
          paragraphs: [
            "Informationen zur Verarbeitung personenbezogener Daten finden Sie in unserer Datenschutzerklärung.",
          ],
        },
        {
          heading: "Schlussbestimmungen",
          paragraphs: [
            "Es gilt deutsches Recht unter Ausschluss des UN-Kaufrechts. Gerichtsstand ist, soweit gesetzlich zulässig, Berlin. Sollte eine Bestimmung dieser AGB unwirksam sein, bleibt die Wirksamkeit der übrigen Bestimmungen unberührt.",
          ],
        },
      ],
    },
    "privacy-policy": {
      title: "Datenschutzerklärung",
      sections: [
        {
          heading: "Verantwortlicher",
          paragraphs: [
            "Verantwortlich für die Datenverarbeitung auf dieser Website ist die Elovate Immobilien GmbH, Kurfürstendamm 96, 10709 Berlin, Deutschland. E-Mail: info@elovate-immobilien.de.",
          ],
        },
        {
          heading: "Allgemeine Hinweise",
          paragraphs: [
            "Personenbezogene Daten sind alle Daten, mit denen Sie persönlich identifiziert werden können. Diese Datenschutzerklärung erläutert, welche Daten wir erheben und zu welchem Zweck wir sie verwenden.",
          ],
        },
        {
          heading: "Kontaktformular",
          paragraphs: [
            "Wenn Sie uns über ein Kontaktformular eine Anfrage senden, verarbeiten wir die von Ihnen angegebenen Daten, insbesondere Name, E-Mail-Adresse und Nachricht, um Ihre Anfrage zu bearbeiten und Rückfragen zu beantworten. Angebotsanfragen können weitere Angaben zu Ihrer Person und Immobilie enthalten.",
            "Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit die Anfrage der Durchführung vorvertraglicher Maßnahmen dient. Die Angaben werden an info@elovate-immobilien.de übermittelt.",
          ],
        },
        {
          heading: "Cookies",
          paragraphs: [
            "Diese Website speichert Ihre Spracheinstellung im Cookie „elovate_lang_v2“ und Ihre Auswahl im Datenschutzhinweis im Cookie „elovate_cookie_notice“. Beide Cookies sind für die genannten Funktionen erforderlich und werden nach spätestens einem Jahr gelöscht. Sie können Cookies in den Einstellungen Ihres Browsers verwalten.",
          ],
        },
        {
          heading: "Übermittlung und Aufbewahrung",
          paragraphs: [
            "Kontakt- und Angebotsanfragen werden zur Bearbeitung an info@elovate-immobilien.de übermittelt. Die Angaben werden so lange aufbewahrt, wie es für die Bearbeitung der Anfrage und die Erfüllung gesetzlicher Pflichten erforderlich ist.",
          ],
        },
        {
          heading: "Externe Links",
          paragraphs: [
            "Diese Website enthält Links zu externen Diensten wie LinkedIn. Wenn Sie einem solchen Link folgen, gelten die Datenschutzbestimmungen des jeweiligen Anbieters.",
          ],
        },
        {
          heading: "Ihre Rechte",
          bullets: [
            "Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO)",
            "Berichtigung unrichtiger Daten (Art. 16 DSGVO)",
            "Löschung Ihrer Daten (Art. 17 DSGVO)",
            "Einschränkung der Verarbeitung (Art. 18 DSGVO)",
            "Datenübertragbarkeit (Art. 20 DSGVO)",
            "Widerspruch gegen die Verarbeitung (Art. 21 DSGVO)",
            "Widerruf einer erteilten Einwilligung (Art. 7 Abs. 3 DSGVO)",
          ],
        },
        {
          heading: "Beschwerderecht",
          paragraphs: [
            "Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren. Zuständig ist die Berliner Beauftragte für Datenschutz und Informationsfreiheit, Alt-Moabit 59-61, 10555 Berlin.",
          ],
        },
        {
          heading: "Aktualisierung",
          paragraphs: [
            "Wir behalten uns vor, diese Datenschutzerklärung bei Bedarf zu aktualisieren. Es gilt die jeweils aktuelle Fassung.",
          ],
        },
      ],
    },
  },
  en: {
    impressum: {
      title: "Legal Notice",
      sections: [
        {
          heading: "Provider",
          paragraphs: [
            "Elovate Immobilien GmbH",
            "Kurfürstendamm 96, 10709 Berlin, Germany",
            "Email: info@elovate-immobilien.de · Phone: +49 30-23593605",
          ],
        },
        {
          heading: "Managing Director",
          paragraphs: ["Katharina Prahm"],
        },
        {
          heading: "Commercial register and licence",
          paragraphs: [
            "Commercial Register: HRB 278431, Local Court of Charlottenburg, Berlin.",
            "The company holds the licence pursuant to Section 34c(1) nos. 3b and 4 of the German Trade Regulation Act (GewO).",
          ],
        },
        {
          heading: "Tax details",
          paragraphs: [
            "Tax number: 29/276/30868",
            "VAT ID: DE456635595",
          ],
        },
        {
          heading: "Responsible for content",
          paragraphs: ["Katharina Prahm, Kurfürstendamm 96, 10709 Berlin."],
        },
        {
          heading: "External links",
          paragraphs: [
            "Despite careful review, we accept no liability for the content of external links. The operators of linked websites are solely responsible for their content.",
          ],
        },
        {
          heading: "Copyright",
          paragraphs: [
            "All content, text, images, graphics, and videos on this website are protected by copyright. Reproduction or redistribution without the express written permission of Elovate Immobilien GmbH is prohibited.",
          ],
        },
      ],
    },
    "terms-conditions": {
      title: "Terms and Conditions",
      sections: [
        {
          heading: "Scope",
          paragraphs: [
            "These terms and conditions apply to use of the Elovate Immobilien GmbH website and the information provided on it, whether accessed from a desktop or mobile device.",
          ],
        },
        {
          heading: "Provider",
          paragraphs: [
            "Elovate Immobilien GmbH, Kurfürstendamm 96, 10709 Berlin, Germany.",
            "Email: info@elovate-immobilien.de · Phone: +49 30-23593605",
            "Commercial Register: HRB 278431, Local Court of Charlottenburg, Berlin.",
            "The company holds the licence pursuant to Section 34c(1) nos. 3b and 4 GewO. Tax number: 29/276/30868. VAT ID: DE456635595.",
          ],
        },
        {
          heading: "Website services",
          paragraphs: [
            "The website provides information about Elovate Immobilien GmbH services, including property management and asset management. Products and services are not sold directly through the website.",
          ],
        },
        {
          heading: "Use of the website",
          paragraphs: [
            "Website content is protected by copyright. Use, reproduction, or distribution without the express written permission of Elovate Immobilien GmbH is prohibited.",
            "You use the website at your own risk. To the extent permitted by law, we accept no liability for damage resulting from its use.",
          ],
        },
        {
          heading: "Disclaimer",
          paragraphs: [
            "We make reasonable efforts to keep website information current and accurate but do not warrant its completeness, accuracy, or currency.",
            "We are not liable for direct or indirect damage resulting from the use of website content, except in cases of intent or gross negligence and to the extent permitted by law.",
          ],
        },
        {
          heading: "External websites",
          paragraphs: [
            "Our website may link to third-party websites. We have no control over their content and accept no liability for it.",
          ],
        },
        {
          heading: "Privacy",
          paragraphs: [
            "Information about the processing of personal data is available in our Privacy Policy.",
          ],
        },
        {
          heading: "Final provisions",
          paragraphs: [
            "German law applies, excluding the UN Convention on Contracts for the International Sale of Goods. Where legally permitted, the place of jurisdiction is Berlin. If any provision of these terms is invalid, the remaining provisions remain effective.",
          ],
        },
      ],
    },
    "privacy-policy": {
      title: "Privacy Policy",
      sections: [
        {
          heading: "Controller",
          paragraphs: [
            "The controller responsible for processing personal data on this website is Elovate Immobilien GmbH, Kurfürstendamm 96, 10709 Berlin, Germany. Email: info@elovate-immobilien.de.",
          ],
        },
        {
          heading: "General information",
          paragraphs: [
            "Personal data is any information that can identify you. This policy explains what information we collect and why we use it.",
          ],
        },
        {
          heading: "Contact forms",
          paragraphs: [
            "When you contact us through a form, we process the information you provide, particularly your name, email address, and message, to respond to your enquiry and any follow-up questions. Proposal requests may include additional information about you and your property.",
            "The legal basis is Article 6(1)(b) GDPR where the enquiry relates to pre-contractual measures. Form details are sent to info@elovate-immobilien.de.",
          ],
        },
        {
          heading: "Cookies",
          paragraphs: [
            "This website stores your language preference in the “elovate_lang_v2” cookie and your privacy-notice selection in the “elovate_cookie_notice” cookie. These cookies support the stated functions and expire after no more than one year. You can manage cookies in your browser settings.",
          ],
        },
        {
          heading: "Transmission and retention",
          paragraphs: [
            "Contact and proposal enquiries are sent to info@elovate-immobilien.de for handling. The information is retained for as long as needed to process the enquiry and meet legal obligations.",
          ],
        },
        {
          heading: "External links",
          paragraphs: [
            "This website links to external services such as LinkedIn. If you follow an external link, that provider’s privacy policy applies.",
          ],
        },
        {
          heading: "Your rights",
          bullets: [
            "Access to your personal data (Article 15 GDPR)",
            "Rectification of inaccurate data (Article 16 GDPR)",
            "Erasure of your data (Article 17 GDPR)",
            "Restriction of processing (Article 18 GDPR)",
            "Data portability (Article 20 GDPR)",
            "Objection to processing (Article 21 GDPR)",
            "Withdrawal of consent (Article 7(3) GDPR)",
          ],
        },
        {
          heading: "Right to lodge a complaint",
          paragraphs: [
            "You may lodge a complaint with a data-protection supervisory authority. The competent authority is the Berlin Commissioner for Data Protection and Freedom of Information, Alt-Moabit 59-61, 10555 Berlin.",
          ],
        },
        {
          heading: "Updates",
          paragraphs: [
            "We may update this Privacy Policy when necessary. The current version published on this website applies.",
          ],
        },
      ],
    },
  },
};

const SERVICES = {
  de: [
    {
      title: "Klassische Hausverwaltung",
      items: [
        "WEG-Verwaltung für Eigentümergemeinschaften",
        "Mietverwaltung für Wohn- und Gewerbeimmobilien",
        "Nebenkostenabrechnungen und Buchhaltung",
        "Instandhaltungsplanung und -umsetzung",
        "Eigentümerversammlungen, Beschlussumsetzung und Protokollführung",
      ],
    },
    {
      title: "Asset-Management",
      items: [
        "Strategische Objektentwicklung",
        "Rendite- und Risikoanalysen",
        "Budget- und Kostenmanagement",
        "Wertsteigerungsstrategien",
        "ESG- und Nachhaltigkeitskonzepte",
      ],
    },
    {
      title: "Technische Verwaltung & Projektmanagement",
      items: [
        "Bauliche Instandhaltung und Modernisierungen",
        "Sanierungs- und Umbauprojekte",
        "Ausschreibung und Vergabe von Handwerksleistungen mit Fachleuten",
        "Bauüberwachung und Qualitätskontrolle",
      ],
    },
    {
      title: "Vermietung & Vermarktung",
      items: [
        "Mietersuche und Bonitätsprüfung",
        "Vertragsmanagement",
        "Optimierung der Flächenverwertung",
      ],
    },
    {
      title: "Reporting & Digitalisierung",
      items: [
        "Transparente Berichte für Eigentümer und Investoren",
        "Digitale Verwaltungsprozesse für maximale Effizienz",
        "Immobilienportal-Zugänge für Unterlagen und Abrechnungen",
        "Korrespondenz per E-Mail und/oder über das Portal",
      ],
    },
    {
      title: "Netzwerk & Partnerlösungen",
      items: [
        "Partnernetzwerk aus Handwerk, Bauunternehmen, Gutachtern, Energieberatern und Dienstleistern",
        "Schnelle Koordination für Reparaturen und Projekte",
      ],
    },
  ],
  en: [
    {
      title: "Traditional property management",
      items: [
        "Management for condominium owners' associations",
        "Rental management for residential and commercial properties",
        "Service-charge statements and accounting",
        "Maintenance planning and delivery",
        "Owners' meetings, resolutions, and minutes",
      ],
    },
    {
      title: "Asset management",
      items: [
        "Strategic property development",
        "Return and risk analysis",
        "Budget and cost management",
        "Value-enhancement strategies",
        "ESG and sustainability concepts",
      ],
    },
    {
      title: "Technical management and project management",
      items: [
        "Building maintenance and modernisation",
        "Refurbishment and conversion projects",
        "Tendering and contractor selection with specialist partners",
        "Construction supervision and quality control",
      ],
    },
    {
      title: "Letting and marketing",
      items: [
        "Tenant search and credit checks",
        "Contract management",
        "Optimising the use of available space",
      ],
    },
    {
      title: "Reporting and digitalisation",
      items: [
        "Transparent reporting for owners and investors",
        "Digital management processes for greater efficiency",
        "Property portal access to documents and statements",
        "Correspondence by email and/or through the portal",
      ],
    },
    {
      title: "Network and partner solutions",
      items: [
        "A network of tradespeople, construction companies, surveyors, energy consultants, and service providers",
        "Fast coordination for repairs and projects",
      ],
    },
  ],
} satisfies Record<Locale, Array<{ title: string; items: string[] }>>;

export default function ContentPage({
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
      <Suspense fallback={<LoadingScreen />}>
        <ContentPageContent params={params} searchParams={searchParams} />
      </Suspense>
    </ViewTransition>
  );
}

async function ContentPageContent({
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
  if (
    slug !== "unsere-leistungen" &&
    !Object.prototype.hasOwnProperty.call(LEGAL_DOCUMENTS[locale], slug)
  ) {
    notFound();
  }

  const { site, content } = await getHomeWordPressData(locale);
  const isServicesPage = slug === "unsere-leistungen";
  const document = LEGAL_DOCUMENTS[locale][slug];

  return (
    <div className="home-page blog-page info-page">
      <HomeHeader
        theme="light"
        active={isServicesPage ? "Services" : ""}
        siteTitle={site.title}
        siteLogoUrl={site.siteLogoUrl}
        navLinks={site.headerLinks}
        initialLanguage={locale === "de" ? "German (Deutsch)" : "English"}
        locale={locale}
        headerCopy={content.header}
      />
      <main id="main-content">
        {isServicesPage ? (
          <section className="blog-hero-section info-page-hero">
            <div className="home-container">
              <span className="blog-eyebrow">ELOVATE IMMOBILIEN</span>
              <div className="blog-hero-split">
                <h1 className="blog-hero-title">
                  <span>{locale === "de" ? "Unsere" : "Our"}</span>
                  <em>{locale === "de" ? "Leistungen" : "Services"}</em>
                </h1>
                <p className="blog-hero-copy">{content.services.intro}</p>
              </div>
              <div className="service-groups-grid">
                {SERVICES[locale].map((service, serviceIndex) => (
                  <article
                    className="service-group-card"
                    key={service.title}
                  >
                    <div className="service-group-topline">
                      <span className="service-group-number">
                        {String(serviceIndex + 1).padStart(2, "0")}
                      </span>
                      <span className="service-group-count">
                        {String(service.items.length).padStart(2, "0")}{" "}
                        {locale === "de" ? "Leistungen" : "services"}
                      </span>
                    </div>
                    <h2>{service.title}</h2>
                    <ul>
                      {service.items.map((item, itemIndex) => (
                        <li key={item}>
                          <span aria-hidden="true">
                            {String(itemIndex + 1).padStart(2, "0")}
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
              <Link
                className="home-button home-button-primary info-page-cta"
                href="/request-a-proposal"
              >
                {content.services.ctaLabel}
              </Link>
            </div>
          </section>
        ) : (
          <section className="blog-hero-section info-page-hero">
            <div className="home-container">
              <span className="blog-eyebrow">
                {locale === "de"
                  ? "RECHTLICHE INFORMATIONEN"
                  : "LEGAL INFORMATION"}
              </span>
              <h1 className="blog-hero-title info-page-title">
                <span>{document.title}</span>
              </h1>
              <article className="legal-document">
                {document.sections.map((section) => (
                  <section
                    className="legal-document-section"
                    id={section.heading === "Cookies" ? "cookies" : undefined}
                    key={section.heading}
                  >
                    <h2>{section.heading}</h2>
                    {section.paragraphs?.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                    {section.bullets && (
                      <ul>
                        {section.bullets.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
                {slug === "terms-conditions" && (
                  <p className="legal-document-link">
                    <Link href="/privacy-policy">
                      {locale === "de"
                        ? "Datenschutzerklärung"
                        : "Privacy Policy"}
                    </Link>
                  </p>
                )}
              </article>
            </div>
          </section>
        )}
      </main>
      <HomeFooter site={site} content={content} locale={locale} />
    </div>
  );
}
