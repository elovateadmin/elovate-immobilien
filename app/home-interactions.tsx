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
  type HomeQuickContactCopy,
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
  initialLanguage = "German (Deutsch)",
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
  const [contactMenuOpen, setContactMenuOpen] = useState(false);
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

  const sourceLinks = (navLinks.length > 0 ? navLinks : DEFAULT_HEADER_LINKS).map(
    (link) =>
      link.href === "/#contact" ||
      link.href === "#contact" ||
      /^(contact us|contact|kontakt)$/i.test(link.label.trim())
        ? { ...link, href: "/contact" }
        : link,
  );
  const links = sourceLinks.filter(
    ({ href, label }) =>
      href !== "/contact" &&
      !/^(contact us|contact|kontakt|angebots[- ]?anfrage|request (a )?(custom )?proposal)$/i.test(
        label.trim(),
      ),
  );
  if (
    !links.some(
      ({ href, label }) =>
        href === "/unsere-leistungen" ||
        /^(services|unsere leistungen)$/i.test(label.trim()),
    )
  ) {
    links.push({
      label: resolvedLocale === "de" ? "Unsere Leistungen" : "Services",
      href: "/unsere-leistungen",
    });
  }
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
                  label.toLowerCase().includes("über"))) ||
              (active === "Services" && href === "/unsere-leistungen");
            const isInternalRoute =
              href.startsWith("/about") ||
              href.startsWith("/contact") ||
              href.startsWith("/request-a-proposal") ||
              href.startsWith("/unsere-leistungen") ||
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
          <div
            className="home-nav-dropdown"
            onKeyDown={(event) => {
              if (event.key === "Escape") setContactMenuOpen(false);
            }}
          >
            <button
              aria-controls="home-contact-menu"
              aria-expanded={contactMenuOpen}
              className={`home-nav-dropdown-toggle${active === "Contact" || active === "Request a proposal" ? " is-active" : ""}`}
              onClick={() => setContactMenuOpen((open) => !open)}
              type="button"
            >
              {resolvedLocale === "de" ? "Kontakt" : "Contact"}
              <ChevronDown size={15} aria-hidden="true" />
            </button>
            {contactMenuOpen && (
              <div className="home-nav-dropdown-menu" id="home-contact-menu">
                <Link
                  aria-current={active === "Contact" ? "page" : undefined}
                  href="/contact"
                  onClick={() => {
                    setContactMenuOpen(false);
                    setMenuOpen(false);
                  }}
                  transitionTypes={["nav-forward"]}
                >
                  {resolvedLocale === "de" ? "Kontakt" : "General contact"}
                </Link>
                <Link
                  aria-current={
                    active === "Request a proposal" ? "page" : undefined
                  }
                  href="/request-a-proposal"
                  onClick={() => {
                    setContactMenuOpen(false);
                    setMenuOpen(false);
                  }}
                  transitionTypes={["nav-forward"]}
                >
                  {resolvedLocale === "de"
                    ? "Angebotsanfrage"
                    : "Request a proposal"}
                </Link>
              </div>
            )}
          </div>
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

export function QuickContactForm({
  copy,
}: {
  copy?: HomeQuickContactCopy;
}) {
  const formCopy = copy ?? getDefaultHomeContent("en").contact.quickForm;
  const [submissionState, setSubmissionState] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmissionState("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: new FormData(form),
      });
      const result: unknown = await response.json();

      if (
        response.ok &&
        typeof result === "object" &&
        result !== null &&
        "status" in result &&
        result.status === "mail_sent"
      ) {
        form.reset();
        setSubmissionState("success");
        return;
      }

      setSubmissionState("error");
    } catch {
      setSubmissionState("error");
    }
  }

  return (
    <form className="home-proposal-form home-quick-contact-form" onSubmit={handleSubmit}>
      <h3>{formCopy.title}</h3>
      <input name="formType" type="hidden" value="contact" />
      <div className="contact-form-trap" aria-hidden="true">
        <label>
          Website
          <input autoComplete="off" name="website" tabIndex={-1} />
        </label>
      </div>
      <label>
        {formCopy.nameLabel}
        <input autoComplete="name" name="name" required />
      </label>
      <label>
        {formCopy.emailLabel}
        <input autoComplete="email" name="email" required type="email" />
      </label>
      <label>
        {formCopy.messageLabel}
        <textarea
          name="message"
          placeholder={formCopy.messagePlaceholder}
          required
          rows={5}
        />
      </label>
      <p className="home-form-privacy">
        {formCopy.privacyNote}{" "}
        <Link href="/privacy-policy">{formCopy.privacyLinkLabel}</Link>.
      </p>
      <button
        className="home-button home-button-primary"
        disabled={submissionState === "submitting"}
        type="submit"
      >
        {submissionState === "submitting"
          ? formCopy.submittingLabel
          : formCopy.submitLabel}
      </button>
      {submissionState === "success" && (
        <p className="home-form-status" role="status">
          {formCopy.submissionSuccessMessage}
        </p>
      )}
      {submissionState === "error" && (
        <p className="home-form-status" role="alert">
          {formCopy.submissionErrorMessage}
        </p>
      )}
    </form>
  );
}

