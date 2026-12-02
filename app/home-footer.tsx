import Image from "next/image";
import Link from "next/link";
import {
  DEFAULT_FOOTER_MENU_LINKS,
  DEFAULT_LEGAL_LINKS,
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  DEFAULT_SOCIAL_LINKS,
  type WordPressSiteData,
} from "./lib/wordpress-types";

export function HomeFooter({ site }: { site?: WordPressSiteData }) {
  const siteTitle = site?.title || DEFAULT_SITE_TITLE;
  const siteDescription = site?.description || DEFAULT_SITE_DESCRIPTION;
  const logoSrc = site?.siteLogoUrl || "/images/logo-color.png";

  const linkGroups = [
    {
      title: "Menu",
      links: site?.footerMenuLinks ?? DEFAULT_FOOTER_MENU_LINKS,
    },
    {
      title: "Social",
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
              <h3>Contact</h3>
              <span>Phone</span>
              <a href="tel:+000000000">[Phone number]</a>
              <span>Email</span>
              <a href="mailto:hello@example.com">hello@example.com</a>
              <span>Address</span>
              <p>
                [Street address]
                <br />
                [City / postcode]
              </p>
              <span>Business hours</span>
              <p>[Business hours]</p>
            </div>
          </div>
        </div>
        <div className="home-footer-bottom">
          <span>© 2026 {siteTitle}. All rights reserved.</span>
          <nav aria-label="Legal">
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
