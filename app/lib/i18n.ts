export type Locale = "en" | "de";

export const DEFAULT_LOCALE: Locale = "de";
export const LOCALE_COOKIE_NAME = "elovate_lang_v2";

export function normalizeLocale(value?: string | null): Locale {
  if (!value) return DEFAULT_LOCALE;
  const clean = value.trim().toLowerCase();
  if (
    clean.startsWith("de") ||
    clean.includes("deutsch") ||
    clean.includes("german")
  ) {
    return "de";
  }
  if (clean.startsWith("en") || clean.includes("english")) {
    return "en";
  }
  return DEFAULT_LOCALE;
}

export type HomeMetricItem = {
  label: string;
  value: string;
  bars: number[];
};

export type HomeNumberCardItem = {
  title: string;
  text: string;
  icon: "trust" | "foresight" | "responsibility";
};

export type HomeServiceOption = {
  title: string;
  description: string;
};

export type HomeStepItem = {
  title: string;
  text: string;
};

export type HomePropertyItem = {
  name: string;
  location: string;
  image: string;
  imageCrop?: "azura" | "serenity" | "lisbon";
  description: string;
  specs: string[];
  figures?: Array<[string, string]>;
  illustrative?: boolean;
};

export type HomeTestimonialItem = {
  name: string;
  role: string;
  image: string;
  quote: string;
};

export type HomePriorityItem = {
  title: string;
  text: string;
};

export type HomeFaqItem = {
  question: string;
  answer: string;
};

export type HomeContactCountryCode = {
  label: string;
  value: string;
};

export type HomeQuickContactCopy = {
  title: string;
  nameLabel: string;
  emailLabel: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitLabel: string;
  submittingLabel: string;
  submissionSuccessMessage: string;
  submissionErrorMessage: string;
  privacyNote: string;
  privacyLinkLabel: string;
};

export type AboutTeamMember = {
  name: string;
  role: string;
  bio: string;
  image?: string;
  linkedinUrl: string;
};

export type HomeContactFormCopy = {
  title: string;
  personalInformationLegend: string;
  firstNameLabel: string;
  familyNameLabel: string;
  countryCodeLabel: string;
  countryCodes: HomeContactCountryCode[];
  phoneNumberLabel: string;
  emailLabel: string;
  iamLabel: string;
  iamPlaceholder: string;
  iamOptions: string[];
  propertyDetailsLegend: string;
  streetLabel: string;
  houseNumberLabel: string;
  postalCodeLabel: string;
  questionLabel: string;
  questionPlaceholder: string;
  questionOptions: string[];
  propertyTypeLabel: string;
  propertyTypePlaceholder: string;
  propertyTypes: string[];
  numberOfUnitsLegend: string;
  apartmentsLabel: string;
  commercialUnitsLabel: string;
  parkingSpacesLabel: string;
  gardensLabel: string;
  cityLabel: string;
  heritageProtectedLabel: string;
  yesLabel: string;
  noLabel: string;
  expectedStartLabel: string;
  concernsLabel: string;
  concernsPlaceholder: string;
  consentText: string;
  submitLabel: string;
  submittingLabel: string;
  submissionSuccessMessage: string;
  submissionErrorMessage: string;
};

export type HomeContentData = {
  hero: {
    titlePrefix: string;
    titleEmphasis: string;
    description: string;
    primaryCta: string;
    primaryCtaHref?: string;
    secondaryCta: string;
    secondaryCtaHref?: string;
    bannerImageUrl?: string;
    scrollLabel: string;
  };
  numbers: {
    headingTop: string;
    headingEmphasis: string;
    introParagraph1: string;
    introParagraph2: string;
    metrics: HomeMetricItem[];
    cards: HomeNumberCardItem[];
    source: string;
    visible?: boolean;
  };
  services: {
    headingTop: string;
    headingEmphasis: string;
    intro: string;
    imageAlt: string;
    ctaLabel: string;
    selectorAriaLabel: string;
    howItWorksTitle: string;
    stepLabel: string;
    options: HomeServiceOption[];
    steps: HomeStepItem[];
  };
  properties: {
    visible?: boolean;
    headingTop: string;
    headingEmphasis: string;
    intro: string;
    viewAllLabel: string;
    bottomNote: string;
    bookNowLabel: string;
    brochureLabel: string;
    illustrativeBadge: string;
    illustrativeNoteLine1: string;
    illustrativeNoteLine2: string;
    items: HomePropertyItem[];
  };
  partners: {
    headingTop: string;
    headingEmphasis: string;
    description: string;
    carouselAriaLabel: string;
  };
  testimonials: {
    visible?: boolean;
    headingTop: string;
    headingEmphasis: string;
    disclaimer: string;
    items: HomeTestimonialItem[];
    caseStudy: {
      title: string;
      description: string;
      beforeCaption: string;
      afterCaption: string;
      beforeAlt: string;
      afterAlt: string;
    };
  };
  sustainability: {
    headingTop: string;
    headingEmphasis: string;
    intro: string;
    imageAlt: string;
    imageCaption: string;
    label: string;
    closingNote: string;
    priorities: HomePriorityItem[];
  };
  faq: {
    heading: string;
    intro: string;
    items: HomeFaqItem[];
  };
  journal: {
    headingTop: string;
    headingEmphasis: string;
    intro: string;
    viewAllLabel: string;
    readArticleLabel: string;
    minReadLabel: string;
  };
  contact: {
    headingTop: string;
    headingEmphasis: string;
    disclaimer: string;
    formIntro: string;
    detailsTitle: string;
    phoneLabel: string;
    phoneValue: string;
    emailLabel: string;
    emailValue: string;
    addressLabel: string;
    addressLine1: string;
    addressLine2: string;
    hoursLabel: string;
    hoursValue: string;
    mapAlt: string;
    emergencyTitle: string;
    emergencyDescription: string;
    emergencyNumberPrefix: string;
    emergencyNumberValue: string;
    quickForm: HomeQuickContactCopy;
    form: HomeContactFormCopy;
  };
  blog: {
    eyebrow: string;
    heroTitleTop: string;
    heroTitleEmphasis: string;
    heroCopy: string;
    featuredTag: string;
    readStoryLabel: string;
    latestTitle: string;
    articlesSingularLabel: string;
    articlesPluralLabel: string;
    allArticlesLabel: string;
    readArticleLabel: string;
    emptyCategory: string;
    emptyHero: string;
    nextLabel: string;
    newsletterHeadingTop: string;
    newsletterHeadingEmphasis: string;
    newsletterCopy: string;
    newsletterPlaceholder: string;
    newsletterSubscribe: string;
    newsletterSuccess: string;
    newsletterDisclaimer: string;
    backToJournal: string;
    backToHome: string;
    byPrefix: string;
    minReadSuffix: string;
    coverCaption: string;
    ctaTitle: string;
    ctaCopy: string;
    ctaLink: string;
    shareLabel: string;
    moreTitle: string;
    viewAllArticles: string;
    loadingJournal: string;
    loadingArticle: string;
    loadingPage: string;
    pageLabel: string;
  };
  footer: {
    menuHeading: string;
    socialHeading: string;
    contactHeading: string;
    phoneLabel: string;
    emailLabel: string;
    addressLabel: string;
    hoursLabel: string;
    copyrightSuffix: string;
  };
  header: {
    navAriaLabel: string;
    openNavLabel: string;
    closeNavLabel: string;
    selectedLanguagePrefix: string;
  };
  about: {
    eyebrow: string;
    heroTitleTop: string;
    heroTitleEmphasis: string;
    heroCopy: string;
    heroImageAlt: string;
    heroImageCaption: string;
    historyHeadingTop: string;
    historyHeadingEmphasis: string;
    historyYears: string;
    historyYearsLabel: string;
    historySubheading: string;
    historyParagraph1: string;
    historyParagraph2: string;
    historyQuote: string;
    guidesHeading: string;
    guides: Array<{ title: string; text: string }>;
    peopleHeadingTop: string;
    peopleHeadingEmphasis: string;
    teamHeading: string;
    teamMembers: AboutTeamMember[];
    peopleIntro: string;
    peopleSubheading: string;
    peopleBody: string;
    teamCardEyebrow: string;
    teamCardTitleTop: string;
    teamCardTitleEmphasis: string;
    teamCardNote: string;
    teamCardCaption: string;
    credentialsHeadingTop: string;
    credentialsHeadingEmphasis: string;
    credentialsIntro: string;
    credentials: Array<{ title: string; text: string; footnote: string }>;
    partnersHeadingTop: string;
    partnersHeadingEmphasis: string;
    partnersIntro: string;
    partnerCards: Array<{ title: string; subtitle: string }>;
    ctaTitleTop: string;
    ctaTitleEmphasis: string;
    ctaCopy: string;
    ctaButton: string;
    loadingAbout: string;
  };
};

