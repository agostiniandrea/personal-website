/* ---------------------------------------------------------------------------
 * Feedback campaigns: the projects feedback trees have been planted through
 *
 * The campaign running now is authored in Contentful (the `seasonProject*`
 * fields of the Forest module), so changing it is an edit there, not a deploy.
 * What has already happened is kept here instead, as fixed records, so that
 * moving Contentful on to the next campaign can never overwrite them:
 *
 *   1. Community Reforestation in Indonesia (JAVA_CAMPAIGN), closed
 *   2. Replanting the burnt Mkussu Forest (MKUSSU_CAMPAIGN), closed
 *   3. Plant to Stop Poverty, the current one: its two tree gifts are facts
 *      about certified plantings, so they live here too, keyed by the project
 *      slug, and show whenever the card is on that project.
 *
 * A closed campaign is never edited. A new one is added next to these.
 * ------------------------------------------------------------------------- */

const TREE_NATION_PROJECTS = "https://tree-nation.com/projects";

/* Campaign 1 (August 2026): the project feedback trees went to before Mkussu.
   Kept as it was shown (name, place, figures); `month` is when it ran. */
const JAVA_SLUG = "community-reforestation-in-java-1";
export const JAVA_CAMPAIGN = {
  slug: JAVA_SLUG,
  /* The page the site's own project card linked that project to
     (Tree-Nation's API does not return project URLs): the URL is the slug. */
  url: `${TREE_NATION_PROJECTS}/${JAVA_SLUG}`,
  name: "Community Reforestation in Indonesia",
  meta: "Indonesia · Tropical community reforestation",
  metaIt: "Indonesia · Riforestazione tropicale di comunità",
  month: "2026-08",
  /* Feedback trees planted in that campaign, as stated by the maintainer
     (9 contributions, a pair each). The campaign is closed, so the figure no
     longer moves. It is typed rather than read from Tree-Nation on purpose:
     Tree-Nation's count for the project is 19, because it also includes a tree
     that was not planted for feedback, and nothing in the data separates the
     two. */
  trees: 18,
  /* Lifetime CO₂ of those 18 trees: Sengon and Kadamba, registered at 200 kg
     each on their Tree-Nation certificates, so 18 × 200 kg = 3.6 t. */
  co2Kg: 3600,
} as const;

/* Campaign 2 (October 2026): the project the card named until the third
   campaign began. Kept as it was shown (name, place, figures, species). */
const MKUSSU_SLUG = "replanting-the-burnt-mkussu-forest";
export const MKUSSU_CAMPAIGN = {
  slug: MKUSSU_SLUG,
  url: `${TREE_NATION_PROJECTS}/${MKUSSU_SLUG}`,
  name: "Replanting the burnt Mkussu Forest",
  meta: "Tanzania · Mangrove restoration",
  metaIt: "Tanzania · Ripristino delle mangrovie",
  month: "2026-10",
  trees: 12,
  co2Kg: 1200,
  species: ["Mangrove Cannonball Tree", "Black Mangrove"],
} as const;

/* The closed campaigns, newest first: the "Earlier campaigns" list under the
   current project. A new closed campaign goes at the top. */
export const EARLIER_CAMPAIGNS = [MKUSSU_CAMPAIGN, JAVA_CAMPAIGN] as const;

/* Campaign 3: two separate plantings for each contribution. */
export interface TreeGift {
  /** Who the planting is for: the contributor, or me matching it. */
  kind: "owner" | "matching";
  trees: number;
  species: string;
  country: string;
  co2Kg: number;
  /** The Tree-Nation certificate number of this planting, and only of it. */
  certificate: string;
}

const STOP_POVERTY_SLUG = "plant-to-stop-poverty";

/* Each certificate belongs to the species beside it. They are written next to
   one another on purpose: swapping them is a one-line mistake, so a test pins
   the pairs. */
const STOP_POVERTY_GIFTS: readonly TreeGift[] = [
  {
    kind: "owner",
    trees: 5,
    species: "Trichilia emetica",
    country: "Tanzania",
    co2Kg: 500,
    certificate: "10069506",
  },
  {
    kind: "matching",
    trees: 5,
    species: "Artocarpus heterophyllus",
    country: "Tanzania",
    co2Kg: 500,
    certificate: "10069510",
  },
];

export const STOP_POVERTY_CAMPAIGN = {
  slug: STOP_POVERTY_SLUG,
  url: `${TREE_NATION_PROJECTS}/${STOP_POVERTY_SLUG}`,
  gifts: STOP_POVERTY_GIFTS,
} as const;

/** The two tree gifts of the campaign a project slug belongs to, if any. */
export function giftsForProject(slug?: string): readonly TreeGift[] | null {
  return slug === STOP_POVERTY_SLUG ? STOP_POVERTY_GIFTS : null;
}

/**
 * The Tree-Nation project slug in a project URL. It is the last part of the
 * path, ignoring a trailing "/updates" (the page that lists a project's news),
 * a query string and a fragment, so either page of a project names the same
 * project. Tree-Nation's own records are looked up by this slug.
 */
export function projectSlugFromUrl(url?: string | null): string | undefined {
  const parts = String(url ?? "")
    .split(/[?#]/)[0]
    .split("/")
    .filter(Boolean);
  if (parts[parts.length - 1] === "updates") parts.pop();
  return parts.pop();
}