export function ContactForm({ copy }: { copy?: HomeContactFormCopy }) {
  const formCopy = copy ?? getDefaultHomeContent("en").contact.form;
  const [submissionState, setSubmissionState] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmissionState("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: new FormData(form),
      });
      const result: unknown = await response.json();

      if (
        response.ok &&
        typeof result === "object" &&
        result !== null &&
        "status" in result &&
        result.status === "mail_sent"
      ) {
        form.reset();
        setSubmissionState("success");
        return;
      }

      setSubmissionState("error");
    } catch {
      setSubmissionState("error");
    }
  }

  return (
    <form className="home-proposal-form" onSubmit={handleSubmit}>
      <h3>{formCopy.title}</h3>
      <input name="formType" type="hidden" value="proposal" />
      <div className="contact-form-trap" aria-hidden="true">
        <label>
          Website
          <input autoComplete="off" name="website" tabIndex={-1} />
        </label>
      </div>
      <fieldset className="contact-form-group">
        <legend>{formCopy.personalInformationLegend}</legend>
        <div className="contact-field-grid">
          <label>
            {formCopy.firstNameLabel}
            <input autoComplete="given-name" name="firstName" required />
          </label>
          <label>
            {formCopy.familyNameLabel}
            <input autoComplete="family-name" name="familyName" required />
          </label>
          <div className="contact-field-grid contact-phone-row">
            <label>
              {formCopy.countryCodeLabel}
              <select defaultValue="+49" name="countryCode">
                {formCopy.countryCodes.map(({ label, value }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {formCopy.phoneNumberLabel}
              <input
                autoComplete="tel-national"
                name="phoneNumber"
                type="tel"
              />
            </label>
          </div>
          <label className="contact-full-row">
            {formCopy.emailLabel}
            <input autoComplete="email" name="email" required type="email" />
          </label>
          <label className="contact-full-row">
            {formCopy.iamLabel}
            <select defaultValue="" name="profile" required>
              <option value="" disabled>
                {formCopy.iamPlaceholder}
              </option>
              {formCopy.iamOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset className="contact-form-group">
        <legend>{formCopy.propertyDetailsLegend}</legend>
        <div className="contact-field-grid">
          <label className="contact-full-row">
            {formCopy.streetLabel}
            <input autoComplete="address-line1" name="street" required />
          </label>
          <label className="contact-full-row">
            {formCopy.houseNumberLabel}
            <input autoComplete="address-line2" name="houseNumber" required />
          </label>
          <div className="contact-field-grid contact-address-row">
            <label>
              {formCopy.cityLabel}
              <input autoComplete="address-level2" name="city" required />
            </label>
            <label>
              {formCopy.postalCodeLabel}
              <input
                autoComplete="postal-code"
                name="postalCode"
                required
              />
            </label>
          </div>
        </div>
      </fieldset>
      <div className="contact-field-grid contact-form-row">
        <label>
          {formCopy.questionLabel}
          <select defaultValue="" name="question" required>
            <option value="" disabled>
              {formCopy.questionPlaceholder}
            </option>
            {formCopy.questionOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          {formCopy.propertyTypeLabel}
          <select defaultValue="" name="propertyType" required>
            <option value="" disabled>
              {formCopy.propertyTypePlaceholder}
            </option>
            {formCopy.propertyTypes.map((typeOption) => (
              <option key={typeOption}>{typeOption}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="contact-form-group">
        <legend>{formCopy.numberOfUnitsLegend}</legend>
        <div className="contact-field-grid">
          <label className="contact-full-row">
            {formCopy.apartmentsLabel}
            <input min="0" name="apartments" type="number" />
          </label>
          <label className="contact-full-row">
            {formCopy.commercialUnitsLabel}
            <input min="0" name="commercialUnits" type="number" />
          </label>
          <label className="contact-full-row">
            {formCopy.parkingSpacesLabel}
            <input min="0" name="parkingSpaces" type="number" />
          </label>
          <label className="contact-full-row">
            {formCopy.gardensLabel}
            <input min="0" name="gardens" type="number" />
          </label>
        </div>
      </fieldset>
      <fieldset className="contact-form-group contact-heritage-group">
        <legend>{formCopy.heritageProtectedLabel}</legend>
        <div className="contact-radio-options">
          <label>
            <input name="heritageProtected" required type="radio" value="yes" />
            {formCopy.yesLabel}
          </label>
          <label>
            <input name="heritageProtected" required type="radio" value="no" />
            {formCopy.noLabel}
          </label>
        </div>
      </fieldset>
      <label>
        {formCopy.expectedStartLabel}
        <input name="expectedStartDate" type="date" />
      </label>
      <label>
        {formCopy.concernsLabel}
        <textarea
          name="concerns"
          placeholder={formCopy.concernsPlaceholder}
          rows={4}
        />
      </label>
      <label className="home-consent">
        <input name="contactConsent" required type="checkbox" value="yes" />
        <span>{formCopy.consentText}</span>
      </label>
      <button
        className="home-button home-button-primary"
        disabled={submissionState === "submitting"}
        type="submit"
      >
        {submissionState === "submitting"
          ? formCopy.submittingLabel
          : formCopy.submitLabel}
      </button>
      {submissionState === "success" && (
        <p className="home-form-status" role="status">
          {formCopy.submissionSuccessMessage}
        </p>
      )}
      {submissionState === "error" && (
        <p className="home-form-status" role="alert">
          {formCopy.submissionErrorMessage}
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
          <Link className="home-button home-button-outline" href="/request-a-proposal">
            {ctaLabel}
          </Link>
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
