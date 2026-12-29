import { createContext, useContext } from "react";

import { isChristmasForestActive } from "./christmasForest";

/**
 * The year-end edition of the site, in one place (it began as the Christmas
 * edition, and the names still say so).
 *
 * Every seasonal detail (the party hat on the logo) reads the same flag,
 * `useChristmasSeason()`, and renders nothing outside the season. The flag follows the same window as
 * the Christmas Forest campaign (see `christmasForest.ts`), so there is a
 * single set of dates to change. To retire the edition for good, delete the
 * `<Seasonal…/>` lines (they are all in `components/atoms/Season`) and the
 * provider in `_app.tsx`; nothing else depends on them.
 *
 * The flag is decided when a page is generated (see `christmasSeasonProps`),
 * not in the browser, so the server and the client always draw the same page.
 */

/** Whether the Christmas edition is on at `now`. */
export const isChristmasSeason = (now: Date = new Date()): boolean =>
  isChristmasForestActive(now);

/** The props a statically generated page adds so `_app` can switch the edition. */
export const christmasSeasonProps = (now: Date = new Date()) => ({
  christmasSeason: isChristmasSeason(now),
});

/**
 * The seasonal palette. Used only on seasonal details and the campaign, never
 * as a replacement for the brand colours (the teal stays the identity).
 */
export const CHRISTMAS_PALETTE = {
  evergreen: "#2f7d57",
  evergreenDeep: "#1f5a41",
  cranberry: "#c23b40",
  cranberryDeep: "#9a2a31",
  champagne: "#e6c36a",
  /* A touch deeper, to stay visible on the light theme's pale grounds. */
  champagneDeep: "#c99a2e",
  snow: "#f6f2e8",
} as const;

const SeasonContext = createContext(false);

export const SeasonProvider = SeasonContext.Provider;

/** True while the Christmas edition is on. */
export const useChristmasSeason = (): boolean => useContext(SeasonContext);
