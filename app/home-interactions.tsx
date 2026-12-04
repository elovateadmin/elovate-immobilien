"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useEffect,
  useState,
  useTransition,
  ViewTransition,
  type FormEvent,
} from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import {
  LOCALE_COOKIE_NAME,
  getDefaultHomeContent,
  type HomeContactFormCopy,
  type HomeContentData,
  type HomeServiceOption,
  type Locale,
} from "./lib/i18n";
import {
  DEFAULT_HEADER_LINKS,
  DEFAULT_SITE_TITLE,
  type NavLinkItem,
} from "./lib/wordpress-types";

export function HomeMotion() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>(".home-page");
    if (
      !page ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const targets = [
      ...page.querySelectorAll<HTMLElement>(
        ".home-header, .home-hero-copy, .home-scroll-cue, .home-section-heading, .home-metric, .home-service-feature, .home-process-card, .home-property, .home-properties-bottom, .home-partner-carousel, .home-testimonial, .home-case-study, .home-sustainability-grid, .home-faq-list details, .home-contact-grid, .home-footer-top, .home-footer-bottom, .about-hero-media, .about-history-grid, .about-pillar, .about-people-grid, .about-credential-card, .about-partner-card, .about-cta-band",
      ),
    ];

    if (!targets.length || !("IntersectionObserver" in window)) return;

    page.classList.add("home-motion-ready");
    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "-4% 0px -8% 0px", threshold: 0.04 },
    );

    targets.forEach((target, index) => {
      target.classList.add("home-reveal");
      target.style.setProperty("--reveal-delay", `${(index % 5) * 55}ms`);
      observer.observe(target);
    });

    return () => {
      observer.disconnect();
      page.classList.remove("home-motion-ready");
      targets.forEach((target) => {
        target.classList.remove("home-reveal", "is-visible");
        target.style.removeProperty("--reveal-delay");
      });
    };
  }, []);

  return null;
}

