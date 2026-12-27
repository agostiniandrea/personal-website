import { christmasSeasonProps, isChristmasSeason } from "../season";

describe("the Christmas edition", () => {
  it("follows the same window as the Forest campaign", () => {
    expect(isChristmasSeason(new Date("2026-11-30T16:59:59Z"))).toBe(false);
    expect(isChristmasSeason(new Date("2026-11-30T17:00:00Z"))).toBe(true);
    expect(isChristmasSeason(new Date("2026-12-25T16:59:59Z"))).toBe(true);
    expect(isChristmasSeason(new Date("2026-12-25T17:00:00Z"))).toBe(true);
    expect(isChristmasSeason(new Date("2027-01-07T01:59:59Z"))).toBe(true);
    expect(isChristmasSeason(new Date("2027-01-07T02:00:00Z"))).toBe(false);
  });

  it("hands the page its flag as a prop", () => {
    expect(christmasSeasonProps(new Date("2026-12-10T00:00:00Z"))).toEqual({
      christmasSeason: true,
    });
    expect(christmasSeasonProps(new Date("2027-03-10T00:00:00Z"))).toEqual({
      christmasSeason: false,
    });
  });
});
