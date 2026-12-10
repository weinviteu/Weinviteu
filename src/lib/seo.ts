import type { Template } from "./models";
import { getTemplatePricing } from "./template-pricing";
import { getTemplatePoster } from "./template-posters";
import { getTemplateTier, TIER_DETAILS } from "./template-tiers";

/** Canonical origin for links, sitemaps and share cards. Set SITE_URL to the live https domain in production. */
export const SITE_URL = (
  process.env.SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/+$/, "");

export const SITE_NAME = "WeInviteU";
/** Ways people type the brand: "We Invite You" in search should still find WeInviteU. */
export const SITE_ALTERNATE_NAMES = ["We Invite U", "We Invite You", "WeInviteYou", "Weinviteu"];

export const SITE_TAGLINE = "Making Every Invitation Special";

export const SITE_DESCRIPTION =
  "WeInviteU designs premium 3D digital invitations for weddings, engagements, birthdays, baby showers, naming ceremonies, griha pravesh, poojas, anniversaries and grand openings. Preview every design live, get it personalised with your names, photos, music, venue map and RSVP, and share one link on WhatsApp with unlimited guests — designs start from ₹1,999 + GST.";

export const SITE_KEYWORDS = [
  "digital invitation", "3D digital invitation", "e-invite", "online invitation card", "WhatsApp invitation",
  "digital wedding card", "birthday e-invite", "baby shower invitation",
  "naming ceremony invitation", "griha pravesh invitation", "housewarming invitation", "pooja invitation",
  "anniversary invitation", "grand opening invitation", "interactive invitation website", "WeInviteU", ...SITE_ALTERNATE_NAMES,
];

type OccasionCopy = { noun: string; keywords: string[]; title?: string; intro?: string };

/** Search phrases people actually use for each occasion, including Indian ceremony names, plus the intro on its occasion page. */
const OCCASION_SEO: Record<string, OccasionCopy> = {
  wedding: {
    noun: "wedding", title: "Wedding Invitations",
    keywords: ["wedding invitation", "digital wedding card", "marriage e-invite", "shaadi invitation", "WhatsApp wedding invite", "wedding invitation website"],
    intro: "Announce your big day with a 3D digital wedding invitation your guests will remember. Each design opens like a story, with your names, wedding date and muhurtham, venue map, photos and your favourite song, and every function from haldi and mehendi to the reception can live in one link that you share on WhatsApp with every guest.",
  },
  birthday: {
    noun: "birthday party", title: "Birthday Invitations",
    keywords: ["birthday invitation", "birthday e-invite", "digital birthday card", "kids birthday invitation", "1st birthday invitation"],
    intro: "From a first birthday to a milestone fiftieth, our 3D digital birthday invitations bring the party to every guest's phone. Add photos, the party theme, time, venue map and music, then share one link on WhatsApp so everyone knows when and where to celebrate.",
  },
  "baby shower": {
    noun: "baby shower", title: "Baby Shower Invitations",
    keywords: ["baby shower invitation", "seemantham invitation", "godh bharai invitation", "valaikappu invitation", "digital baby shower card"],
    intro: "Celebrate the mother-to-be with a gentle, joyful 3D digital invitation for a baby shower, seemantham, godh bharai or valaikappu. Personalise it with the parents' names, photos, date, venue and music, and share it with family near and far in a single WhatsApp link.",
  },
  "baby naming": {
    noun: "naming ceremony", title: "Naming Ceremony Invitations",
    keywords: ["naming ceremony invitation", "namakaran invitation", "barsala invitation", "cradle ceremony invitation", "baby naming e-invite"],
    intro: "Welcome your little one with a 3D digital invitation for the naming ceremony, namakaran, barsala or cradle ceremony. Share the baby's first photos, the muhurtham, venue and directions with everyone you love, all in one beautiful link.",
  },
  traditional: {
    noun: "traditional ceremony", title: "Griha Pravesh & Pooja Invitations",
    keywords: ["griha pravesh invitation", "gruhapravesam invitation", "housewarming invitation", "pooja invitation", "satyanarayan pooja invite"],
    intro: "Invite family and friends to your griha pravesh, housewarming, Satyanarayan pooja or any traditional ceremony with a 3D digital invitation rooted in tradition. Add the muhurtham, address with a map, photos and devotional music, and share it on WhatsApp with every guest.",
  },
  anniversary: {
    noun: "anniversary", title: "Anniversary Invitations",
    keywords: ["anniversary invitation", "wedding anniversary e-invite", "25th anniversary invitation", "silver jubilee invitation"],
    intro: "Mark years of togetherness with a 3D digital anniversary invitation, whether it's a first anniversary, a silver jubilee or a golden one. Tell your story with photos, music, the date and venue, and gather everyone with one link.",
  },
  corporate: {
    noun: "corporate event", title: "Corporate Event Invitations",
    keywords: ["corporate event invitation", "business event e-invite", "conference invitation", "product launch invitation"],
    intro: "Make a polished first impression with a 3D digital invitation for your conference, product launch, annual day or business event. Add your branding, agenda, venue map and timings, and send one link to every attendee.",
  },
  "opening ceremony": {
    noun: "grand opening", title: "Grand Opening Invitations",
    keywords: ["grand opening invitation", "shop opening invitation", "inauguration invitation", "showroom launch invite"],
    intro: "Open your new shop, showroom, office or restaurant in style with a 3D digital inauguration invitation. Share the date, time, address with a map and photos of your new space, and reach customers, partners and family with a single WhatsApp link.",
  },
};

