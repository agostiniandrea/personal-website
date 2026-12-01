import { render, screen } from "@testing-library/react";

import { SeasonProvider } from "@lib/utils/season";

import BrandLogo from "../BrandLogo";

const renderLogo = (season: boolean, variant?: "inline" | "mark" | "symbol") =>
  render(
    <SeasonProvider value={season}>
      <BrandLogo label="Andrea Agostini" variant={variant} />
    </SeasonProvider>,
  );

describe("BrandLogo in the Christmas season", () => {
  it("wears a Santa hat on the disc during the season", () => {
    renderLogo(true);
    expect(screen.getByTestId("santa-hat")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Andrea Agostini" }),
    ).toBeInTheDocument();
  });

  it("keeps the original logo outside the season", () => {
    renderLogo(false);
    expect(screen.queryByTestId("santa-hat")).not.toBeInTheDocument();
  });

  it("keeps the lettering and the mark whether or not the hat is on", () => {
    renderLogo(true);
    expect(screen.getByTestId("brand-logo-lettering")).toBeInTheDocument();
  });

  it("puts the hat on the mark too, but not on the bare symbol", () => {
    const { unmount } = renderLogo(true, "mark");
    expect(screen.getByTestId("santa-hat")).toBeInTheDocument();
    unmount();
    renderLogo(true, "symbol");
    expect(screen.queryByTestId("santa-hat")).not.toBeInTheDocument();
  });
});
