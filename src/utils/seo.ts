import { Article } from '../types.js';

const SITE_NAME = 'Check Respawn';
const DEFAULT_TITLE = 'Check Respawn | Gaming News, Reviews & Guides';
const DEFAULT_DESCRIPTION =
  'Read honest game reviews, breaking gaming news, indie spotlights, hardware deep dives, and walkthrough guides on Check Respawn.';

export function buildSeoTitle(rawTitle: string): string {
  const clean = rawTitle.replace(/\s+/g, ' ').trim();
  if (!clean) return DEFAULT_TITLE;
  const suffix = ` | ${SITE_NAME}`;
  if (clean.toLowerCase().includes(SITE_NAME.toLowerCase())) {
    return clean.length <= 65 ? clean : `${clean.slice(0, 62).trimEnd()}...`;
  }
  const maxBody = 65 - suffix.length;
  if (clean.length <= maxBody) {
    return `${clean}${suffix}`;
  }
  const clipped = clean.slice(0, maxBody - 3).replace(/\s+\S*$/, '').trim();
  return `${clipped || clean.slice(0, maxBody - 3)}...${suffix}`;
}

export function buildSeoDescription(rawDescription: string, fallbackText = DEFAULT_DESCRIPTION): string {
  const clean = (rawDescription || fallbackText).replace(/\s+/g, ' ').trim();
  if (clean.length <= 160) {
    return clean;
  }
  const clipped = clean.slice(0, 157).replace(/\s+\S*$/, '').trim();
  return `${clipped || clean.slice(0, 157)}...`;
}

export function getArticleSeoTitle(article: Article): string {
  if (article.metaTitle && article.metaTitle.trim().length > 0) {
    return buildSeoTitle(article.metaTitle);
  }
  return buildSeoTitle(article.headline);
}

export function getArticleSeoDescription(article: Article): string {
  if (article.metaDescription && article.metaDescription.trim().length > 0) {
    return buildSeoDescription(article.metaDescription);
  }
  return buildSeoDescription(article.summary, `${article.headline} — read full ${article.category} coverage on Check Respawn.`);
}

export function getArticleImageAlt(article: Article): string {
  if (article.coverImageAlt && article.coverImageAlt.trim().length > 0) {
    return article.coverImageAlt.trim();
  }
  if (article.coverImageCaption && article.coverImageCaption.trim().length > 0) {
    return article.coverImageCaption.trim();
  }
  return `${article.category} editorial artwork for ${article.headline}`;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(payload: Record<string, unknown>) {
  const id = 'checkrespawn-jsonld';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export interface PageSeoInput {
  article?: Article | null;
  section?: string;
  selectedTag?: string;
}

const SECTION_SEO: Record<string, { title: string; description: string }> = {
  Home: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  News: {
    title: 'Gaming News & Breaking Updates | Check Respawn',
    description: 'Track breaking gaming news, studio announcements, release windows, and verified industry reports from Check Respawn.',
  },
  Reviews: {
    title: 'Honest Game Reviews & Scores | Check Respawn',
    description: 'Explore hands-on video game reviews, clear pros and cons, performance notes, and 10-point verdicts on Check Respawn.',
  },
  'Indie Games': {
    title: 'Indie Games & Hidden Gems | Check Respawn',
    description: 'Discover standout indie games, roguelikes, solo-developer hits, and creative showcases curated by Check Respawn.',
  },
  Features: {
    title: 'Gaming Features & Deep Dives | Check Respawn',
    description: 'Read long-form gaming essays, game design retrospectives, and technology deep dives from Check Respawn editors.',
  },
  Guides: {
    title: 'Game Guides & Walkthroughs | Check Respawn',
    description: 'Master tough bosses, optimal progression routes, and build tips with verified Check Respawn strategy guides.',
  },
  Industry: {
    title: 'Game Industry Analysis & Trends | Check Respawn',
    description: 'Follow studio reorganizations, engine shifts, platform strategies, and business trends across the video game industry.',
  },
  Hardware: {
    title: 'Gaming Hardware, Consoles & GPUs | Check Respawn',
    description: 'Read console teardowns, handheld comparisons, GPU architecture breakdowns, and real-world frame pacing analysis.',
  },
  Authors: {
    title: 'Editorial Staff & Writers | Check Respawn',
    description: 'Meet the 40 specialized gaming journalists, hardware editors, and accredited reviewers writing for Check Respawn.',
  },
  About: {
    title: 'About & Editorial Ethics Charter | Check Respawn',
    description: 'Learn how Check Respawn verifies sources, discloses gameplay hours on reviews, and maintains independent editorial standards.',
  },
};

export function applyDocumentSeo({ article, section = 'Home', selectedTag }: PageSeoInput) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const origin = window.location.origin;
  const canonicalUrl = origin + window.location.pathname;

  if (article) {
    const title = getArticleSeoTitle(article);
    const description = getArticleSeoDescription(article);
    const imageUrl = article.coverImage?.startsWith('http')
      ? article.coverImage
      : `${origin}${article.coverImage || '/assets/hero_vista.jpg'}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:type', 'article');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:image:alt', getArticleImageAlt(article));
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertMeta('name', 'twitter:image:alt', getArticleImageAlt(article));
    upsertCanonical(canonicalUrl);

    const jsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': article.review ? 'Review' : 'NewsArticle',
      headline: article.headline,
      description,
      image: [imageUrl],
      datePublished: article.publishedAt,
      dateModified: article.updatedAt || article.publishedAt,
      author: {
        '@type': 'Person',
        name: article.authorName,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
      },
      articleSection: article.category,
      keywords: Array.from(new Set([...(article.seoKeywords || []), ...(article.tags || [])])).join(', '),
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    };

    if (article.review) {
      jsonLd.reviewRating = {
        '@type': 'Rating',
        ratingValue: article.review.score,
        bestRating: 10,
        worstRating: 1,
      };
    }

    upsertJsonLd(jsonLd);
    return;
  }

  const base = selectedTag
    ? {
        title: buildSeoTitle(`#${selectedTag} Gaming Stories`),
        description: buildSeoDescription(
          `Browse all Check Respawn gaming news, reviews, and deep dives tagged with #${selectedTag}.`
        ),
      }
    : SECTION_SEO[section] || SECTION_SEO.Home;

  const defaultImage = `${origin}/assets/hero_vista.jpg`;

  document.title = base.title;
  upsertMeta('name', 'description', base.description);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:title', base.title);
  upsertMeta('property', 'og:description', base.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', defaultImage);
  upsertMeta('property', 'og:image:alt', 'Check Respawn Gaming News, Reviews, and Guides');
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', base.title);
  upsertMeta('name', 'twitter:description', base.description);
  upsertMeta('name', 'twitter:image', defaultImage);
  upsertCanonical(canonicalUrl);

  upsertJsonLd({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    description: base.description,
    url: origin,
  });
}
