import Image from "next/image";
import Link from "next/link";
import {
  DEFAULT_LOCALE,
  getDefaultHomeContent,
  type HomeContentData,
  type Locale,
} from "./lib/i18n";
import {
  DEFAULT_FOOTER_MENU_LINKS,
  DEFAULT_LEGAL_LINKS,
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  DEFAULT_SOCIAL_LINKS,
  type WordPressSiteData,
} from "./lib/wordpress-types";

export function HomeFooter({
  site,
  content,
  locale,
}: {
  site?: WordPressSiteData;
  content?: HomeContentData;
  locale?: Locale;
}) {
  const activeLocale = locale ?? site?.language ?? DEFAULT_LOCALE;
  const resolvedContent = content ?? getDefaultHomeContent(activeLocale);
  const footerCopy = resolvedContent.footer;
  const contact = resolvedContent.contact;

  const siteTitle = site?.title || DEFAULT_SITE_TITLE;
  const siteDescription =
    site?.description ||
    (activeLocale === "de"
      ? "Strategische Immobilienverwaltung für maximale Rendite, langfristige Wertsteigerung und nachhaltige Wertschöpfung bei Wohn- und Gewerbeimmobilien."
      : DEFAULT_SITE_DESCRIPTION);
  const logoSrc = site?.siteLogoUrl || "/images/logo-color.png";

  const linkGroups = [
    {
      title: footerCopy.menuHeading,
      links: site?.footerMenuLinks ?? DEFAULT_FOOTER_MENU_LINKS,
    },
    {
      title: footerCopy.socialHeading,
      links: site?.socialLinks ?? DEFAULT_SOCIAL_LINKS,
    },
  ];
  const legalLinks = site?.legalLinks ?? DEFAULT_LEGAL_LINKS;

  return (
    <footer className="home-footer">
      <div className="home-container">
        <div className="home-footer-top">
          <div className="home-footer-brand">
            <Link href="/" aria-label={`${siteTitle}, home`}>
              <Image
                src={logoSrc}
                alt={siteTitle}
                width={123}
                height={32}
                unoptimized={Boolean(site?.siteLogoUrl)}
              />
            </Link>
            <p>{siteDescription}</p>
          </div>
          <div className="home-footer-links">
            {linkGroups.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                {group.links.map(({ label, href, target }) => {
                  const isExternal =
                    href.startsWith("http://") || href.startsWith("https://");
                  return isExternal ? (
                    <a
                      href={href}
                      key={label}
                      target={target || "_blank"}
                      rel="noreferrer"
                    >
                      {label}
                    </a>
                  ) : (
                    <Link href={href} key={label}>
                      {label}
                    </Link>
                  );
                })}
              </div>
            ))}
            <div>
              <h3>{footerCopy.contactHeading}</h3>
              <span>{footerCopy.phoneLabel}</span>
              <a href={`tel:${contact.phoneValue.replace(/[^\d+]/g, "") || "+000000000"}`}>
                {contact.phoneValue}
              </a>
              <span>{footerCopy.emailLabel}</span>
              <a href={`mailto:${contact.emailValue}`}>{contact.emailValue}</a>
              <span>{footerCopy.addressLabel}</span>
              <p>
                {contact.addressLine1}
                <br />
                {contact.addressLine2}
              </p>
              {!contact.hoursValue.startsWith("[") && (
                <>
                  <span>{footerCopy.hoursLabel}</span>
                  <p>{contact.hoursValue}</p>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="home-footer-bottom">
          <span>
            © 2025 {siteTitle}. {footerCopy.copyrightSuffix}
          </span>
          <nav aria-label={activeLocale === "de" ? "Rechtliches" : "Legal"}>
            {legalLinks.map(({ label, href, target }) => (
              <Link
                href={href}
                key={label}
                target={target || undefined}
                rel={target === "_blank" ? "noreferrer" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
