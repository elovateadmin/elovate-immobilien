"use client";

import { useState, type FormEvent } from "react";

export function BlogNewsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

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
              <span>Fresh perspectives,</span>
              <em>straight to your inbox.</em>
            </h2>
          </div>
          <div className="blog-newsletter-right">
            <p className="blog-newsletter-copy">
              A considered take on property. Occasional updates from Elovate.
            </p>
            {subscribed ? (
              <p className="blog-newsletter-success" role="status">
                Thank you for subscribing. We&apos;ll be in touch soon.
              </p>
            ) : (
              <form className="blog-newsletter-form" onSubmit={handleSubmit}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address"
                  required
                />
                <button type="submit">Subscribe</button>
              </form>
            )}
            <small className="blog-newsletter-disclaimer">
              By subscribing you agree to our Privacy Policy.
            </small>
          </div>
        </div>
      </div>
    </section>
  );
}
