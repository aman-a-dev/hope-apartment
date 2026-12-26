import type { Metadata } from "next";

/**
 * Shared SEO metadata helpers.
 *
 * One place for the site URL, site name and the default social image so
 * every route segment emits consistent Open Graph / Twitter tags.
 * Follows .agents/seo/SKILL.md (Next.js metadata + opengraph-image file
 * conventions):
 *  - `metadataBase` is set once in the root layout, so paths below can
 *    be relative and are resolved to absolute URLs by Next.js.
 *  - The social image is the file-based `src/app/opengraph-image.png`
 *    route, referenced here as `/opengraph-image.png`. Explicit page
 *    `openGraph.images` win over the file convention, so pointing every
 *    page at the same image keeps previews consistent site-wide.
 *  - Private areas (dashboard/admin) get `noindex` — they sit behind
 *    Telegram sign-in and must never be indexed.
 */

export const SITE_URL = /*process.env.NEXT_PUBLIC_SITE_URL*/ "https://hope-apartment.vercel.app";

export const SITE_NAME = "Hope Apartments";

export const SITE_DESCRIPTION =
  "Live today, look forward. Hope Apartments builds affordable homes in Addis Ababa with flexible payment plans starting from 10,000 birr a month.";

export const OG_IMAGE = {
  url: "/opengraph-image.png",
  width: 1672,
  height: 941,
  alt: "Hope Apartments — Live today, look forward. Affordable apartments in Addis Ababa.",
} as const;

const GOOGLE_BOT = {
  index: true,
  follow: true,
  "max-image-preview": "large" as const,
  "max-snippet": -1,
  "max-video-preview": -1,
};

export interface PageSeoInput {
  /** Page title — the root layout template appends "| Hope Apartments". */
  title: string;
  description: string;
  /** Path of this page, e.g. "/about". Used for canonical + og:url. */
  path: string;
  keywords?: string[];
  type?: "website" | "article" | "profile";
}

/**
 * Full public-page metadata: title, description, keywords, canonical,
 * Open Graph, Twitter card (summary_large_image) and robots directives.
 */
export function publicPageMetadata({
  title,
  description,
  path,
  keywords,
  type = "website",
}: PageSeoInput): Metadata {
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;
  return {
    // Absolute bypasses the root "%s | Hope Apartments" template (home page).
    title: title === SITE_NAME ? { absolute: title } : title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_ET",
      type,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: GOOGLE_BOT,
    },
  };
}

/**
 * Metadata for authenticated/private pages (dashboard): proper title +
 * description for the tab/bookmark, but noindex/nofollow so member
 * areas are never indexed or shared as public previews.
 */
export function privatePageMetadata({
  title,
  description,
  path,
}: Omit<PageSeoInput, "keywords" | "type">): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
        nosnippet: true,
      },
    },
  };
}
