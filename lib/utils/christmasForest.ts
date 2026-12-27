/**
 * Christmas Forest 2026: a seasonal campaign on the Forest section.
 *
 * Only the campaign's goals and dates live here, never a tree count: the count
 * always comes from the live Tree-Nation total, so it only ever includes trees
 * already planted (a projected daily tree is not one until it is). The
 * progress indicator is deliberately separate from the milestone ladder in
 * `forestMilestones.ts`, which stays untouched: the Christmas goal (350) is not
 * a rung of that ladder, while the Dream Goal (400) happens to be one.
 */

export const CHRISTMAS_FOREST = {
  year: 2026,
  /* Both ends are fixed instants written in Bangkok time (UTC+7, no daylight
     saving), so the window never depends on the visitor's timezone or on UTC.
     The campaign starts at the first moment of 1 December and was extended
     past Christmas into a year-end celebration: it stays on through the whole
     of 6 January (Epiphany) and ends at 09:00 on 7 January 2027, Bangkok. */
  startsAt: "2026-12-01T00:00:00+07:00",
  endsBefore: "2027-01-07T09:00:00+07:00",
  /** The main Christmas goal: total trees in the forest. */
  goal: 350,
  /** The Dream Goal, only once the Christmas goal is reached. */
  dreamGoal: 400,
} as const;

/**
 * Whether the campaign is live at `now`. The Forest module is statically
 * regenerated hourly, so the section follows the calendar within the hour.
 */
export function isChristmasForestActive(now: Date = new Date()): boolean {
  const time = now.getTime();
  return (
    time >= Date.parse(CHRISTMAS_FOREST.startsAt) &&
    time < Date.parse(CHRISTMAS_FOREST.endsBefore)
  );
}

export type ChristmasForestStatus =
  "building" | "goal-reached" | "dream-reached";

export interface ChristmasForestProgress {
  status: ChristmasForestStatus;
  goal: number;
  dreamGoal: number;
  /** Trees still missing to each target (0 once reached). */
  remainingToGoal: number;
  remainingToDream: number;
  /** Bar fill, 0–100, on a scale that ends at the Dream Goal. */
  fillPct: number;
  /** Where the Christmas goal sits on that same scale, 0–100. */
  goalPct: number;
}

const clampPct = (value: number) => Math.min(100, Math.max(0, value));

/** Progress of the live forest total against the campaign goals. */
export function christmasForestProgress(
  treeCount: number,
): ChristmasForestProgress {
  const { goal, dreamGoal } = CHRISTMAS_FOREST;
  const trees = Number.isFinite(treeCount) ? Math.max(0, treeCount) : 0;

  const status: ChristmasForestStatus =
    trees >= dreamGoal
      ? "dream-reached"
      : trees >= goal
        ? "goal-reached"
        : "building";

  return {
    status,
    goal,
    dreamGoal,
    remainingToGoal: Math.max(0, goal - trees),
    remainingToDream: Math.max(0, dreamGoal - trees),
    fillPct: clampPct((trees / dreamGoal) * 100),
    goalPct: clampPct((goal / dreamGoal) * 100),
  };
}
