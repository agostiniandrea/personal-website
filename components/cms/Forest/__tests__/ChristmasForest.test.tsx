import { useRouter } from "next/router";

import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithTheme } from "@test-utils/renderWithTheme";

import ChristmasForest from "../ChristmasForest";
import Forest from "../index";
import { defaultForest } from "../model";

jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

const mockUseRouter = useRouter as jest.Mock;

describe("ChristmasForest", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
  });

  it("names the campaign and its period", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={314} />);
    expect(
      screen.getByRole("heading", { name: "Christmas Forest 2026" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 December – 6 January")).toBeInTheDocument();
  });

  it("tells both ways the forest grows", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={314} />);
    expect(
      screen.getByText(/one tree I plant myself every day/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/two trees for every meaningful contribution/),
    ).toBeInTheDocument();
  });

  it("explains both goals before and after the first is reached", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={314} />);
    expect(screen.getByTestId("christmas-forest-goals")).toHaveTextContent(
      "The goal is 350 trees by Christmas. Once it is reached, the forest keeps growing towards the 400 Dream Goal.",
    );
  });

  it("reads the live count against the goal, never a hardcoded one", () => {
    const { rerender } = renderWithTheme(
      <ChristmasForest locale="en" treeCount={314} />,
    );
    expect(screen.getByTestId("christmas-forest-status")).toHaveTextContent(
      "36 trees to the Christmas goal",
    );

    rerender(<ChristmasForest locale="en" treeCount={340} />);
    expect(screen.getByTestId("christmas-forest-status")).toHaveTextContent(
      "10 trees to the Christmas goal",
    );
  });

  it("uses the singular for the last tree", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={349} />);
    expect(screen.getByTestId("christmas-forest-status")).toHaveTextContent(
      "1 tree to the Christmas goal",
    );
  });

  it("celebrates the Christmas goal before moving on to the Dream Goal", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={352} />);
    expect(screen.getByTestId("christmas-forest-status")).toHaveTextContent(
      "Christmas goal reached · 48 trees to the Dream Goal",
    );
  });

  describe("once the Christmas goal is reached", () => {
    it("celebrates 350 and names the next stop", () => {
      renderWithTheme(<ChristmasForest locale="en" treeCount={352} />);
      const celebration = screen.getByTestId("christmas-forest-celebration");
      expect(celebration).toHaveTextContent(
        "350 trees. Christmas goal achieved!",
      );
      expect(celebration).toHaveTextContent(
        "Next stop: 400 – Christmas Dream.",
      );
      expect(
        screen.getByRole("heading", {
          name: "350 trees. Christmas goal achieved!",
        }),
      ).toBeInTheDocument();
    });

    it("makes the final push from the live count, never a fixed number", () => {
      const { rerender } = renderWithTheme(
        <ChristmasForest locale="en" treeCount={351} />,
      );
      expect(screen.getByTestId("christmas-forest-push")).toHaveTextContent(
        "Let’s make those final 49 trees happen!",
      );

      rerender(<ChristmasForest locale="en" treeCount={399} />);
      expect(screen.getByTestId("christmas-forest-push")).toHaveTextContent(
        "Let’s make that final tree happen!",
      );
    });

    it("replaces the explanation of the goals and the body that points at 350", () => {
      renderWithTheme(<ChristmasForest locale="en" treeCount={352} />);
      expect(
        screen.queryByTestId("christmas-forest-goals"),
      ).not.toBeInTheDocument();
      expect(
        screen.getByText(/carried the forest past the Christmas goal/),
      ).toBeInTheDocument();
    });

    it("does not celebrate before 350, nor after the Dream Goal", () => {
      const { rerender } = renderWithTheme(
        <ChristmasForest locale="en" treeCount={349} />,
      );
      expect(
        screen.queryByTestId("christmas-forest-celebration"),
      ).not.toBeInTheDocument();

      rerender(<ChristmasForest locale="en" treeCount={400} />);
      expect(
        screen.queryByTestId("christmas-forest-celebration"),
      ).not.toBeInTheDocument();
    });

    it("keeps the progress bar's reading as it was", () => {
      renderWithTheme(<ChristmasForest locale="en" treeCount={352} />);
      const bar = screen.getByRole("progressbar");
      expect(bar).toHaveAttribute("aria-valuenow", "352");
      expect(bar).toHaveAttribute(
        "aria-valuetext",
        "Christmas goal reached · 48 trees to the Dream Goal",
      );
    });

    it("celebrates in Italian", () => {
      renderWithTheme(<ChristmasForest locale="it" treeCount={352} />);
      const celebration = screen.getByTestId("christmas-forest-celebration");
      expect(celebration).toHaveTextContent(
        "350 alberi. Obiettivo di Natale raggiunto!",
      );
      expect(celebration).toHaveTextContent(
        "Prossima tappa: 400 – Sogno di Natale.",
      );
      expect(screen.getByTestId("christmas-forest-push")).toHaveTextContent(
        "Facciamo succedere questi ultimi 48 alberi!",
      );
    });
  });

  describe("once the Dream Goal is passed", () => {
    it("celebrates the community, with the live count behind it", () => {
      renderWithTheme(<ChristmasForest locale="en" treeCount={411} />);
      const celebration = screen.getByTestId(
        "christmas-forest-dream-celebration",
      );
      expect(celebration).toHaveTextContent(
        "400 Trees. One Growing Community.",
      );
      expect(celebration).toHaveTextContent(
        "Together, we’ve grown beyond our 400-tree dream goal. And we’re just getting started.",
      );
      expect(
        screen.getByRole("heading", {
          name: "400 Trees. One Growing Community.",
        }),
      ).toBeInTheDocument();
    });

    it("no longer counts down: no final push, no explanation of the goals", () => {
      renderWithTheme(<ChristmasForest locale="en" treeCount={411} />);
      expect(
        screen.queryByTestId("christmas-forest-push"),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("christmas-forest-goals"),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("christmas-forest-celebration"),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/towards the Christmas Dream/),
      ).not.toBeInTheDocument();
    });

    it("thanks everyone who took part in the body", () => {
      renderWithTheme(<ChristmasForest locale="en" treeCount={411} />);
      expect(
        screen.getByText(/thanks to everyone who took part/),
      ).toBeInTheDocument();
    });

    it("starts at exactly 400 and not before", () => {
      const { rerender } = renderWithTheme(
        <ChristmasForest locale="en" treeCount={399} />,
      );
      expect(
        screen.queryByTestId("christmas-forest-dream-celebration"),
      ).not.toBeInTheDocument();

      rerender(<ChristmasForest locale="en" treeCount={400} />);
      expect(
        screen.getByTestId("christmas-forest-dream-celebration"),
      ).toBeInTheDocument();
    });

    it("celebrates in Italian", () => {
      renderWithTheme(<ChristmasForest locale="it" treeCount={411} />);
      const celebration = screen.getByTestId(
        "christmas-forest-dream-celebration",
      );
      expect(celebration).toHaveTextContent(
        "400 alberi. Una comunità che cresce.",
      );
      expect(celebration).toHaveTextContent(
        "Insieme siamo andati oltre il nostro sogno di 400 alberi. E siamo solo all’inizio.",
      );
    });

    it("keeps the progress bar's reading as it was", () => {
      renderWithTheme(<ChristmasForest locale="en" treeCount={411} />);
      const bar = screen.getByRole("progressbar");
      expect(bar).toHaveAttribute("aria-valuenow", "400");
    });
  });

  it("thanks the community once the Dream Goal is reached", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={401} />);
    expect(screen.getByTestId("christmas-forest-status")).toHaveTextContent(
      "Dream Goal reached. Thank you.",
    );
  });

  it("exposes an accessible progress bar on the Dream Goal scale", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={314} />);
    const bar = screen.getByRole("progressbar", {
      name: "Christmas Forest 2026 progress",
    });
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "400");
    expect(bar).toHaveAttribute("aria-valuenow", "314");
    expect(bar).toHaveAttribute(
      "aria-valuetext",
      "36 trees to the Christmas goal",
    );
  });

  it("never lets the progress value pass the Dream Goal", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={999} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "400",
    );
  });

  it("lists both goals in a legend", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={314} />);
    expect(screen.getByText("350 trees: Christmas goal")).toBeInTheDocument();
    expect(screen.getByText("400 trees: Dream Goal")).toBeInTheDocument();
  });

  it("says the count only includes trees already planted", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={314} />);
    expect(screen.getByTestId("christmas-forest-note")).toHaveTextContent(
      "only trees already planted are counted",
    );
  });

  it("renders in Italian", () => {
    renderWithTheme(<ChristmasForest locale="it" treeCount={314} />);
    expect(screen.getByText("1 dicembre – 6 gennaio")).toBeInTheDocument();
    expect(screen.getByTestId("christmas-forest-status")).toHaveTextContent(
      "36 alberi all’obiettivo di Natale",
    );
    expect(
      screen.getByText("350 alberi: obiettivo di Natale"),
    ).toBeInTheDocument();
    expect(screen.getByText("400 alberi: obiettivo sogno")).toBeInTheDocument();
  });

  it("puts one decorative tree beside the bar, as an image with a name", () => {
    renderWithTheme(<ChristmasForest inView locale="en" treeCount={314} />);
    expect(screen.getAllByTestId("christmas-tree")).toHaveLength(1);
    expect(
      screen.getByRole("img", { name: "Decorated Christmas tree" }),
    ).toBeInTheDocument();
  });

  it("keeps the tree outside the bar, so it never reads as progress", () => {
    const { rerender } = renderWithTheme(
      <ChristmasForest inView locale="en" treeCount={314} />,
    );
    const bar = screen.getByTestId("christmas-forest-progress");
    const tree = screen.getByTestId("christmas-tree");
    expect(bar).not.toContainElement(tree);
    const slot = tree.parentElement;

    rerender(<ChristmasForest inView locale="en" treeCount={352} />);
    expect(screen.getByTestId("christmas-tree").parentElement).toBe(slot);
    expect(slot).not.toHaveStyle({ width: "88%" });
  });
});

