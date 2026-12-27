import { formatCo2Tonnes } from "../formatCo2";

describe("formatCo2Tonnes", () => {
  it("shows one decimal at most", () => {
    expect(formatCo2Tonnes(1200)).toBe("1.2 t");
    expect(formatCo2Tonnes(1000)).toBe("1 t");
    expect(formatCo2Tonnes(3600)).toBe("3.6 t");
  });

  it("uses a decimal comma in Italian", () => {
    expect(formatCo2Tonnes(1500, "it")).toBe("1,5 t");
    expect(formatCo2Tonnes(3600, "it")).toBe("3,6 t");
  });
});
