import {
  CHRISTMAS_FOREST,
  christmasForestProgress,
  isChristmasForestActive,
} from "../christmasForest";
import { isMilestoneComplete, milestoneTarget } from "../forestMilestones";

describe("isChristmasForestActive", () => {
  it("is off before the campaign starts", () => {
    expect(isChristmasForestActive(new Date("2026-11-30T16:59:59Z"))).toBe(
      false,
    );
  });

  it("turns on at the first moment of 1 December in Bangkok", () => {
    expect(isChristmasForestActive(new Date("2026-11-30T17:00:00Z"))).toBe(
      true,
    );
  });

  it("stays on through the whole of 25 December in Bangkok", () => {
    expect(isChristmasForestActive(new Date("2026-12-25T16:59:59Z"))).toBe(
      true,
    );
  });

  it("carries on past Christmas, through 26 December and the new year", () => {
    expect(isChristmasForestActive(new Date("2026-12-25T17:00:00Z"))).toBe(
      true,
    );
    expect(isChristmasForestActive(new Date("2026-12-31T17:00:00Z"))).toBe(
      true,
    );
  });

  it("stays on through the whole of 6 January (Epiphany) in Bangkok", () => {
    /* 00:00 on 6 January in Bangkok is 17:00 UTC on the 5th. */
    expect(isChristmasForestActive(new Date("2027-01-05T17:00:00Z"))).toBe(
      true,
    );
    expect(isChristmasForestActive(new Date("2027-01-06T16:59:59Z"))).toBe(
      true,
    );
  });

  it("is still on in the early hours of 7 January and ends at 09:00 Bangkok", () => {
    /* 09:00 in Bangkok (UTC+7) is 02:00 UTC. */
    expect(isChristmasForestActive(new Date("2027-01-07T01:59:59Z"))).toBe(
      true,
    );
    expect(isChristmasForestActive(new Date("2027-01-07T02:00:00Z"))).toBe(
      false,
    );
  });

  it("ends at a fixed instant, whatever timezone the visitor or the server is in", () => {
    expect(Date.parse(CHRISTMAS_FOREST.endsBefore)).toBe(
      Date.UTC(2027, 0, 7, 2, 0, 0),
    );
    expect(CHRISTMAS_FOREST.endsBefore).toMatch(/\+07:00$/);
  });

  it("is off the following year", () => {
    expect(isChristmasForestActive(new Date("2027-12-10T00:00:00Z"))).toBe(
      false,
    );
  });
});

describe("christmasForestProgress", () => {
  it("holds the goals as targets: Christmas goal, then Dream Goal", () => {
    expect(CHRISTMAS_FOREST.goal).toBe(350);
    expect(CHRISTMAS_FOREST.dreamGoal).toBe(400);
  });

  it("is building below the goal, with the remaining trees counted", () => {
    const progress = christmasForestProgress(314);
    expect(progress.status).toBe("building");
    expect(progress.remainingToGoal).toBe(36);
    expect(progress.remainingToDream).toBe(86);
    expect(progress.fillPct).toBeCloseTo(78.5, 5);
  });

  it("places the goal at 87.5% of a bar that ends at the Dream Goal", () => {
    expect(christmasForestProgress(0).goalPct).toBe(87.5);
  });

  it("reports the goal reached exactly at 350 and looks on to 400", () => {
    const progress = christmasForestProgress(350);
    expect(progress.status).toBe("goal-reached");
    expect(progress.remainingToGoal).toBe(0);
    expect(progress.remainingToDream).toBe(50);
  });

  it("stays on the goal until the Dream Goal is reached", () => {
    expect(christmasForestProgress(399).status).toBe("goal-reached");
    expect(christmasForestProgress(400).status).toBe("dream-reached");
  });

  it("never overflows the bar past the Dream Goal", () => {
    const progress = christmasForestProgress(460);
    expect(progress.status).toBe("dream-reached");
    expect(progress.remainingToDream).toBe(0);
    expect(progress.fillPct).toBe(100);
  });

  it("treats a missing or invalid count as an empty forest", () => {
    expect(christmasForestProgress(Number.NaN).fillPct).toBe(0);
    expect(christmasForestProgress(-5).status).toBe("building");
  });

  it("leaves the milestone ladder alone: 350 is off it, 400 is a rung", () => {
    expect(isMilestoneComplete(CHRISTMAS_FOREST.goal)).toBe(false);
    expect(milestoneTarget(CHRISTMAS_FOREST.goal)).toBe(400);
    expect(isMilestoneComplete(CHRISTMAS_FOREST.dreamGoal)).toBe(true);
  });
});
