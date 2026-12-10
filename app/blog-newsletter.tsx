"use client";

import { useState, type FormEvent } from "react";
import {
  DEFAULT_LOCALE,
  getDefaultHomeContent,
  type HomeContentData,
  type Locale,
} from "./lib/i18n";

export function BlogNewsletter({
  locale = DEFAULT_LOCALE,
  copy,
}: {
  locale?: Locale;
  copy?: HomeContentData["blog"];
}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const resolved = copy ?? getDefaultHomeContent(locale).blog;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
    }
  }

  return (
    <section className="blog-newsletter" aria-labelledby="newsletter-heading">
      <div className="home-container">
        <div className="blog-newsletter-grid">
          <div className="blog-newsletter-left">
            <h2 id="newsletter-heading">
              <span>{resolved.newsletterHeadingTop}</span>
              <em>{resolved.newsletterHeadingEmphasis}</em>
            </h2>
          </div>
          <div className="blog-newsletter-right">
            <p className="blog-newsletter-copy">{resolved.newsletterCopy}</p>
            {subscribed ? (
              <p className="blog-newsletter-success" role="status">
                {resolved.newsletterSuccess}
              </p>
            ) : (
              <form className="blog-newsletter-form" onSubmit={handleSubmit}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={resolved.newsletterPlaceholder}
                  aria-label={resolved.newsletterPlaceholder}
                  required
                />
                <button type="submit">{resolved.newsletterSubscribe}</button>
              </form>
            )}
            <small className="blog-newsletter-disclaimer">
              {resolved.newsletterDisclaimer}
            </small>
          </div>
        </div>
      </div>
    </section>
  );
}
