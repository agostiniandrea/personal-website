import { formatCo2Tonnes } from "../formatCo2";

describe("formatCo2Tonnes", () => {
  it("shows one decimal by default", () => {
    expect(formatCo2Tonnes(1200)).toBe("1.2 t");
    expect(formatCo2Tonnes(1000)).toBe("1 t");
    expect(formatCo2Tonnes(1500, "it")).toBe("1,5 t");
  });

  it("can keep a second decimal when the figure needs it", () => {
    expect(formatCo2Tonnes(6750, "en", 2)).toBe("6.75 t");
    expect(formatCo2Tonnes(6750, "it", 2)).toBe("6,75 t");
    expect(formatCo2Tonnes(1000, "en", 2)).toBe("1 t");
  });
});
