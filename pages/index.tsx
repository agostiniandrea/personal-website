import { GetStaticPropsResult } from "next";
import NextHead from "next/head";

import { createClient } from "@supabase/supabase-js";

import { Seo } from "@components/atoms";
import { SiteFooter, SiteHeader } from "@components/cms";
import { projectSlugFromUrl } from "@components/cms/Forest/feedbackCampaigns";
import { FeedbackNudge } from "@components/molecules";
import { MobileNav, ModuleRenderer, SectionDots } from "@components/organisms";
import { MODULES, PAGE_TYPES } from "@constants";
import { isChristmasForestActive } from "@lib/utils/christmasForest";
import {
  getPageContent,
  getSiteFooterContent,
  getSiteHeaderContent,
  TPageFields,
  TSiteFooterData,
  TSiteHeaderData,
} from "@lib/utils/cms";
import { getForestImpactStats } from "@lib/utils/forestStats";
import { christmasSeasonProps } from "@lib/utils/season";
import { getForestData } from "@lib/utils/treeNation";

type THomepage = {
  page: TPageFields;
  header: TSiteHeaderData | null;
  footer: TSiteFooterData | null;
  locale: string;
};

export async function getStaticProps({
  locale = "en",
}: {
  locale?: string;
}): Promise<GetStaticPropsResult<THomepage>> {
  const [page, header, footer] = await Promise.all([
    getPageContent(PAGE_TYPES.HOME, "", locale),
    getSiteHeaderContent(locale),
    getSiteFooterContent(locale),
  ]);

  if (!page) {
    return {
      notFound: true,
    };
  }

  try {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error(
        "SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is unavailable during static generation",
      );
    }
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    );

    const forestModule = page.modules.find((m) => m.type === MODULES.FOREST);
    /* The featured project and its species are authored in Contentful; the
       slug in its URL is what ties them to Tree-Nation's own records. */
    const featuredUrl = String(forestModule?.fields?.seasonProjectUrl ?? "");
    const featured = {
      projectSlug: projectSlugFromUrl(featuredUrl),
      speciesNames: (forestModule?.fields?.seasonProjectSpecies ??
        []) as string[],
    };

    const [impactStats, forestData] = await Promise.all([
      getForestImpactStats(supabase),
      getForestData(supabase, featured),
    ]);

    if (forestModule) {
      forestModule.fields = {
        ...forestModule.fields,
        ...impactStats,
        // Verified Tree-Nation total wins; the Contentful treeCount stays as
        // the fallback when no sync has ever succeeded
        ...(forestData.total !== null && { treeCount: forestData.total }),
        ...(forestData.month !== null && {
          monthTreeCount: forestData.month,
        }),
        forestProjects: forestData.projects,
        forestSpecies: forestData.species,
      };
    }
  } catch (err) {
    console.error("Failed to fetch forest stats from Supabase:", err);
  }

  /* Christmas Forest 2026 follows the calendar, not the data: it is set outside
     the try so the campaign still shows if the live stats are unavailable. The
     page is regenerated hourly, so it turns on and off within the hour. */
  const christmasForestModule = page.modules.find(
    (m) => m.type === MODULES.FOREST,
  );
  if (christmasForestModule && isChristmasForestActive(new Date())) {
    christmasForestModule.fields = {
      ...christmasForestModule.fields,
      christmasForest: true,
    };
  }

  return {
    props: {
      page,
      header,
      footer,
      locale,
      ...christmasSeasonProps(),
    },
    revalidate: 3600,
  };
}

const JOB_TITLE: Record<string, string> = {
  en: "Senior Frontend Developer & Tech Lead",
  it: "Senior Frontend Developer e Tech Lead",
};

/* The CV asset reaches the hero through cleanProps as a plain URL, but the
   raw page modules may still carry the Contentful asset shape */
function extractCvUrl(page: TPageFields): string | undefined {
  const hero = page.modules.find((m) => m.type === MODULES.HERO_PORTFOLIO);
  const file = hero?.fields?.cvDownloadFile as
    | string
    | { fields?: { file?: { url?: string } } }
    | undefined;
  if (!file) return undefined;
  if (typeof file === "string") return file;
  const url = file.fields?.file?.url;
  return url ? (url.startsWith("//") ? `https:${url}` : url) : undefined;
}

export default function Home({ page, header, footer, locale }: THomepage) {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Andrea Agostini",
    jobTitle: JOB_TITLE[locale] ?? JOB_TITLE.en,
    url: "https://agostiniandrea.dev",
    email: "a.agostini92@gmail.com",
    sameAs: [
      "https://linkedin.com/in/agostiniandrea",
      "https://github.com/agostiniandrea",
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bangkok",
      addressCountry: "TH",
    },
  };

  return (
    <>
      <NextHead>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </NextHead>
      <Seo
        locale={locale}
        path="/"
        seoDescription={page.seoDescription}
        seoTitle={page.seoTitle}
      />
      {header && <SiteHeader {...header} />}
      <SectionDots />
      <main id="main-content">
        <ModuleRenderer
          components={page.modules}
          pageOrigin={PAGE_TYPES.HOME}
        />
      </main>
      <SiteFooter
        {...(footer ?? { socialLinks: [], copyrightName: "Andrea Agostini" })}
      />
      <FeedbackNudge />
      <MobileNav
        cvDownloadUrl={extractCvUrl(page)}
        socialLinks={footer?.socialLinks ?? []}
      />
    </>
  );
}