const EN_CONTENT: HomeContentData = {
  hero: {
    titlePrefix: "Strategic Management",
    titleEmphasis: "for Maximum Yield.",
    description:
      "Beyond traditional property management, we drive sustainable value creation for your assets. From targeted modernizations and energy efficiency upgrades to strategic market positioning, we ensure your portfolio delivers maximum yield while securing long-term appreciation.",
    primaryCta: "Request a custom proposal",
    secondaryCta: "Explore our services",
    scrollLabel: "Scroll to company results",
  },
  numbers: {
    headingTop: "Your properties in the best hands",
    headingEmphasis: "Developing value together.",
    introParagraph1:
      "Every property is unique. That is why we work with you to develop tailored strategies—identifying the potential of your properties, fully leveraging it, and securing its value for the long term.",
    introParagraph2:
      "We see ourselves not merely as your property managers, but as a long-term partner by your side.",
    metrics: [
      {
        label: "Total return",
        value: "19%",
        bars: [10, 18, 14, 22, 28, 32, 26, 36, 42, 48],
      },
      {
        label: "Cumulative net cashflow",
        value: "$820,000",
        bars: [20, 28, 16, 32, 24, 36, 28, 40, 44, 48],
      },
      {
        label: "Average IRR",
        value: "14%",
        bars: [16, 24, 12, 20, 30, 22, 36, 40, 44, 48],
      },
    ],
    cards: [
      {
        title: "Trust",
        text: "Personal service and a partnership-based exchange – for tenants and owners on equal terms.",
        icon: "trust",
      },
      {
        title: "Foresight",
        text: "Individual strategies for the sustainable development of your property portfolio.",
        icon: "foresight",
      },
      {
        title: "Responsibility",
        text: "Proactive action, transparent processes and long-term value preservation.",
        icon: "responsibility",
      },
    ],
    source: "Source: Internal data.",
  },
  services: {
    headingTop: "Maximize your",
    headingEmphasis: "property’s value",
    intro:
      "We handle all aspects of property management—from condominium and tenancy management to technical support.",
    imageAlt: "Modern residential architecture",
    ctaLabel: "Get consultation",
    selectorAriaLabel: "Our services",
    howItWorksTitle: "How it works",
    stepLabel: "Step",
    options: [
      {
        title: "Holistic property management",
        description:
          "We handle all aspects of property management—from condominium and tenancy management to technical support. With clear processes, digital transparency, and our strong network, we ensure value retention, efficiency, and satisfied owners and tenants.",
      },
      {
        title: "Real estate valuation & strategic development",
        description:
          "We assess each property’s condition, market position, and potential, then shape a practical development plan to strengthen its long-term value.",
      },
      {
        title: "Predictive maintenance",
        description:
          "We monitor building needs, plan maintenance ahead, and coordinate timely interventions to reduce disruption and protect your property over time.",
      },
      {
        title: "Financial clarity & control",
        description:
          "Clear budgets, dependable reporting, and ongoing oversight help you understand costs, track performance, and make informed decisions.",
      },
      {
        title: "Personal service & reliability",
        description:
          "A dedicated point of contact keeps communication direct, follows up on open tasks, and coordinates the right support for owners and tenants.",
      },
    ],
    steps: [
      {
        title: "Analysis",
        text: "We review property data, tenancy, and current operations to identify risks, opportunities, and operational gaps.",
      },
      {
        title: "Proposal",
        text: "You receive a tailored service proposal with scope, pricing, KPIs, and a clear implementation plan.",
      },
      {
        title: "Transition",
        text: "We hand over documents, contacts, and operational access, then set up reporting, workflows, and launch readiness.",
      },
      {
        title: "Management",
        text: "You get regular updates, financial summaries, proactive issue resolution, and a dedicated contact person.",
      },
    ],
  },
  properties: {
    visible: false,
    headingTop: "Featured",
    headingEmphasis: "properties",
    intro:
      "Explore a selection of properties, with key details and investment information at a glance.",
    viewAllLabel: "View all properties",
    bottomNote: "Selected properties",
    bookNowLabel: "Book now",
    brochureLabel: "Download brochure",
    illustrativeBadge: "Illustrative listing",
    illustrativeNoteLine1: "Illustrative property.",
    illustrativeNoteLine2: "No investment figures provided.",
    items: [
      {
        name: "Azura Villa",
        location: "Greece / Cyclades / Mykonos",
        image: "/images/property-azura.jpg",
        imageCrop: "azura",
        description:
          "More than a residence: a curated living concept with private concierge, peaceful courtyards, and custom interiors for daily life.",
        specs: ["650 m²", "2 floors", "8 beds", "2 baths"],
        figures: [
          ["Invest", "$7,000"],
          ["IRR", "10%"],
          ["Return", "$11,275"],
        ],
      },
      {
        name: "Serenity Harbor",
        location: "Italy / Tuscany / Siena",
        image: "/images/property-azura.jpg",
        imageCrop: "serenity",
        description:
          "A tranquil retreat among rolling hills, with lush gardens, a pool, and countryside views, ideal for relaxation and events.",
        specs: ["550 m²", "3 floors", "8 beds", "3 baths"],
        figures: [
          ["Acquire", "$9,500"],
          ["IRR", "12%"],
          ["Return", "$14,500"],
        ],
      },
      {
        name: "Lisbon Miradouro",
        location: "Portugal / Lisbon / Alfama",
        image: "/images/property-lisbon.png",
        imageCrop: "lisbon",
        description:
          "A multi-floor residence with panoramic city views, contemporary finishes, and excellent access to Lisbon's cultural district.",
        specs: ["420 m²", "2 floors", "6 beds", "2 baths"],
        illustrative: true,
      },
    ],
  },
  partners: {
    headingTop: "Partners & Memberships",
    headingEmphasis: "",
    description:
      "A network of specialists across energy, building services and property operations.",
    carouselAriaLabel: "Partner and membership logos",
  },
  testimonials: {
    visible: false,
    headingTop: "Testimonials",
    headingEmphasis: "Client stories",
    disclaimer:
      "Sample testimonials for illustration only. Actual endorsements, results, and property outcomes are confirmed during review.",
    items: [
      {
        name: "Anna Peters",
        role: "Property Owner · Apartment building",
        image: "/images/portrait-anna.png",
        quote:
          "The onboarding was clear, reporting is easy to follow, and the team helped us improve operational visibility from day one.",
      },
      {
        name: "Marcus Klein",
        role: "WEG Administrator · Mixed-use complex",
        image: "/images/portrait-marcus.png",
        quote:
          "The team helped us structure maintenance planning, communication, and budgeting in a way that made sense for our community.",
      },
      {
        name: "Sofia Lopez",
        role: "Tenant · Residential portfolio",
        image: "/images/portrait-sofia.png",
        quote:
          "Response times are fast, and the team explains every step clearly, which makes a big difference for day-to-day issues.",
      },
    ],
    caseStudy: {
      title: "Mini case study",
      description:
        "Illustrative before-and-after example for editorial layout only. Actual outcomes depend on property condition, scope, and market context.",
      beforeCaption: "Before · An ageing exterior and underused outdoor space.",
      afterCaption:
        "After · A refreshed facade, roof solar and native planting.",
      beforeAlt: "Illustrative residence before renovation",
      afterAlt: "Illustrative residence after renovation",
    },
  },
  sustainability: {
    headingTop: "Sustainability",
    headingEmphasis: "for lasting value",
    intro:
      "Thoughtful property care connects long-term value with more efficient buildings, durable materials and healthier places to live.",
    imageAlt: "Energy-conscious residential renovation",
    imageCaption: "Illustrative architecture · energy-conscious renovation",
    label: "RESPONSIBLE PROPERTY CARE",
    closingNote:
      "A considered approach, tailored to the building—not one-size-fits-all promises.",
    priorities: [
      {
        title: "Energy-conscious operations",
        text: "Review consumption and identify practical opportunities in heating, lighting and day-to-day building operations.",
      },
      {
        title: "Smarter modernisation",
        text: "Prioritise durable materials, thoughtful maintenance and upgrades aligned with each property’s condition.",
      },
      {
        title: "Long-term resilience",
        text: "Plan for green spaces, water-conscious upkeep and lasting comfort for residents and owners.",
      },
    ],
  },
  faq: {
    heading: "Frequently Asked Questions",
    intro:
      "Common questions about partnership, costs, timelines, geographic coverage, and operational support. Final details are confirmed during enquiry.",
    items: [
      {
        question:
          "How do I change the administrator or contact person for my property?",
        answer:
          "We can update the primary contact, access permissions, and communication preferences after a brief review of the property details and ownership structure.",
      },
      {
        question:
          "What are the typical costs for property management services?",
        answer:
          "Costs depend on the property, scope of services, and portfolio size. We confirm a tailored proposal after reviewing your requirements.",
      },
      {
        question: "How long does the onboarding process usually take?",
        answer:
          "The timeline depends on the property and the handover materials. We agree on clear milestones during the initial review.",
      },
      {
        question:
          "Do you support properties outside your current core markets?",
        answer:
          "Share the property location with us and our team will confirm the available local coverage and specialist network.",
      },
      {
        question: "Can I request a custom service proposal for my portfolio?",
        answer:
          "Yes. Use the Contact Us page to tell us about your property and the service scope you need.",
      },
      {
        question: "How do you handle urgent maintenance or technical issues?",
        answer:
          "We coordinate urgent requests with the relevant building specialists and keep the responsible contact informed.",
      },
      {
        question: "Are financial reports and KPIs available digitally?",
        answer:
          "Financial summaries and agreed performance indicators are included in the reporting setup for each mandate.",
      },
    ],
  },
  journal: {
    headingTop: "Perspectives",
    headingEmphasis: "from the journal",
    intro:
      "Ideas, regulatory updates, and practical perspectives on property management and long-term asset value.",
    viewAllLabel: "View all articles",
    readArticleLabel: "Read article",
    minReadLabel: "5 min read",
  },
  contact: {
    headingTop: "Contact",
    headingEmphasis: "Get in touch",
    disclaimer:
      "Have a question? Send us a message and our team will get back to you.",
    formIntro:
      "Tell us about your property and what you need. Our team will review your enquiry and get back to you.",
    detailsTitle: "Contact details",
    phoneLabel: "Phone",
    phoneValue: "+49 30-23593605",
    emailLabel: "Email",
    emailValue: "info@elovate-immobilien.de",
    addressLabel: "Address",
    addressLine1: "Kurfürstendamm 96",
    addressLine2: "10709 Berlin, Germany",
    hoursLabel: "Business hours",
    hoursValue:
      "Our hotline is available on Tuesdays from 09:00 to 17:00 and Thursdays from 09:00 to 17:00 at +49 30-23593605.",
    mapAlt: "Illustrative service area map",
    emergencyTitle: "Emergency contact",
    emergencyDescription:
      "Dedicated urgent support is available for existing customers. Please use the placeholder emergency number below only for illustration.",
    emergencyNumberPrefix: "Emergency number:",
    emergencyNumberValue: "[Emergency number]",
    quickForm: {
      title: "Leave a message, we'll get back to you!",
      nameLabel: "Name",
      emailLabel: "Email",
      messageLabel: "Message",
      messagePlaceholder: "How can we help?",
      submitLabel: "Send",
      submittingLabel: "Sending...",
      submissionSuccessMessage: "Thank you. Your message has been sent.",
      submissionErrorMessage:
        "We could not send your message. Please try again or email us directly.",
      privacyNote: "Please see our",
      privacyLinkLabel: "Privacy Policy",
    },
    form: {
      title: "Request a proposal",
      personalInformationLegend: "Personal information *",
      firstNameLabel: "First name",
      familyNameLabel: "Family name",
      countryCodeLabel: "Country code",
      countryCodes: [
        { label: "Germany (+49)", value: "+49" },
        { label: "Austria (+43)", value: "+43" },
        { label: "Switzerland (+41)", value: "+41" },
        { label: "United Kingdom (+44)", value: "+44" },
        { label: "United States (+1)", value: "+1" },
      ],
      phoneNumberLabel: "Phone number",
      emailLabel: "Email",
      iamLabel: "I am...",
      iamPlaceholder: "Choose an option",
      iamOptions: [
        "I am...",
        "I am a property owner",
        "I am a member of the advisory board",
        "I represent a family office",
        "I am an authorized representative",
        "Other option(s)",
      ],
      propertyDetailsLegend: "Property details *",
      streetLabel: "Street",
      houseNumberLabel: "House number",
      postalCodeLabel: "Post code",
      questionLabel: "Question for...",
      questionPlaceholder: "Choose an option",
      questionOptions: [
        "Choose an option",
        "Rental property",
        "Condominium owners' association (WEG)",
        "Individual property management (SEV)",
        "Trust administration (e.g. GbR and others)",
        "Other option(s)",
      ],
      propertyTypeLabel: "Property type",
      propertyTypePlaceholder: "Choose an option",
      propertyTypes: [
        "Choose an option",
        "Apartments",
        "Commercial property",
        "Mixed-use property",
        "Plot of land / Lot",
        "Street",
        "Garden",
        "Shopping centers",
        "Medical center / Doctors' office building",
        "Parking spaces / Underground garage (UG)",
        "Other",
        "Other option(s)",
      ],
      numberOfUnitsLegend: "Number of units",
      apartmentsLabel: "Number of apartments",
      commercialUnitsLabel: "Number of commercial units",
      parkingSpacesLabel: "Number of parking spaces / underground garage (UG)",
      gardensLabel: "Number of gardens",
      cityLabel: "City",
      heritageProtectedLabel: "Heritage-protected *",
      yesLabel: "Yes",
      noLabel: "No",
      expectedStartLabel: "Expected start of administration",
      concernsLabel: "Requests / concerns / special features",
      concernsPlaceholder: "Tell us more...",
      consentText:
        "I agree to be contacted about the proposal and understand that actual costs and timelines are confirmed during review.",
      submitLabel: "Submit proposal request",
      submittingLabel: "Sending...",
      submissionSuccessMessage:
        "Thank you. Your proposal request has been sent.",
      submissionErrorMessage:
        "We could not confirm your request. Please try again or contact us directly.",
    },
  },
  blog: {
    eyebrow: "THE ELOVATE JOURNAL",
    heroTitleTop: "Perspectives on property,",
    heroTitleEmphasis: "for lasting value.",
    heroCopy:
      "Ideas, expertise and considered perspectives on property management, investment and the places we call home.",
    featuredTag: "FEATURED ARTICLE",
    readStoryLabel: "Read the story",
    latestTitle: "Latest perspectives",
    articlesSingularLabel: "ARTICLE",
    articlesPluralLabel: "ARTICLES",
    allArticlesLabel: "All articles",
    readArticleLabel: "Read article",
    emptyCategory: "No articles found in this category.",
    emptyHero: "No articles published yet. Check back soon.",
    nextLabel: "Next",
    newsletterHeadingTop: "Fresh perspectives,",
    newsletterHeadingEmphasis: "straight to your inbox.",
    newsletterCopy:
      "A considered take on property. Occasional updates from Elovate.",
    newsletterPlaceholder: "Your email address",
    newsletterSubscribe: "Subscribe",
    newsletterSuccess: "Thank you for subscribing. We'll be in touch soon.",
    newsletterDisclaimer: "By subscribing you agree to our Privacy Policy.",
    backToJournal: "← Back to Journal",
    backToHome: "← Back to Home",
    byPrefix: "By",
    minReadSuffix: "5 min read",
    coverCaption:
      "A considered management plan brings clarity to maintenance, operations, and long-term value.",
    ctaTitle: "Thinking about your property’s next chapter?",
    ctaCopy:
      "Our team can review your property data and propose an operational plan for management, renovation or transition.",
    ctaLink: "Talk to our team",
    shareLabel: "Share this article",
    moreTitle: "More perspectives",
    viewAllArticles: "View all articles",
    loadingJournal: "Loading journal...",
    loadingArticle: "Loading article...",
    loadingPage: "Loading page...",
    pageLabel: "PAGE",
  },
  footer: {
    menuHeading: "Menu",
    socialHeading: "Social",
    contactHeading: "Contact",
    phoneLabel: "Phone",
    emailLabel: "Email",
    addressLabel: "Address",
    hoursLabel: "Business hours",
    copyrightSuffix: "All rights reserved.",
  },
  header: {
    navAriaLabel: "Main navigation",
    openNavLabel: "Open navigation",
    closeNavLabel: "Close navigation",
    selectedLanguagePrefix: "Selected language:",
  },
  about: {
    eyebrow: "HOME / ABOUT US",
    heroTitleTop: "25 years of perspective.",
    heroTitleEmphasis: "A lasting commitment.",
    heroCopy:
      "With a long-standing record in property management, we combine deep experience, personal service, and responsible decisions for lasting value.",
    heroImageAlt: "Contemporary architectural residential property at dusk",
    heroImageCaption:
      "Elovate Immobilien · built on 25 years of real estate insight.",
    historyHeadingTop: "Our history",
    historyHeadingEmphasis: "Built on experience. Focused on tomorrow.",
    historyYears: "25",
    historyYearsLabel: "Years of perspective",
    historySubheading: "A legacy of looking ahead",
    historyParagraph1:
      "For 25 years, the real estate environment has changed, while one thing has remained constant: properties perform best when they are cared for with clarity, personal responsibility, and a long-term horizon.",
    historyParagraph2:
      "That perspective still guides the way we care for buildings, support owners, and work with residents today. We bring continuity to day-to-day management while keeping an eye on the opportunities ahead.",
    historyQuote: "Experience that informs every decision.",
    guidesHeading: "What guides us",
    guides: [
      {
        title: "Personal responsibility",
        text: "We take ownership of every detail, ensuring clear communication and reliable follow-through.",
      },
      {
        title: "Clarity at every step",
        text: "Transparent reporting, structured processes, and dependable oversight give you confidence.",
      },
      {
        title: "Long-term thinking",
        text: "Thoughtful maintenance and strategic care protect your asset and build lasting value.",
      },
    ],
    peopleHeadingTop: "People behind the properties",
    peopleHeadingEmphasis: "Personal service starts with people.",
    teamHeading: "Our leadership",
    teamMembers: [
      {
        name: "Katharina Prahm",
        role: "Chief Executive Officer (CEO)",
        bio: "Over 25 years of experience in condominium (WEG) property management and five years as Managing Director. Her focus areas include corporate leadership, property management, and long-term strategic direction.",
        linkedinUrl: "https://www.linkedin.com/in/katharina-prahm-723a6238b/",
      },
      {
        name: "Marko Witt",
        role: "Chief Operating Officer (COO)",
        bio: "15 years of experience in strategic real estate management, focusing on asset management, project development, team leadership, and building and advancing operational corporate structures.",
        linkedinUrl: "https://www.linkedin.com/in/marko-witt/",
      },
      {
        name: "Mateus Witt",
        role: "IT Coordinator",
        bio: "Four years of experience in IT coordination, focusing on digitalization, optimizing digital business processes, and advancing technological infrastructure.",
        linkedinUrl: "https://www.linkedin.com/in/akamateus/",
      },
    ],
    peopleIntro:
      "Property management is a people business. Our approach is built on regular interaction, clear accountability, and a team that cares as much about the building as the people inside it.",
    peopleSubheading: "Meet the team",
    peopleBody:
      "The people behind our work bring experience across operations, technical oversight, administration, and resident service—working together under one roof.",
    teamCardEyebrow: "TEAM SPOTLIGHT",
    teamCardTitleTop: "A space for",
    teamCardTitleEmphasis: "the real team.",
    teamCardNote:
      "Dedicated specialists across property care, maintenance, and owner support.",
    teamCardCaption:
      "Team portraits and leadership profiles can be integrated cleanly via WordPress.",
    credentialsHeadingTop: "Credentials & memberships",
    credentialsHeadingEmphasis: "Trust, with the details to support it.",
    credentialsIntro:
      "Our standards are backed by recognised qualifications, structured processes, and professional affiliations.",
    credentials: [
      {
        title: "Certifications",
        text: "Qualified management and continuing professional education ensure compliance with current residential and commercial standards.",
        footnote: "Confirmed in final documentation",
      },
      {
        title: "Professional memberships",
        text: "Active participation in regional and national industry associations keeps our standards aligned with evolving best practices.",
        footnote: "Confirmed in final documentation",
      },
    ],
    partnersHeadingTop: "Partners & Memberships",
    partnersHeadingEmphasis: "",
    partnersIntro:
      "A curated network of specialists across energy, building services, and property operations—working together for long-term performance.",
    partnerCards: [
      {
        title: "Energy & efficiency",
        subtitle: "Building consumption & retrofit specialists",
      },
      {
        title: "Building services",
        subtitle: "Technical oversight & preventative upkeep",
      },
      {
        title: "Property operations",
        subtitle: "Legal, insurance & administrative support",
      },
    ],
    ctaTitleTop: "Let’s look ahead,",
    ctaTitleEmphasis: "together.",
    ctaCopy: "Talk to our team about your property.",
    ctaButton: "Contact us",
    loadingAbout: "Loading about us...",
  },
};

