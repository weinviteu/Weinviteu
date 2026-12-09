import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";

import PageBanner from "@/components/PageBanner";
import TemplateCard from "@/components/TemplateCard";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { withBundledTemplates } from "@/lib/bundled-templates";
import type { Category } from "@/lib/models";
import { SITE_NAME, absoluteUrl, jsonLdHtml, occasionSeo, pageOpenGraph } from "@/lib/seo";
import { slugify } from "@/lib/slug";
import { supabase } from "@/lib/supabase";
import { getTemplatePoster } from "@/lib/template-posters";
import { DEFAULT_TEMPLATE_PRICE, getTemplatePricing } from "@/lib/template-pricing";
import { getTemplateTier, TEMPLATE_TIERS, TIER_DETAILS } from "@/lib/template-tiers";
import { categoryPath, templatePath } from "@/lib/template-url";
import { templateIsVisible } from "@/lib/template-visibility";

import catalogueStyles from "../../templates/templates.module.css";
import styles from "./occasion.module.css";

export const revalidate = 0;

interface PageProps {
  params: Promise<{ occasion: string }>;
}

/** One catalogue read shared by metadata and page: the occasion, its templates and the other occasions. */
const loadOccasion = cache(async (slug: string) => {
  const [categories, templates] = await Promise.all([
    supabase.from("categories").select("*").eq("is_active", true).order("display_order", { ascending: true }),
    supabase.from("templates").select("*").neq("enabled", false),
  ]);
  if (categories.error) throw categories.error;
  if (templates.error) throw templates.error;
  const active: Category[] = categories.data || [];
  const category = active.find(c => slugify(c.name) === slugify(slug));
  if (!category) return null;
  const visible = withBundledTemplates(templates.data || [], active).filter(t => templateIsVisible(t, active));
  const sameName = (name?: string | null) => name?.trim().toLowerCase() === category.name.trim().toLowerCase();
  const items = visible.filter(t => sameName(t.category));
  const prices = items.map(t => getTemplatePricing(t).numericPrice);
  const startingPrice = `₹${(prices.length ? Math.min(...prices) : Number(DEFAULT_TEMPLATE_PRICE)).toLocaleString("en-IN")}`;
  // Only link to occasions that have designs to show.
  const others = active.filter(c => !sameName(c.name) && visible.some(t => t.category?.trim().toLowerCase() === c.name.trim().toLowerCase()));
  return { name: category.name.trim(), items, startingPrice, others, seo: occasionSeo(category.name, startingPrice) };
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const data = await loadOccasion((await params).occasion);
  if (!data) return { title: "Occasion Not Found", robots: { index: false, follow: true } };
  const path = categoryPath(data.name);
  const poster = data.items.map(t => getTemplatePoster(t.filename)).find(Boolean);
  const images = poster ? [absoluteUrl(poster)] : undefined;
  return {
    title: data.seo.title,
    description: data.seo.description,
    keywords: data.seo.keywords,
    alternates: { canonical: path },
    // An occasion with no designs yet stays out of search until it has some.
    ...(data.items.length ? {} : { robots: { index: false, follow: true } }),
    openGraph: pageOpenGraph({ url: path, title: `${data.seo.title} | ${SITE_NAME}`, description: data.seo.description, images }),
    twitter: { card: "summary_large_image", title: data.seo.title, description: data.seo.description, images },
  };
}

export default async function OccasionPage({ params }: PageProps) {
  const { occasion } = await params;
  const data = await loadOccasion(occasion);
  if (!data) notFound();
  const { name, items, startingPrice, others, seo } = data;

  const pageUrl = absoluteUrl(categoryPath(name));
  const groups = TEMPLATE_TIERS.map(tier => ({ tier, items: items.filter(t => getTemplateTier(t) === tier) })).filter(g => g.items.length);
  const posters = items.map(t => getTemplatePoster(t.filename)).filter((p): p is string => !!p).slice(0, 5);
  const whatsappUrl = `/api/whatsapp?text=${encodeURIComponent(`Hi WeInviteU! I'm looking for a ${name.toLowerCase()} invitation. Can you help me choose a design?`)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#page`,
        name: seo.heading,
        description: seo.description,
        url: pageUrl,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: items.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.title, url: absoluteUrl(templatePath(t)) })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Templates", item: absoluteUrl("/templates") },
          { "@type": "ListItem", position: 3, name: seo.heading, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <main className={catalogueStyles.templatesPage}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />
      <PageBanner
        crumb={seo.heading}
        eyebrow={`${name.toUpperCase()} · 3D DIGITAL INVITATIONS`}
        title={`${seo.heading}, `}
        accent="made to be remembered."
        description={seo.intro}
        {...(posters.length >= 3 ? { posters } : {})}
      />

      <section className={styles.summary} aria-label={`About our ${name.toLowerCase()} invitations`}>
        <p className={styles.facts}>
          <span><strong>{items.length}</strong> {items.length === 1 ? "design" : "designs"}</span>
          <span>From <strong>{startingPrice}</strong> + GST</span>
          <span>Ready in <strong>24–48 hours</strong></span>
          <span>Unlimited guests on WhatsApp</span>
        </p>
        <div className={styles.actions}>
          <a href={whatsappUrl} className={styles.primary}><WhatsAppIcon size={16} /> Ask us on WhatsApp</a>
          <Link href="/templates" className={styles.secondary}>See every occasion <ArrowUpRight size={14} /></Link>
        </div>
      </section>

      {groups.map(({ tier, items: tierItems }) => (
        <section key={tier} className={catalogueStyles.tierSection} aria-labelledby={`tier-${tier}`}>
          <header className={catalogueStyles.tierHeader}>
            <div>
              <p className={`${catalogueStyles.tierEyebrow} ${catalogueStyles[`tier_${tier}`]}`}>{TIER_DETAILS[tier].label} collection</p>
              <h2 id={`tier-${tier}`}>{TIER_DETAILS[tier].label} {name.toLowerCase()} invitations</h2>
              <p className={catalogueStyles.tierDescription}>{TIER_DETAILS[tier].description}</p>
            </div>
          </header>
          <div className={catalogueStyles.templatesGrid}>
            {tierItems.map(t => <TemplateCard key={t.filename} template={t} />)}
          </div>
        </section>
      ))}

      {items.length === 0 && (
        <div className={catalogueStyles.emptyState}>
          <p>New {name.toLowerCase()} designs are on the way. Message us and we can create one for you.</p>
        </div>
      )}

      <section className={styles.howItWorks} aria-labelledby="how-it-works">
        <h2 id="how-it-works">How your {name.toLowerCase()} invitation is made</h2>
        <ol>
          <li><strong>Pick a design.</strong> Open any {name.toLowerCase()} invitation above and preview it live, exactly as your guests will see it.</li>
          <li><strong>Send your details.</strong> Share names, date, venue, photos and a song on WhatsApp or through the order form.</li>
          <li><strong>Share one link.</strong> We personalise it within 24–48 hours and send you a link to share with unlimited guests.</li>
        </ol>
      </section>

      {others.length > 0 && (
        <nav className={styles.others} aria-labelledby="other-occasions">
          <h2 id="other-occasions">Invitations for other occasions</h2>
          <ul>
            {others.map(c => (
              <li key={c.id}><Link href={categoryPath(c.name)}>{occasionSeo(c.name, startingPrice).heading}</Link></li>
            ))}
          </ul>
        </nav>
      )}
    </main>
  );
}