function occasion(category?: string | null): OccasionCopy {
  const key = category?.trim().toLowerCase() || "";
  return OCCASION_SEO[key] ?? { noun: key || "celebration", keywords: [`${key || "event"} invitation`, `${key || "event"} e-invite`] };
}

/** Heading, title, description, intro and keywords for one occasion's landing page. */
export function occasionSeo(category: string, startingPrice: string) {
  const name = category.trim();
  const copy = occasion(name);
  const heading = copy.title ?? `${name} Invitations`;
  const intro = copy.intro ??
    `Celebrate your ${copy.noun} with a 3D digital invitation from ${SITE_NAME}. Preview every design live, then we personalise it with your names, date, venue, photos and music and send you one link to share on WhatsApp with unlimited guests.`;
  return {
    heading,
    title: `${heading} – 3D Digital ${name} E-Invites`,
    description: `Browse ${SITE_NAME}'s 3D digital ${copy.noun} invitations. Preview each design live, get it personalised with your names, photos, music and venue map, and share one link on WhatsApp with unlimited guests. From ${startingPrice} + GST, ready in 24–48 hours.`,
    intro,
    keywords: [...copy.keywords, `3D ${copy.noun} invitation`, `digital ${copy.noun} invitation`, SITE_NAME],
  };
}

export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

/** Title, description, keywords and share image for one template's detail page. */
export function templateSeo(template: Template) {
  const pricing = getTemplatePricing(template);
  const tier = TIER_DETAILS[getTemplateTier(template)];
  const { noun, keywords } = occasion(template.category);
  const title = `${template.title} – ${template.category} 3D Digital Invitation`;
  const description =
    `${template.title} is a ${tier.label.toLowerCase()} 3D digital ${noun} invitation by ${SITE_NAME}. ${tier.description} ` +
    `Preview it live, then we personalise the names, date, venue, photos and music and send you one link to share on WhatsApp with unlimited guests. Starts from ${pricing.price} + 18% GST, delivered in 24–48 hours.`;
  const poster = getTemplatePoster(template.filename);
  return {
    title, description, tier, pricing,
    image: poster ? absoluteUrl(poster) : undefined,
    keywords: [...keywords, `${tier.label.toLowerCase()} ${noun} invitation`, `${template.title} invitation`, "3D digital invitation", SITE_NAME],
  };
}

/** Render-safe JSON-LD: `<` is escaped so data can never close the script tag. */
export const jsonLdHtml = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: SITE_ALTERNATE_NAMES,
      url: SITE_URL,
      logo: absoluteUrl("/images/logo.png"),
      slogan: SITE_TAGLINE,
      description: SITE_DESCRIPTION,
      areaServed: "IN",
      sameAs: ["https://www.instagram.com/weinvite_u"],
      contactPoint: { "@type": "ContactPoint", contactType: "customer service", url: absoluteUrl("/contact"), areaServed: "IN" },
      parentOrganization: { "@type": "Organization", name: "RAKVIH Solutions Private Limited", url: "https://rakvih.in/" },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: SITE_ALTERNATE_NAMES,
      url: SITE_URL,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

/** A page's own openGraph replaces the layout's, so every page restates the site-wide fields. */
export const pageOpenGraph = (og: { url: string; title: string; description?: string; images?: string[] }) => ({
  type: "website" as const, siteName: SITE_NAME, locale: "en_IN", ...og,
});
