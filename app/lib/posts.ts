import { DEFAULT_LOCALE, type Locale } from "./i18n";

export type Post = {
  id: string;
  slug: string;
  title: string;
  date: string;
  content: string;
  excerpt: string;
  category?: string;
  categories?: { nodes?: { name: string; slug?: string }[] };
  readTime?: string;
  featured?: boolean;
  lang?: string;
  uri?: string;
  translations?: Partial<Record<Locale, string>>;
  author: { node: { name: string } } | null;
  featuredImage: {
    node: {
      sourceUrl: string;
      altText: string | null;
      title?: string | null;
    };
  } | null;
};

export type PostsQuery = {
  posts: { nodes: Post[] };
};

export type PostQuery = {
  post: Post | null;
};

export function getPostExcerpt(html?: string | null, maxChars = 140): string {
  if (!html) return "";

  // 1. Remove [&hellip;], &hellip;, ..., or [...]
  let clean = html
    .replace(/\[&hellip;\]/gi, "")
    .replace(/&hellip;/gi, "")
    .replace(/\[\.\.\.\]/g, "")
    .replace(/…/g, "");

  // 2. Strip HTML tags like <p>, </p>, etc.
  clean = clean.replace(/<[^>]*>/g, " ");

  // 3. Decode HTML entities
  clean = clean
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#8217;/gi, "’")
    .replace(/&#8216;/gi, "‘")
    .replace(/&#8220;/gi, "“")
    .replace(/&#8221;/gi, "”")
    .replace(/&#8211;/gi, "–")
    .replace(/&#8212;/gi, "—")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");

  // 4. Collapse extra whitespace
  clean = clean.replace(/\s+/g, " ").trim();

  // 5. Truncate to maximum characters ending cleanly with [...]
  if (clean.length > maxChars) {
    const truncated = clean.slice(0, maxChars);
    const lastSpace = truncated.lastIndexOf(" ");
    clean = (lastSpace > 30 ? truncated.slice(0, lastSpace) : truncated).trimEnd() + " [...]";
  } else if (clean.length > 0 && (html.includes("&hellip;") || html.includes("hellip"))) {
    clean = clean.trimEnd() + " [...]";
  }

  return clean;
}

export function formatPostDate(date: string, locale: Locale = DEFAULT_LOCALE) {
  try {
    return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(date));
  } catch {
    return date;
  }
}

export const fallbackPosts: Post[] = [
  {
    id: "post-1",
    slug: "a-long-term-view-on-your-propertys-potential",
    title: "A long-term view on your property’s potential",
    date: "2024-06-19",
    category: "Property management",
    readTime: "5 min read",
    featured: true,
    excerpt:
      "From everyday care to strategic improvements: how a considered management approach can help create resilient, lasting value.",
    author: { node: { name: "Editorial Team" } },
    featuredImage: {
      node: {
        sourceUrl: "/images/services-architecture.png",
        altText: "Modern villa architecture",
      },
    },
    content: `
      <p class="article-lead">
        A property is more than a transaction. It is a place people use every day, a collection of systems that need care, and an asset whose future is shaped by decisions made over time.
      </p>
      <p>
        Too many properties are managed by reactive intervention: things are fixed when they break, communication happens only when there is an issue, and planning is postponed until costs accumulate. But proactive, thoughtful property care builds resilience and transforms spaces into enduring, valuable homes.
      </p>
      
      <h2>01 Start with a clear picture</h2>
      <p>
        Before decisions can be made about maintenance, operations, or investment, there must be a baseline. Understand the physical building systems, equipment, and operating costs, as well as the experiences of the people who live or work there. When data is clear, priorities become obvious.
      </p>
      <p>
        We view property assessment as a continuous foundation. Rather than an annual audit, regular operational touchpoints identify maintenance needs early and give owners a dependable trajectory for property health and performance over the long term.
      </p>

      <h2>02 Make everyday care count</h2>
      <p>
        Predictive management is where the real value lies. Small routine interventions prevent large disruptions. When a management team is accessible, issues are reported early and handled swiftly before they cause structural or tenant friction.
      </p>
      <p>
        Consistent communication also helps foster a sense of shared stewardship. When residents see proactive care, they take better care of their homes and common spaces, creating cleaner, quieter, and happier communities.
      </p>

      <blockquote class="article-pullquote">
        <p>“Lasting value is built through consistent care, informed decisions and a clear view of what comes next.”</p>
        <cite>Editorial Team · Elovate</cite>
      </blockquote>

      <h2>03 Invest with purpose</h2>
      <p>
        Not all capital expenditures are equal. Focus on improvements that elevate building efficiency, security, and long-term operating costs rather than superficial, short-lived fixes.
      </p>
      <ul class="article-bullet-list">
        <li>Define the scope and outcomes before selecting contractors.</li>
        <li>Compare proposals based on total lifecycle value, not just lowest initial cost.</li>
        <li>Prioritise works that lower utility costs or extend building envelope life.</li>
        <li>Keep reserve funds adequate for timely and sensible decisions.</li>
      </ul>

      <h2>04 Plan for the long term</h2>
      <p>
        A property should grow in value over decades, not just years. By combining digital transparency with personalized operational care, owners retain control, tenants enjoy comfort, and assets flourish regardless of broader market fluctuations.
      </p>
    `,
  },
  {
    id: "post-2",
    slug: "the-details-that-make-a-well-managed-building",
    title: "The details that make a well-managed building",
    date: "2024-06-18",
    category: "Property management",
    readTime: "5 min read",
    excerpt:
      "A practical look at proactive maintenance, clear communication and everyday property care.",
    author: { node: { name: "Editorial Team" } },
    featuredImage: {
      node: {
        sourceUrl: "/images/building.jpg",
        altText: "Residential building facade",
      },
    },
    content: `
      <p class="article-lead">
        A well-managed building is rarely an accident. It is the cumulative effect of small, attentive decisions made day in and day out.
      </p>
      <p>
        From routine HVAC inspections to responsive tenant communications, quality property operations rely on a disciplined operational rhythm that keeps buildings functioning smoothly and protects structural integrity.
      </p>
      <h2>01 The power of preventative schedules</h2>
      <p>
        Anticipating wear and tear before equipment breaks is fundamental. Regular inspections of roofs, drainage, electrical panels, and shared facilities protect owners against catastrophic capital surprises.
      </p>
      <h2>02 Transparent tenant relations</h2>
      <p>
        Clear communication channels and fast resolution times ensure tenants feel valued, leading to longer leases, lower vacancy rates, and sustained rental yields.
      </p>
    `,
  },
  {
    id: "post-3",
    slug: "looking-beyond-the-purchase-price",
    title: "Looking beyond the purchase price",
    date: "2024-06-05",
    category: "Investment",
    readTime: "7 min read",
    excerpt:
      "The questions to ask when assessing the long-term potential of a residential investment.",
    author: { node: { name: "Editorial Team" } },
    featuredImage: {
      node: {
        sourceUrl: "/images/property-azura.jpg",
        altText: "Luxury coastal villa",
      },
    },
    content: `
      <p class="article-lead">
        The initial acquisition price is only the opening chapter of any property investment story. The true return is determined by how well the asset is operated and developed over its lifecycle.
      </p>
      <p>
        Evaluating ongoing operational costs, tenant turnover probabilities, maintenance reserves, and energy performance profiles is essential to establishing a realistic, dependable investment forecast.
      </p>
      <h2>01 Operational efficiency as a driver of IRR</h2>
      <p>
        Streamlined management practices directly increase net operating income (NOI), providing stability against inflationary pressures and market shifts.
      </p>
    `,
  },
  {
    id: "post-4",
    slug: "better-buildings-lighter-footprints",
    title: "Better buildings, lighter footprints",
    date: "2024-05-29",
    category: "Sustainability",
    readTime: "6 min read",
    excerpt:
      "Where energy-conscious improvements and thoughtful property operations come together.",
    author: { node: { name: "Editorial Team" } },
    featuredImage: {
      node: {
        sourceUrl: "/images/sustainability.png",
        altText: "Sustainable residential design",
      },
    },
    content: `
      <p class="article-lead">
        Sustainability in real estate is no longer an optional aesthetic choice—it is a cornerstone of risk management, cost control, and long-term asset value.
      </p>
      <p>
        Practical energy upgrades, water conservation measures, and intelligent building monitoring reduce consumption while providing occupants with healthier, more comfortable living environments.
      </p>
      <h2>01 Practical decarbonisation steps</h2>
      <p>
        Begin with the building envelope and insulation before deploying complex mechanical systems. A well-insulated building requires less heating and cooling energy, maximizing ROI on future equipment upgrades.
      </p>
    `,
  },
  {
    id: "post-5",
    slug: "a-better-experience-for-every-resident",
    title: "A better experience for every resident",
    date: "2024-05-20",
    category: "Property management",
    readTime: "4 min read",
    excerpt:
      "How reliable service and transparent communication are at the heart of lasting tenancies.",
    author: { node: { name: "Editorial Team" } },
    featuredImage: {
      node: {
        sourceUrl: "/images/case-study.png",
        altText: "Apartment complex with courtyard",
      },
    },
    content: `
      <p class="article-lead">
        Resident satisfaction is the most direct indicator of building health. When residents feel supported and heard, community standards rise and turnover drops.
      </p>
      <p>
        Digital ticketing, clear service level agreements, and polite, professional on-site coordination transform the rental experience into an enduring relationship.
      </p>
    `,
  },
  {
    id: "post-6",
    slug: "a-considered-approach-to-renovation",
    title: "A considered approach to renovation",
    date: "2024-05-14",
    category: "Investment",
    readTime: "8 min read",
    excerpt:
      "How to prioritize the improvements that matter for your building and the people in it.",
    author: { node: { name: "Editorial Team" } },
    featuredImage: {
      node: {
        sourceUrl: "/images/property-lisbon.png",
        altText: "Contemporary architectural rooftop",
      },
    },
    content: `
      <p class="article-lead">
        Renovation projects must balance immediate aesthetic enhancements with structural durability and financial discipline.
      </p>
      <p>
        Prioritizing building infrastructure, modern electrical systems, and high-efficiency windows ensures that cosmetic upgrades are grounded in lasting quality.
      </p>
    `,
  },
  {
    id: "post-7",
    slug: "our-perspective-on-lasting-value",
    title: "Our perspective on lasting value",
    date: "2024-05-07",
    category: "Company news",
    readTime: "3 min read",
    excerpt:
      "Get to know the principles that guide our approach to property, partnerships and care.",
    author: { node: { name: "Editorial Team" } },
    featuredImage: {
      node: {
        sourceUrl: "/images/area-map.png",
        altText: "Urban architectural planning",
      },
    },
    content: `
      <p class="article-lead">
        At Elovate, our mission is to redefine property management by combining institutional precision with personal dedication and digital transparency.
      </p>
      <p>
        We treat every building as a long-term living community and strategic investment asset, aligning our interests with those of owners and residents alike.
      </p>
    `,
  },
];