const DE_CONTENT: HomeContentData = {
  hero: {
    titlePrefix: "Strategisches Management",
    titleEmphasis: "für maximale Rendite.",
    description:
      "Über klassische Hausverwaltung hinaus schaffen wir nachhaltigen Mehrwert für Ihre Immobilien. Von gezielten Modernisierungen und Energieeffizienz-Maßnahmen bis hin zur strategischen Marktpositionierung sichern wir maximale Erträge und langfristige Wertsteigerung.",
    primaryCta: "Individuelles Angebot anfordern",
    secondaryCta: "Unsere Leistungen entdecken",
    scrollLabel: "Zu den Kennzahlen scrollen",
  },
  numbers: {
    headingTop: "Ihre Immobilien in besten händen",
    headingEmphasis: "Gemeinsam Werte entwickeln.",
    introParagraph1:
      "Jede Immobilie ist einzigartig. Deshalb entwickeln wir gemeinsam mit Ihnen individuelle Strategien, um die Potenziale Ihrer Immobilien zu erkennen, gezielt auszuschöpfen und langfristig zu sichern.",
    introParagraph2:
      "Wir verstehen uns nicht nur als Ihre Verwaltung, sondern als langfristiger Partner an Ihrer Seite.",
    metrics: [
      {
        label: "Gesamtrendite",
        value: "19%",
        bars: [10, 18, 14, 22, 28, 32, 26, 36, 42, 48],
      },
      {
        label: "Kumulierter Netto-Cashflow",
        value: "$820,000",
        bars: [20, 28, 16, 32, 24, 36, 28, 40, 44, 48],
      },
      {
        label: "Durchschnittliche IRR",
        value: "14%",
        bars: [16, 24, 12, 20, 30, 22, 36, 40, 44, 48],
      },
    ],
    cards: [
      {
        title: "Vertrauen",
        text: "Persönliche Betreuung und partnerschaftlicher Austausch – für Mieter und Eigentümer auf Augenhöhe.",
        icon: "trust",
      },
      {
        title: "Weitblick",
        text: "Individuelle Strategien für die nachhaltige Entwicklung Ihres Immobilienportfolios.",
        icon: "foresight",
      },
      {
        title: "Verantwortung",
        text: "Proaktiver Umgang, transparente Prozesse und langfristiger Werterhalt.",
        icon: "responsibility",
      },
    ],
    source: "Quelle: Interne Daten.",
  },
  services: {
    headingTop: "Maximieren Sie den",
    headingEmphasis: "Wert Ihrer Immobilie",
    intro:
      "Wir übernehmen alle Bereiche der Immobilienverwaltung – von der WEG- und Mietverwaltung bis hin zur technischen Betreuung.",
    imageAlt: "Moderne Wohnarchitektur",
    ctaLabel: "Beratung vereinbaren",
    selectorAriaLabel: "Unsere Leistungen",
    howItWorksTitle: "So funktioniert es",
    stepLabel: "Schritt",
    options: [
      {
        title: "Ganzheitliche Immobilienverwaltung",
        description:
          "Wir kümmern uns um sämtliche Aspekte der Verwaltung – von der WEG- und Sondereigentumsverwaltung bis zum technischen Gebäudemanagement. Mit klaren Prozessen, digitaler Transparenz und unserem starken Netzwerk sichern wir Werterhalt, Effizienz und zufriedene Eigentümer wie Mieter.",
      },
      {
        title: "Immobilienbewertung & strategische Entwicklung",
        description:
          "Wir analysieren Zustand, Marktposition und Potenzial jeder Immobilie und entwickeln darauf aufbauend einen praxisnahen Fahrplan zur nachhaltigen Wertsteigerung.",
      },
      {
        title: "Vorausschauende Instandhaltung",
        description:
          "Wir behalten den technischen Zustand im Blick, planen Wartungen frühzeitig und koordinieren Maßnahmen rechtzeitig, um Ausfälle zu vermeiden und die Substanz dauerhaft zu schützen.",
      },
      {
        title: "Finanzielle Klarheit & Kontrolle",
        description:
          "Transparente Wirtschaftspläne, verlässliches Reporting und laufendes Controlling geben Ihnen volle Übersicht über Kosten, Erträge und fundierte Entscheidungen.",
      },
      {
        title: "Persönlicher Service & Verlässlichkeit",
        description:
          "Ein fester Ansprechpartner sorgt für direkte Kommunikation, verfolgt offene Vorgänge konsequent und koordiniert die passende Unterstützung für Eigentümer und Mieter.",
      },
    ],
    steps: [
      {
        title: "Analyse",
        text: "Wir prüfen Objektdaten, Mietverhältnisse und laufende Prozesse, um Risiken, Potenziale und Optimierungsbedarf zu erkennen.",
      },
      {
        title: "Angebot",
        text: "Sie erhalten ein maßgeschneidertes Leistungskonzept mit klarem Umfang, transparenten Konditionen, KPIs und Umsetzungsplan.",
      },
      {
        title: "Übergabe",
        text: "Wir übernehmen Unterlagen, Kontakte und Zugänge strukturiert und richten Reporting, Workflows und Kommunikation nahtlos ein.",
      },
      {
        title: "Verwaltung",
        text: "Sie profitieren von regelmäßigen Updates, Finanzberichten, vorausschauender Problemlösung und Ihrem festen Ansprechpartner.",
      },
    ],
  },
  properties: {
    visible: false,
    headingTop: "Ausgewählte",
    headingEmphasis: "Objekte",
    intro:
      "Entdecken Sie eine Auswahl an Immobilien mit wichtigen Eckdaten und Investment-Informationen auf einen Blick.",
    viewAllLabel: "Alle Objekte ansehen",
    bottomNote: "Ausgewählte Immobilien",
    bookNowLabel: "Jetzt anfragen",
    brochureLabel: "Exposé herunterladen",
    illustrativeBadge: "Beispielobjekt",
    illustrativeNoteLine1: "Beispielobjekt.",
    illustrativeNoteLine2: "Keine Investmentdaten hinterlegt.",
    items: [
      {
        name: "Azura Villa",
        location: "Griechenland / Kykladen / Mykonos",
        image: "/images/property-azura.jpg",
        imageCrop: "azura",
        description:
          "Mehr als eine Residenz: ein kuratiertes Wohnkonzept mit privatem Concierge, ruhigen Innenhöfen und maßgeschneidertem Interieur.",
        specs: ["650 m²", "2 Etagen", "8 Zimmer", "2 Bäder"],
        figures: [
          ["Invest", "$7,000"],
          ["IRR", "10%"],
          ["Rendite", "$11,275"],
        ],
      },
      {
        name: "Serenity Harbor",
        location: "Italien / Toskana / Siena",
        image: "/images/property-azura.jpg",
        imageCrop: "serenity",
        description:
          "Ein ruhiger Rückzugsort inmitten sanfter Hügel mit weitläufigen Gärten, Pool und Panoramablick – ideal für Erholung und Events.",
        specs: ["550 m²", "3 Etagen", "8 Zimmer", "3 Bäder"],
        figures: [
          ["Erwerb", "$9,500"],
          ["IRR", "12%"],
          ["Rendite", "$14,500"],
        ],
      },
      {
        name: "Lisbon Miradouro",
        location: "Portugal / Lissabon / Alfama",
        image: "/images/property-lisbon.png",
        imageCrop: "lisbon",
        description:
          "Eine mehrgeschossige Residenz mit Panoramablick über die Stadt, moderner Ausstattung und bester Anbindung an das Kulturviertel.",
        specs: ["420 m²", "2 Etagen", "6 Zimmer", "2 Bäder"],
        illustrative: true,
      },
    ],
  },
  partners: {
    headingTop: "Partner & Mitgliedschaften",
    headingEmphasis: "",
    description:
      "Ein starkes Netzwerk aus Spezialisten für Energie, Gebäudetechnik und operativen Immobilienbetrieb.",
    carouselAriaLabel: "Partner- und Mitgliedschaftslogos",
  },
  testimonials: {
    visible: false,
    headingTop: "Referenzen",
    headingEmphasis: "Kundenstimmen",
    disclaimer:
      "Beispielhafte Kundenstimmen zur Illustration. Konkrete Referenzen, Ergebnisse und Objektdaten bestätigen wir im persönlichen Gespräch.",
    items: [
      {
        name: "Anna Peters",
        role: "Eigentümerin · Mehrfamilienhaus",
        image: "/images/portrait-anna.png",
        quote:
          "Die Übernahme war klar strukturiert, das Reporting ist leicht verständlich und wir hatten vom ersten Tag an volle Transparenz im Betrieb.",
      },
      {
        name: "Marcus Klein",
        role: "WEG-Beirat · Wohn- und Geschäftshaus",
        image: "/images/portrait-marcus.png",
        quote:
          "Das Team hat uns geholfen, Instandhaltungsplanung, Kommunikation und Budgetierung sinnvoll für unsere Eigentümergemeinschaft aufzustellen.",
      },
      {
        name: "Sofia Lopez",
        role: "Mieterin · Wohnungsbestand",
        image: "/images/portrait-sofia.png",
        quote:
          "Die Reaktionszeiten sind schnell und jeder Schritt wird verständlich erklärt – das macht im Alltag einen großen Unterschied.",
      },
    ],
    caseStudy: {
      title: "Mini-Fallstudie",
      description:
        "Beispielhafte Vorher-Nachher-Darstellung zu Illustrationszwecken. Tatsächliche Ergebnisse hängen von Objektzustand, Umfang und Marktlage ab.",
      beforeCaption:
        "Vorher · In die Jahre gekommene Fassade und ungenutzter Außenbereich.",
      afterCaption:
        "Nachher · Aufgewertete Fassade, Solardach und standortgerechte Begrünung.",
      beforeAlt: "Beispielimmobilie vor der Sanierung",
      afterAlt: "Beispielimmobilie nach der Sanierung",
    },
  },
  sustainability: {
    headingTop: "Nachhaltigkeit",
    headingEmphasis: "für bleibenden Wert",
    intro:
      "Vorausschauende Objektbetreuung verbindet langfristige Wertstabilität mit energieeffizienten Gebäuden, langlebigen Materialien und gesunden Lebensräumen.",
    imageAlt: "Energiebewusste Wohnhaus-Sanierung",
    imageCaption: "Beispielarchitektur · energiebewusste Sanierung",
    label: "VERANTWORTUNGSVOLLE BETREUUNG",
    closingNote:
      "Ein durchdachter Ansatz, individuell auf das Gebäude abgestimmt – keine Standardversprechen.",
    priorities: [
      {
        title: "Energiebewusster Betrieb",
        text: "Verbrauchswerte analysieren und praktische Einsparpotenziale bei Heizung, Beleuchtung und im laufenden Gebäudebetrieb nutzen.",
      },
      {
        title: "Gezielte Modernisierung",
        text: "Langlebige Materialien, planvolle Instandhaltung und sinnvolle Upgrades passend zum Zustand jeder Immobilie priorisieren.",
      },
      {
        title: "Langfristige Resilienz",
        text: "Grünflächen, wassersparende Pflege und dauerhaften Wohnkomfort für Eigentümer und Bewohner vorausschauend sichern.",
      },
    ],
  },
  faq: {
    heading: "Häufig gestellte Fragen",
    intro:
      "Antworten auf häufige Fragen zu Zusammenarbeit, Kosten, Zeitplänen, regionaler Abdeckung und Betreuung. Details klären wir individuell im Erstgespräch.",
    items: [
      {
        question:
          "Wie kann ich den Verwalter oder Ansprechpartner für meine Immobilie wechseln?",
        answer:
          "Nach einer kurzen Prüfung der Objektunterlagen und Eigentümerstruktur übernehmen wir den Wechsel inklusive Vollmachten, Kommunikation und Datenübergabe strukturiert.",
      },
      {
        question:
          "Welche Kosten fallen typischerweise für die Immobilienverwaltung an?",
        answer:
          "Die Vergütung richtet sich nach Objekttyp, Leistungsumfang und Portfoliogröße. Nach Prüfung Ihrer Anforderungen erhalten Sie ein transparentes Angebot.",
      },
      {
        question: "Wie lange dauert der Onboarding-Prozess in der Regel?",
        answer:
          "Die Dauer hängt vom Objektumfang und den vorhandenen Übergabeunterlagen ab. Im Erstgespräch legen wir gemeinsam verbindliche Meilensteine fest.",
      },
      {
        question:
          "Betreuen Sie auch Objekte außerhalb Ihrer aktuellen Kernregionen?",
        answer:
          "Teilen Sie uns gerne den Standort Ihrer Immobilie mit – wir prüfen umgehend die verfügbare Abdeckung sowie unser lokales Partnernetzwerk.",
      },
      {
        question:
          "Kann ich ein individuelles Leistungspaket für mein Portfolio anfragen?",
        answer:
          "Ja. Nutzen Sie die Kontaktseite, um uns Ihr Objekt und den gewünschten Betreuungsumfang zu beschreiben.",
      },
      {
        question:
          "Wie gehen Sie mit dringenden Reparaturen oder technischen Notfällen um?",
        answer:
          "Dringende Meldungen koordinieren wir direkt mit qualifizierten Fachbetrieben und halten den zuständigen Ansprechpartner laufend auf dem Stand.",
      },
      {
        question: "Stehen Finanzberichte und Kennzahlen digital zur Verfügung?",
        answer:
          "Ja, digitale Auswertungen, Finanzübersichten und vereinbarte KPIs sind fester Bestandteil jedes Verwaltungsmandats.",
      },
    ],
  },
  journal: {
    headingTop: "Perspektiven",
    headingEmphasis: "aus dem Journal",
    intro:
      "Analysen, rechtliche Entwicklungen und praxisnahe Einblicke rund um Immobilienverwaltung und nachhaltige Wertentwicklung.",
    viewAllLabel: "Alle Beiträge ansehen",
    readArticleLabel: "Beitrag lesen",
    minReadLabel: "5 Min. Lesezeit",
  },
  contact: {
    headingTop: "Kontakt",
    headingEmphasis: "Sprechen Sie mit uns",
    disclaimer:
      "Sie haben eine Frage? Schreiben Sie uns und unser Team meldet sich bei Ihnen.",
    formIntro:
      "Erzählen Sie uns von Ihrer Immobilie und Ihrem Anliegen. Unser Team prüft Ihre Anfrage und meldet sich bei Ihnen.",
    detailsTitle: "Kontaktdaten",
    phoneLabel: "Telefon",
    phoneValue: "+49 30-23593605",
    emailLabel: "E-Mail",
    emailValue: "info@elovate-immobilien.de",
    addressLabel: "Adresse",
    addressLine1: "Kurfürstendamm 96",
    addressLine2: "10709 Berlin, Deutschland",
    hoursLabel: "Geschäftszeiten",
    hoursValue:
      "Unsere Hotline ist dienstags von 09:00 bis 17:00 Uhr und donnerstags von 09:00 bis 17:00 Uhr unter der Nummer +49 30-23593605 für Sie erreichbar.",
    mapAlt: "Beispielhafte Karte des Betreuungsgebiets",
    emergencyTitle: "Notfallkontakt",
    emergencyDescription:
      "Für bestehende Mandate steht eine dringende Erreichbarkeit bei technischen Notfällen bereit. Die folgende Nummer dient nur als Platzhalter.",
    emergencyNumberPrefix: "Notfallnummer:",
    emergencyNumberValue: "[Notfallnummer]",
    quickForm: {
      title: "Schreiben Sie uns",
      nameLabel: "Name",
      emailLabel: "E-Mail",
      messageLabel: "Nachricht",
      messagePlaceholder: "Wie können wir Ihnen helfen?",
      submitLabel: "Nachricht senden",
      submittingLabel: "Wird gesendet...",
      submissionSuccessMessage: "Vielen Dank. Ihre Nachricht wurde gesendet.",
      submissionErrorMessage:
        "Ihre Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie uns direkt.",
      privacyNote: "Weitere Informationen finden Sie in unserer",
      privacyLinkLabel: "Datenschutzerklärung",
    },
    form: {
      title: "Angebots-Anfrage",
      personalInformationLegend: "Persönliche Angaben *",
      firstNameLabel: "Vorname",
      familyNameLabel: "Nachname",
      countryCodeLabel: "Ländervorwahl",
      countryCodes: [
        { label: "Deutschland (+49)", value: "+49" },
        { label: "Österreich (+43)", value: "+43" },
        { label: "Schweiz (+41)", value: "+41" },
        { label: "Vereinigtes Königreich (+44)", value: "+44" },
        { label: "Vereinigte Staaten (+1)", value: "+1" },
      ],
      phoneNumberLabel: "Telefonnummer",
      emailLabel: "E-Mail",
      iamLabel: "Ich bin...",
      iamPlaceholder: "Bitte auswählen",
      iamOptions: [
        "Ich bin...",
        "ich bin Eigentümer",
        "ich bin Verwaltungsbeirat",
        "ich bin Vertreter eines Family-Office",
        "ich bin bevollmächtigter Vertreter",
        "Andere Option(en)",
      ],
      propertyDetailsLegend: "Objektdaten *",
      streetLabel: "Straße",
      houseNumberLabel: "Hausnummer",
      postalCodeLabel: "Postleitzahl",
      questionLabel: "Anfrage für...",
      questionPlaceholder: "Wählen Sie eine Option",
      questionOptions: [
        "Wählen Sie eine Option",
        "Mietobjekt",
        "WEG (Wohnungseigentümergemeinschaft)",
        "SEV (Sondereigentumsverwaltung)",
        "Treuhandverwaltung (GbR u.a.)",
        "Andere Option(en)",
      ],
      propertyTypeLabel: "Objekt-Art",
      propertyTypePlaceholder: "Wählen Sie eine Option",
      propertyTypes: [
        "Wählen Sie eine Option",
        "Wohnungen",
        "Gewerbe",
        "Mischobjekt",
        "Grundstück",
        "Straße",
        "Garten",
        "Einkaufszentren",
        "Ärztehaus",
        "Stellplätze/Tiefgarage (TG)",
        "Sonstiges",
        "Andere Option(en)",
      ],
      numberOfUnitsLegend: "Anzahl der Einheiten",
      apartmentsLabel: "Anzahl der Wohnungen",
      commercialUnitsLabel: "Anzahl der Gewerbeeinheiten",
      parkingSpacesLabel: "Anzahl der Stellplätze / Tiefgaragenplätze (TG)",
      gardensLabel: "Anzahl der Gärten",
      cityLabel: "Stadt",
      heritageProtectedLabel: "Denkmalschutz *",
      yesLabel: "Ja",
      noLabel: "Nein",
      expectedStartLabel: "Gewünschter Beginn der Verwaltung",
      concernsLabel: "Wünsche / Anliegen / Besonderheiten",
      concernsPlaceholder: "Tell us more...",
      consentText:
        "Ich bin damit einverstanden, zur Angebotserstellung kontaktiert zu werden, und verstehe, dass finale Konditionen und Fristen im Gespräch bestätigt werden.",
      submitLabel: "Anfrage absenden",
      submittingLabel: "Wird gesendet...",
      submissionSuccessMessage:
        "Vielen Dank. Ihre Angebotsanfrage wurde gesendet.",
      submissionErrorMessage:
        "Ihre Anfrage konnte nicht bestätigt werden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt.",
    },
  },
  blog: {
    eyebrow: "DAS ELOVATE JOURNAL",
    heroTitleTop: "Perspektiven auf Immobilien,",
    heroTitleEmphasis: "für bleibenden Wert.",
    heroCopy:
      "Ideen, Fachwissen und fundierte Perspektiven zu Immobilienverwaltung, Investment und den Orten, die wir Zuhause nennen.",
    featuredTag: "TITELBEITRAG",
    readStoryLabel: "Beitrag lesen",
    latestTitle: "Aktuelle Perspektiven",
    articlesSingularLabel: "BEITRAG",
    articlesPluralLabel: "BEITRÄGE",
    allArticlesLabel: "Alle Beiträge",
    readArticleLabel: "Beitrag lesen",
    emptyCategory: "Keine Beiträge in dieser Kategorie gefunden.",
    emptyHero: "Derzeit sind noch keine Beiträge veröffentlicht.",
    nextLabel: "Weiter",
    newsletterHeadingTop: "Neue Perspektiven,",
    newsletterHeadingEmphasis: "direkt in Ihr Postfach.",
    newsletterCopy:
      "Fundierte Einblicke in den Immobilienmarkt. Gelegentliche Updates von Elovate.",
    newsletterPlaceholder: "Ihre E-Mail-Adresse",
    newsletterSubscribe: "Abonnieren",
    newsletterSuccess: "Vielen Dank für Ihre Anmeldung. Wir melden uns bald.",
    newsletterDisclaimer:
      "Mit der Anmeldung stimmen Sie unserer Datenschutzerklärung zu.",
    backToJournal: "← Zurück zum Journal",
    backToHome: "← Zurück zur Startseite",
    byPrefix: "Von",
    minReadSuffix: "5 Min. Lesezeit",
    coverCaption:
      "Ein durchdachtes Verwaltungskonzept schafft Klarheit für Instandhaltung, Betrieb und langfristige Wertentwicklung.",
    ctaTitle: "Planen Sie das nächste Kapitel Ihrer Immobilie?",
    ctaCopy:
      "Unser Team prüft gerne Ihre Objektdaten und erstellt einen strukturierten Plan für Verwaltung, Sanierung oder Übergabe.",
    ctaLink: "Mit unserem Team sprechen",
    shareLabel: "Beitrag teilen",
    moreTitle: "Weitere Perspektiven",
    viewAllArticles: "Alle Beiträge ansehen",
    loadingJournal: "Journal wird geladen...",
    loadingArticle: "Beitrag wird geladen...",
    loadingPage: "Seite wird geladen...",
    pageLabel: "SEITE",
  },
  footer: {
    menuHeading: "Menü",
    socialHeading: "Social",
    contactHeading: "Kontakt",
    phoneLabel: "Telefon",
    emailLabel: "E-Mail",
    addressLabel: "Adresse",
    hoursLabel: "Geschäftszeiten",
    copyrightSuffix: "Alle Rechte vorbehalten.",
  },
  header: {
    navAriaLabel: "Hauptnavigation",
    openNavLabel: "Navigation öffnen",
    closeNavLabel: "Navigation schließen",
    selectedLanguagePrefix: "Ausgewählte Sprache:",
  },
  about: {
    eyebrow: "STARTSEITE / ÜBER UNS",
    heroTitleTop: "25 Jahre Perspektive.",
    heroTitleEmphasis: "Ein bleibendes Versprechen.",
    heroCopy:
      "Mit langjähriger Erfahrung in der Immobilienverwaltung verbinden wir fundierte Expertise, persönlichen Service und verantwortungsvolle Entscheidungen für nachhaltige Werte.",
    heroImageAlt: "Moderne Wohnarchitektur in der Abenddämmerung",
    heroImageCaption:
      "Elovate Immobilien · aufgebaut auf 25 Jahren Immobilienexpertise.",
    historyHeadingTop: "Unsere Geschichte",
    historyHeadingEmphasis: "Aus Erfahrung gewachsen. Auf morgen ausgerichtet.",
    historyYears: "25",
    historyYearsLabel: "Jahre Perspektive",
    historySubheading: "Mit Weitblick gewachsen",
    historyParagraph1:
      "In 25 Jahren hat sich das Immobilienumfeld stetig gewandelt, doch eines ist gleich geblieben: Immobilien entwickeln sich dann am besten, wenn sie mit Klarheit, persönlicher Verantwortung und langfristigem Horizont betreut werden.",
    historyParagraph2:
      "Genau diese Haltung prägt bis heute unsere tägliche Arbeit für Gebäude, Eigentümer und Bewohner. Wir sichern Kontinuität im Alltag und behalten zugleich zukünftige Potenziale im Blick.",
    historyQuote: "Erfahrung, die jede Entscheidung trägt.",
    guidesHeading: "Was uns leitet",
    guides: [
      {
        title: "Persönliche Verantwortung",
        text: "Wir übernehmen Verantwortung bis ins Detail – mit klarer Kommunikation und verlässlicher Umsetzung.",
      },
      {
        title: "Klarheit in jedem Schritt",
        text: "Transparente Berichte, strukturierte Prozesse und verlässliche Kontrolle schaffen Sicherheit.",
      },
      {
        title: "Langfristiges Denken",
        text: "Vorausschauende Instandhaltung und strategische Pflege schützen Ihre Substanz und steigern dauerhaft den Wert.",
      },
    ],
    peopleHeadingTop: "Menschen hinter den Immobilien",
    peopleHeadingEmphasis: "Persönlicher Service beginnt mit Menschen.",
    teamHeading: "Unsere Geschäftsleitung",
    teamMembers: [
      {
        name: "Katharina Prahm",
        role: "Chief Executive Officer (CEO)",
        bio: "Über 25 Jahre Erfahrung in der WEG-Verwaltung und seit fünf Jahren als Geschäftsführerin tätig. Ihre Schwerpunkte liegen in der Unternehmensführung, der Immobilienverwaltung und der langfristigen strategischen Ausrichtung.",
        linkedinUrl: "https://www.linkedin.com/in/katharina-prahm-723a6238b/",
      },
      {
        name: "Marko Witt",
        role: "Chief Operating Officer (COO)",
        bio: "15 Jahre Erfahrung im strategischen Immobilienmanagement mit den Schwerpunkten Asset Management, Projektentwicklung, Führung von Teams sowie Aufbau und Weiterentwicklung operativer Unternehmensstrukturen.",
        linkedinUrl: "https://www.linkedin.com/in/marko-witt/",
      },
      {
        name: "Mateus Witt",
        role: "IT Coordinator",
        bio: "Vier Jahre Erfahrung in der IT-Koordination mit Fokus auf Digitalisierung, Optimierung digitaler Geschäftsprozesse und Weiterentwicklung der technologischen Infrastruktur.",
        linkedinUrl: "https://www.linkedin.com/in/akamateus/",
      },
    ],
    peopleIntro:
      "Immobilienverwaltung ist Vertrauenssache. Unser Ansatz basiert auf regelmäßigem Austausch, klarer Zuständigkeit und einem Team, dem Gebäude und Bewohner gleichermaßen am Herzen liegen.",
    peopleSubheading: "Unser Team",
    peopleBody:
      "Hinter unserer Arbeit stehen Spezialisten aus operativem Management, technischer Betreuung, Buchhaltung und Mieterservice – Hand in Hand unter einem Dach.",
    teamCardEyebrow: "TEAM-EINBLICK",
    teamCardTitleTop: "Ein Platz für",
    teamCardTitleEmphasis: "das echte Team.",
    teamCardNote:
      "Engagierte Fachleute für Objektbetreuung, Instandhaltung und Eigentümerservice.",
    teamCardCaption:
      "Teamporträts und Führungsprofile lassen sich direkt über WordPress pflegen.",
    credentialsHeadingTop: "Qualifikationen & Mitgliedschaften",
    credentialsHeadingEmphasis: "Vertrauen mit belastbarer Basis.",
    credentialsIntro:
      "Unsere Standards stützen sich auf anerkannte Qualifikationen, strukturierte Abläufe und fachliche Mitgliedschaften.",
    credentials: [
      {
        title: "Zertifizierungen",
        text: "Qualifizierte Verwaltung und gesetzlich verankerte Weiterbildung sichern höchste Standards im Wohn- und Gewerbebereich.",
        footnote: "Bestätigung in den finalen Unterlagen",
      },
      {
        title: "Mitgliedschaften in Fachverbänden",
        text: "Die aktive Einbindung in regionale und bundesweite Branchenverbände hält unsere Prozesse auf dem neuesten Stand.",
        footnote: "Bestätigung in den finalen Unterlagen",
      },
    ],
    partnersHeadingTop: "Partner & Mitgliedschaften",
    partnersHeadingEmphasis: "",
    partnersIntro:
      "Ein kuratiertes Netzwerk aus Spezialisten für Energie, Gebäudetechnik und Immobilienbetrieb – gemeinsam für langfristige Performance.",
    partnerCards: [
      {
        title: "Energie & Effizienz",
        subtitle: "Spezialisten für Verbrauch & Sanierung",
      },
      {
        title: "Gebäudetechnik",
        subtitle: "Technische Überwachung & Prävention",
      },
      {
        title: "Objektbetrieb",
        subtitle: "Rechtliche, versicherungs- & verwaltungsnahe Partner",
      },
    ],
    ctaTitleTop: "Blicken wir nach vorn,",
    ctaTitleEmphasis: "gemeinsam.",
    ctaCopy: "Sprechen Sie mit unserem Team über Ihre Immobilie.",
    ctaButton: "Kontakt aufnehmen",
    loadingAbout: "Über uns wird geladen...",
  },
};

export function getDefaultHomeContent(locale: Locale): HomeContentData {
  return locale === "de" ? DE_CONTENT : EN_CONTENT;
}
