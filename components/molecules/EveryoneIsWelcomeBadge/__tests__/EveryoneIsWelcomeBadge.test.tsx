import { screen } from "@testing-library/react";

import { renderWithTheme } from "@test-utils/renderWithTheme";

import EveryoneIsWelcomeBadge from "../index";

describe("EveryoneIsWelcomeBadge", () => {
  it("renders the self-hosted badge with a descriptive alt text", () => {
    renderWithTheme(<EveryoneIsWelcomeBadge />);

    const image = screen.getByRole("img", { name: /Everyone is welcome here/ });
    expect(image).toHaveAttribute("src", "/everyone-is-welcome.svg");
  });

  it("links back to everyoneiswelcome.club in a new tab", () => {
    renderWithTheme(<EveryoneIsWelcomeBadge />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "https://everyoneiswelcome.club/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("does not hotlink the image", () => {
    const { container } = renderWithTheme(<EveryoneIsWelcomeBadge />);

    expect(container.querySelector("img")?.getAttribute("src")).toMatch(/^\//);
  });
});
