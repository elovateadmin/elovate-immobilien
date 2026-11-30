import Image from "next/image";
import Link from "next/link";

const linkGroups = [
  {
    title: "Menu",
    links: [
      ["Services", "/#services"],
      ["How it works", "/#how-it-works"],
      ["Featured properties", "/#properties"],
      ["Partners", "/#partners"],
      ["Testimonials", "/#stories"],
      ["FAQ", "/#faq"],
      ["Contact", "/#contact"],
    ],
  },
  {
    title: "Social",
    links: [
      ["LinkedIn", "https://linkedin.com"],
      ["Instagram", "https://instagram.com"],
      ["X / Twitter", "https://x.com"],
      ["YouTube", "https://youtube.com"],
    ],
  },
];

export function HomeFooter() {
  return (
    <footer className="home-footer">
      <div className="home-container">
        <div className="home-footer-top">
          <div className="home-footer-brand">
            <Link href="/" aria-label="Elovate, home">
              <Image
                src="/images/logo-color.png"
                alt="Elovate"
                width={123}
                height={32}
              />
            </Link>
            <p>
              Strategic property management for maximum yield, long-term
              appreciation, and sustainable value creation across residential and
              commercial assets.
            </p>
          </div>
          <div className="home-footer-links">
            {linkGroups.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                {group.links.map(([label, href]) => (
                  <Link href={href} key={label}>
                    {label}
                  </Link>
                ))}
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
          <span>© 2026 Elovate Immobilien. All rights reserved.</span>
          <nav aria-label="Legal">
            <Link href="/#contact">Terms &amp; Conditions</Link>
            <Link href="/#contact">Privacy Policy</Link>
            <Link href="/#contact">Cookie Policy / Cookie Settings</Link>
            <Link href="/#contact">Imprint</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