export function HomeHeader({
  theme = "dark",
  active = "",
  siteTitle = DEFAULT_SITE_TITLE,
  siteLogoUrl = null,
  navLinks = DEFAULT_HEADER_LINKS,
  initialLanguage = "English",
  locale,
  translations,
  translationBasePath = "/posts",
  headerCopy,
}: {
  theme?: "dark" | "light";
  active?: string;
  siteTitle?: string;
  siteLogoUrl?: string | null;
  navLinks?: NavLinkItem[];
  initialLanguage?: "English" | "German (Deutsch)";
  locale?: Locale;
  translations?: Partial<Record<Locale, string>>;
  translationBasePath?: "/posts" | "/pages";
  headerCopy?: HomeContentData["header"];
}) {
  const router = useRouter();
  const resolvedLocale: Locale =
    locale ?? (initialLanguage === "German (Deutsch)" ? "de" : "en");
  const copy = headerCopy ?? getDefaultHomeContent(resolvedLocale).header;

  const [menuOpen, setMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [isSwitching, startSwitchTransition] = useTransition();
  const [pendingLocale, setPendingLocale] = useState<Locale | null>(null);
  const activeLocale = isSwitching && pendingLocale ? pendingLocale : resolvedLocale;
  const language: "English" | "German (Deutsch)" =
    activeLocale === "de" ? "German (Deutsch)" : "English";
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    document.documentElement.lang = resolvedLocale;
  }, [resolvedLocale]);

  useEffect(() => {
    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 24);
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  function handleLanguageSelect(nextLocale: Locale) {
    setPendingLocale(nextLocale);
    setLanguageMenuOpen(false);
    document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = nextLocale;

    const translatedSlug = translations?.[nextLocale];
    startSwitchTransition(() => {
      if (translatedSlug) {
        router.push(`${translationBasePath}/${translatedSlug}`);
        router.refresh();
        return;
      }

      const params = new URLSearchParams(window.location.search);
      if (params.has("lang")) {
        params.set("lang", nextLocale);
        const query = params.toString();
        router.replace(
          `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
        );
      }
      router.refresh();
    });
  }

  const links = navLinks.length > 0 ? navLinks : DEFAULT_HEADER_LINKS;
  const resolvedColorLogo = siteLogoUrl || "/images/logo-color.png";

  return (
    <div className="home-header-anchor">
      <header
        className={`home-header${isScrolled ? " is-scrolled" : ""}${theme === "light" ? " is-light" : ""}`}
        style={{
          viewTransitionName: "site-header",
        }}
      >
        <Link className="home-brand" href="/" aria-label={`${siteTitle}, home`}>
          <span className="home-brand-logo" aria-hidden="true" />
          <Image
            className="home-brand-logo-color"
            src={resolvedColorLogo}
            alt=""
            width={123}
            height={32}
            priority
            unoptimized={Boolean(siteLogoUrl)}
          />
        </Link>
        <nav
          className={menuOpen ? "home-nav is-open" : "home-nav"}
          aria-label={copy.navAriaLabel}
        >
          {links.map(({ label, href, target }) => {
            const isActive =
              active === label ||
              (active === "Blog" && href === "/posts") ||
              (active === "About us" &&
                (href === "/about" ||
                  label.toLowerCase().includes("about") ||
                  label.toLowerCase().includes("über")));
            const isInternalRoute =
              href.startsWith("/about") ||
              href.startsWith("/posts") ||
              href.startsWith("/pages") ||
              href === "/";
            return (
              <Link
                href={href}
                key={`${label}-${href}`}
                target={target || undefined}
                rel={target === "_blank" ? "noreferrer" : undefined}
                className={isActive ? "is-active" : ""}
                transitionTypes={isInternalRoute ? ["nav-forward"] : []}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="home-language-wrap">
          <button
            className="home-language"
            type="button"
            aria-label={`${copy.selectedLanguagePrefix} ${language}`}
            aria-haspopup="menu"
            aria-expanded={languageMenuOpen}
            onClick={() => setLanguageMenuOpen((open) => !open)}
          >
            {language === "English" ? (
              <Image src="/images/flag.png" alt="" width={27} height={16} />
            ) : (
              <GermanFlag />
            )}
            <span>{language === "English" ? "English" : "Deutsch"}</span>
            <ChevronDown size={16} />
          </button>
          {languageMenuOpen && (
            <div className="home-language-menu" role="menu">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={language === "English"}
                onClick={() => handleLanguageSelect("en")}
              >
                <Image src="/images/flag.png" alt="" width={27} height={16} />
                English
              </button>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={language === "German (Deutsch)"}
                onClick={() => handleLanguageSelect("de")}
              >
                <GermanFlag />
                German (Deutsch)
              </button>
            </div>
          )}
        </div>
        <button
          className="home-menu-toggle"
          type="button"
          aria-label={menuOpen ? copy.closeNavLabel : copy.openNavLabel}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>
    </div>
  );
}

function GermanFlag() {
  return (
    <span className="home-flag-german" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export function ContactForm({ copy }: { copy?: HomeContactFormCopy }) {
  const formCopy = copy ?? getDefaultHomeContent("en").contact.form;
  const [profileIndex, setProfileIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <form className="home-proposal-form" onSubmit={handleSubmit}>
      <h3>{formCopy.title}</h3>
      <fieldset>
        <legend>{formCopy.profileLegend}</legend>
        <div className="home-profile-options">
          {formCopy.profiles.map((option, idx) => (
            <button
              aria-pressed={profileIndex === idx}
              className={profileIndex === idx ? "is-selected" : ""}
              key={option}
              onClick={() => setProfileIndex(idx)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        {formCopy.propertyTypeLabel}
        <select defaultValue="" required>
          <option value="" disabled>
            {formCopy.propertyTypePlaceholder}
          </option>
          {formCopy.propertyTypes.map((typeOption) => (
            <option key={typeOption}>{typeOption}</option>
          ))}
        </select>
      </label>
      <label>
        {formCopy.unitsLabel}
        <input
          min="1"
          name="units"
          placeholder={formCopy.unitsPlaceholder}
          required
          type="number"
        />
      </label>
      <label>
        {formCopy.cityLabel}
        <input name="city" placeholder={formCopy.cityPlaceholder} required />
      </label>
      <label className="home-consent">
        <input required type="checkbox" />
        <span>{formCopy.consentText}</span>
      </label>
      <button className="home-button home-button-primary" type="submit">
        {submitted ? formCopy.submittedLabel : formCopy.submitLabel}
      </button>
      {submitted && (
        <p className="home-form-status" role="status">
          {formCopy.submittedMessage}
        </p>
      )}
    </form>
  );
}

const defaultServiceOptions = getDefaultHomeContent("en").services.options;

export function ServiceSelector({
  options = defaultServiceOptions,
  ctaLabel = "Get consultation",
  ariaLabel = "Our services",
  locale,
}: {
  options?: HomeServiceOption[];
  ctaLabel?: string;
  ariaLabel?: string;
  locale: Locale;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeOptions = options.length > 0 ? options : defaultServiceOptions;
  const selectedService = safeOptions[selectedIndex] ?? safeOptions[0];

  return (
    <div className="home-service-panel">
      <ViewTransition
        key={selectedIndex}
        name="service-copy"
        share="auto"
        enter="auto"
        default="none"
      >
        <div className="home-service-copy" aria-live="polite">
          <h3 lang={locale}>{selectedService.title}</h3>
          <p>{selectedService.description}</p>
          <a className="home-button home-button-outline" href="#contact">
            {ctaLabel}
          </a>
        </div>
      </ViewTransition>
      <div className="home-service-nav" role="group" aria-label={ariaLabel}>
        {safeOptions.map((service, index) => (
          <button
            aria-pressed={selectedIndex === index}
            className={selectedIndex === index ? "is-current" : ""}
            key={`${index}-${service.title}`}
            onClick={() => startTransition(() => setSelectedIndex(index))}
            type="button"
          >
            {service.title}
          </button>
        ))}
      </div>
    </div>
  );
}

const partners = [
  {
    name: "Logoipsum wordmark",
    width: 203,
    image: "/images/partner-wordmark-one.svg",
  },
  {
    name: "Logoipsum mark",
    width: 48,
    image: "/images/partner-mark-one.svg",
  },
  {
    name: "Logoipsum logo",
    width: 373,
    mark: "/images/partner-logomark-main.svg",
    wordmark: "/images/partner-logotype-main.svg",
  },
  {
    name: "Logoipsum mark",
    width: 48,
    image: "/images/partner-mark-two.svg",
  },
  {
    name: "Logoipsum logo",
    width: 283,
    mark: "/images/partner-logogram-two.svg",
    wordmark: "/images/partner-logotype-two.svg",
    isVariantTwo: true,
  },
  {
    name: "Logoipsum mark",
    width: 48,
    image: "/images/partner-mark-three.svg",
  },
];

const partnerList = [...partners, ...partners];

export function PartnerCarousel({
  ariaLabel = "Illustrative partner marks",
}: {
  ariaLabel?: string;
}) {
  return (
    <div className="home-partner-carousel">
      <div className="home-partner-window" aria-label={ariaLabel}>
        <div className="home-partner-track">
          <div className="home-partner-strip">
            {partnerList.map((partner, index) => (
              <div
                className={`home-partner-logo${partner.isVariantTwo ? " home-partner-logo-two" : ""}`}
                key={`partner-track-1-${index}`}
                style={{ width: partner.width }}
                role="img"
                aria-label={partner.name}
              >
                {partner.image ? (
                  <Image
                    src={partner.image}
                    alt=""
                    fill
                    sizes={`${partner.width}px`}
                  />
                ) : (
                  <>
                    <Image
                      className="home-partner-logo-mark"
                      src={partner.mark!}
                      alt=""
                      width={partner.width === 373 ? 58 : 74}
                      height={48}
                      sizes="74px"
                      style={{
                        bottom: "auto",
                        height: "100%",
                        left: 0,
                        objectFit: "fill",
                        right: "auto",
                        top: 0,
                        width: partner.width === 373 ? "15.43%" : "26.27%",
                      }}
                    />
                    <Image
                      className="home-partner-logo-wordmark"
                      src={partner.wordmark!}
                      alt=""
                      width={partner.width === 373 ? 296 : 197}
                      height={partner.width === 373 ? 26 : 27}
                      sizes="300px"
                      style={{
                        bottom: "auto",
                        height: partner.width === 373 ? "53.13%" : "55.15%",
                        left: partner.width === 373 ? "20.58%" : "30.22%",
                        objectFit: "fill",
                        right: "auto",
                        top: "22.5%",
                        width: partner.width === 373 ? "79.33%" : "69.63%",
                      }}
                    />
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="home-partner-strip" aria-hidden="true">
            {partnerList.map((partner, index) => (
              <div
                className={`home-partner-logo${partner.isVariantTwo ? " home-partner-logo-two" : ""}`}
                key={`partner-track-2-${index}`}
                style={{ width: partner.width }}
                role="presentation"
              >
                {partner.image ? (
                  <Image
                    src={partner.image}
                    alt=""
                    fill
                    sizes={`${partner.width}px`}
                  />
                ) : (
                  <>
                    <Image
                      className="home-partner-logo-mark"
                      src={partner.mark!}
                      alt=""
                      width={partner.width === 373 ? 58 : 74}
                      height={48}
                      sizes="74px"
                      style={{
                        bottom: "auto",
                        height: "100%",
                        left: 0,
                        objectFit: "fill",
                        right: "auto",
                        top: 0,
                        width: partner.width === 373 ? "15.43%" : "26.27%",
                      }}
                    />
                    <Image
                      className="home-partner-logo-wordmark"
                      src={partner.wordmark!}
                      alt=""
                      width={partner.width === 373 ? 296 : 197}
                      height={partner.width === 373 ? 26 : 27}
                      sizes="300px"
                      style={{
                        bottom: "auto",
                        height: partner.width === 373 ? "53.13%" : "55.15%",
                        left: partner.width === 373 ? "20.58%" : "30.22%",
                        objectFit: "fill",
                        right: "auto",
                        top: "22.5%",
                        width: partner.width === 373 ? "79.33%" : "69.63%",
                      }}
                    />
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