describe("ChristmasForest marker tooltips", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
  });

  const tooltipFor = (name: RegExp) =>
    document.getElementById(
      screen.getByRole("button", { name }).getAttribute("aria-describedby")!,
    )!;

  it("names the 350 marker and how many trees are missing", async () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={314} />);
    const goal = screen.getByRole("button", { name: /350 · Christmas goal/ });
    expect(tooltipFor(/350/)).toHaveStyle({ visibility: "hidden" });

    await userEvent.hover(goal);
    expect(tooltipFor(/350/)).toHaveStyle({ visibility: "visible" });
    expect(tooltipFor(/350/)).toHaveTextContent("350 · Christmas goal");
    expect(tooltipFor(/350/)).toHaveTextContent("36 trees to go");

    await userEvent.unhover(goal);
    expect(tooltipFor(/350/)).toHaveStyle({ visibility: "hidden" });
  });

  it("does the same for the 400 Dream Goal", async () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={314} />);
    await userEvent.hover(screen.getByRole("button", { name: /400 · Dream/ }));
    expect(tooltipFor(/400/)).toHaveTextContent("400 · Dream Goal");
    expect(tooltipFor(/400/)).toHaveTextContent("86 trees to go");
  });

  it("opens from the keyboard and closes with Escape", async () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={314} />);
    const goal = screen.getByRole("button", { name: /350/ });
    act(() => goal.focus());
    expect(tooltipFor(/350/)).toHaveStyle({ visibility: "visible" });

    await userEvent.keyboard("{Escape}");
    expect(tooltipFor(/350/)).toHaveStyle({ visibility: "hidden" });
  });

  it("says Reached once a goal is behind the forest", () => {
    renderWithTheme(<ChristmasForest locale="en" treeCount={360} />);
    expect(tooltipFor(/350/)).toHaveTextContent("Reached");
    expect(tooltipFor(/400/)).toHaveTextContent("40 trees to go");
  });

  it("speaks Italian", () => {
    renderWithTheme(<ChristmasForest locale="it" treeCount={314} />);
    expect(tooltipFor(/350/)).toHaveTextContent("Mancano 36 alberi");
  });
});

describe("Forest with the Christmas campaign", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
  });

  it("does not show the campaign by default", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    expect(screen.queryByTestId("christmas-forest")).not.toBeInTheDocument();
  });

  it("shows the campaign while the page flags it, leaving the Forest intact", () => {
    renderWithTheme(
      <Forest {...defaultForest} christmasForest treeCount={314} />,
    );
    expect(screen.getByTestId("christmas-forest")).toBeInTheDocument();
    // the existing milestone panel and its counter are untouched
    expect(screen.getByTestId("progress-bar")).toBeInTheDocument();
    expect(screen.getByTestId("milestone-reached")).toBeInTheDocument();
  });

  it("measures the campaign against the live total the Forest was given", () => {
    renderWithTheme(
      <Forest {...defaultForest} christmasForest treeCount={340} />,
    );
    expect(screen.getByTestId("christmas-forest-status")).toHaveTextContent(
      "10 trees to the Christmas goal",
    );
  });

  it("always tells the two ways the forest grows, campaign or not", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    expect(screen.getByTestId("forest-way-daily")).toBeInTheDocument();
    expect(screen.getByTestId("forest-way-community")).toBeInTheDocument();
  });
});
