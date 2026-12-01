import { useRouter } from "next/router";

import { screen, within } from "@testing-library/react";

import { renderWithTheme } from "@test-utils/renderWithTheme";

import ForestWays from "../ForestWays";

jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

const mockUseRouter = useRouter as jest.Mock;

describe("ForestWays", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
  });

  it("lists the two ways the forest grows", () => {
    renderWithTheme(<ForestWays />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("presents the daily tree as a personal commitment", () => {
    renderWithTheme(<ForestWays />);
    const daily = screen.getByTestId("forest-way-daily");
    expect(within(daily).getByText("Daily commitment")).toBeInTheDocument();
    expect(within(daily).getByText("One tree, every day")).toBeInTheDocument();
    expect(
      within(daily).getByText(/I plant one tree myself/),
    ).toBeInTheDocument();
    expect(
      within(daily).getByText(/independent of the community/),
    ).toBeInTheDocument();
  });

  it("presents two trees as the reward for a meaningful contribution", () => {
    renderWithTheme(<ForestWays />);
    const community = screen.getByTestId("forest-way-community");
    expect(within(community).getByText("Community impact")).toBeInTheDocument();
    expect(
      within(community).getByText(
        "Two trees for every meaningful contribution",
      ),
    ).toBeInTheDocument();
    expect(
      within(community).getByText("For the contributor"),
    ).toBeInTheDocument();
    expect(within(community).getByText("Matched by me")).toBeInTheDocument();
  });

  it("claims nothing is verified or counted day by day", () => {
    renderWithTheme(<ForestWays />);
    expect(screen.getByTestId("forest-ways")).not.toHaveTextContent(
      /verified|tracked|automatically/i,
    );
  });

  it("closes on the shared line", () => {
    renderWithTheme(<ForestWays />);
    expect(
      screen.getByText("Growing a little every day, together."),
    ).toBeInTheDocument();
  });

  it("renders in Italian", () => {
    mockUseRouter.mockReturnValue({ locale: "it" });
    renderWithTheme(<ForestWays />);
    expect(screen.getByText("Impegno quotidiano")).toBeInTheDocument();
    expect(screen.getByText("Un albero, ogni giorno")).toBeInTheDocument();
    expect(
      screen.getByText("Due alberi per ogni contributo significativo"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Crescere un po’ ogni giorno, insieme."),
    ).toBeInTheDocument();
  });
});
