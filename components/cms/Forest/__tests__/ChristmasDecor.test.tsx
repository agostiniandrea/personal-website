import { useRouter } from "next/router";

import { screen } from "@testing-library/react";

import SiteFooter from "@components/cms/SiteFooter";
import { defaultSiteFooter } from "@components/cms/SiteFooter/model";
import { renderWithTheme } from "@test-utils/renderWithTheme";

import { ChristmasTree } from "../ChristmasDecor";
import Forest from "../index";
import { defaultForest } from "../model";

jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

const mockUseRouter = useRouter as jest.Mock;

const REMOVED_DECORATIONS = [
  "light-string",
  "evergreen-sprig",
  "pine-bough",
  "star-divider",
  "sleigh-silhouette",
  "holly-sprig",
];

describe("Christmas decoration", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
  });

  it("draws the tree as a named image", () => {
    renderWithTheme(<ChristmasTree />);
    expect(
      screen.getByRole("img", { name: "Decorated Christmas tree" }),
    ).toBeInTheDocument();
  });

  it("leaves the tree as the only illustration on the Forest section", () => {
    renderWithTheme(
      <Forest {...defaultForest} christmasForest treeCount={314} />,
    );
    expect(screen.getAllByTestId("christmas-tree")).toHaveLength(1);
    REMOVED_DECORATIONS.forEach((id) => {
      expect(screen.queryByTestId(id)).not.toBeInTheDocument();
    });
  });

  it("keeps the footer free of seasonal decoration", () => {
    renderWithTheme(<SiteFooter {...defaultSiteFooter} />);
    REMOVED_DECORATIONS.forEach((id) => {
      expect(screen.queryByTestId(id)).not.toBeInTheDocument();
    });
  });
});
