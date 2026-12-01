import { useRouter } from "next/router";

import { fireEvent, screen } from "@testing-library/react";

import { renderWithTheme } from "@test-utils/renderWithTheme";

import HeroPortfolio from "../index";
import { defaultHeroPortfolio } from "../model";

jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

const mockUseRouter = useRouter as jest.Mock;

describe("HeroPortfolio Forest panel", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
  });

  it.each([undefined, 0, Number.NaN, -3])(
    "is absent while there is no live forest count (%s)",
    (treesPlanted) => {
      renderWithTheme(
        <HeroPortfolio
          {...defaultHeroPortfolio}
          treesPlanted={treesPlanted as number | undefined}
        />,
      );
      expect(screen.queryByTestId("hero-forest")).not.toBeInTheDocument();
    },
  );

  it("replaces the old milestone badge with one Forest panel", () => {
    renderWithTheme(
      <HeroPortfolio {...defaultHeroPortfolio} treesPlanted={314} />,
    );
    expect(screen.getByTestId("hero-forest")).toBeInTheDocument();
    expect(screen.queryByTestId("hero-milestone")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("christmas-forest-chip"),
    ).not.toBeInTheDocument();
  });

  it("keeps the introduction and its actions", () => {
    renderWithTheme(
      <HeroPortfolio {...defaultHeroPortfolio} treesPlanted={314} />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: defaultHeroPortfolio.ctaPrimaryLabel }),
    ).toBeInTheDocument();
  });

  it("carries the campaign only while the page flags it", () => {
    const { rerender } = renderWithTheme(
      <HeroPortfolio {...defaultHeroPortfolio} treesPlanted={314} />,
    );
    expect(screen.queryByTestId("hero-forest-season")).not.toBeInTheDocument();

    rerender(
      <HeroPortfolio
        {...defaultHeroPortfolio}
        christmasForest
        treesPlanted={314}
      />,
    );
    expect(screen.getByTestId("hero-forest-season")).toHaveTextContent(
      "Christmas Forest 2026",
    );
  });

  it("keeps the scroll hint, which scrolls on to the next section", () => {
    const scrollIntoView = jest.fn();
    const about = document.createElement("section");
    about.id = "about";
    about.scrollIntoView = scrollIntoView;
    document.body.appendChild(about);

    renderWithTheme(
      <HeroPortfolio {...defaultHeroPortfolio} treesPlanted={314} />,
    );
    // The arrow is display:none below the tablet breakpoint and jsdom matches
    // no media query, so it is looked up by its label, not by role.
    fireEvent.click(screen.getByLabelText("Scroll down"));
    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });
    about.remove();
  });
});
