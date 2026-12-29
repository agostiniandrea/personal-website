import { useRouter } from "next/router";

import { act, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { OPEN_FEEDBACK_EVENT } from "@lib/utils/feedbackEvents";
import { renderWithTheme } from "@test-utils/renderWithTheme";

import HeroForest from "../HeroForest";
import Forest from "../index";
import { defaultForest } from "../model";

jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

const mockUseRouter = useRouter as jest.Mock;

describe("HeroForest", () => {
  let scrollIntoView: jest.Mock;

  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
    scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
  });

  afterEach(() => {
    document.getElementById("forest")?.remove();
  });

  const addForest = (visible: boolean) => {
    const forest = document.createElement("section");
    forest.id = "forest";
    forest.getClientRects = () =>
      (visible ? [{}] : []) as unknown as DOMRectList;
    document.body.appendChild(forest);
  };

  it("states what the Forest is and how the two trees work", () => {
    renderWithTheme(<HeroForest treeCount={314} />);
    expect(screen.getByText("The Forest Project")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Your feedback grows real trees." }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "One tree every day. Two trees for every meaningful contribution.",
      ),
    ).toBeInTheDocument();
  });

  it("shows the live count it was given, never a typed one", () => {
    const { rerender } = renderWithTheme(<HeroForest treeCount={314} />);
    expect(screen.getByTestId("hero-forest-count")).toHaveTextContent("314");

    rerender(<HeroForest treeCount={341} />);
    expect(screen.getByTestId("hero-forest-count")).toHaveTextContent("341");
  });

  describe("outside the campaign", () => {
    it("reads against the next milestone, with no seasonal label", () => {
      renderWithTheme(<HeroForest treeCount={314} />);
      expect(
        screen.queryByTestId("hero-forest-season"),
      ).not.toBeInTheDocument();
      expect(screen.getByTestId("hero-forest-goal")).toHaveTextContent("400");
      expect(screen.getByTestId("hero-forest-goal")).toHaveTextContent(
        "Next milestone",
      );
      expect(screen.getByTestId("hero-forest-status")).toHaveTextContent(
        "300 trees reached · 78% towards next milestone",
      );
    });

    it("exposes the milestone bar as a progressbar", () => {
      renderWithTheme(<HeroForest treeCount={314} />);
      const bar = screen.getByRole("progressbar");
      expect(bar).toHaveAttribute("aria-valuemax", "400");
      expect(bar).toHaveAttribute("aria-valuenow", "314");
    });
  });

  it("has no seasonal decoration outside the campaign", () => {
    renderWithTheme(<HeroForest treeCount={314} />);
    expect(screen.queryByTestId("pine-bough")).not.toBeInTheDocument();
  });

  describe("during the campaign", () => {
    it("adds the seasonal label and the Christmas goal", () => {
      renderWithTheme(<HeroForest christmasForest treeCount={314} />);
      expect(screen.getByTestId("hero-forest-season")).toHaveTextContent(
        "New Year Forest 2027",
      );
      expect(screen.getByTestId("hero-forest-goal")).toHaveTextContent("350");
      expect(screen.getByTestId("hero-forest-status")).toHaveTextContent(
        "36 trees to the year-end goal",
      );
    });

    it("keeps the strip free of decoration: no bough, garland or lights", () => {
      renderWithTheme(<HeroForest christmasForest treeCount={314} />);
      for (const id of ["pine-bough", "light-string", "evergreen-sprig"]) {
        expect(screen.queryByTestId(id)).not.toBeInTheDocument();
      }
    });

    it("makes 350 the primary target and only mentions the Dream Goal", () => {
      renderWithTheme(<HeroForest christmasForest treeCount={314} />);
      expect(screen.getByTestId("hero-forest-goal")).toHaveTextContent("350");
      expect(screen.getByTestId("hero-forest-goal")).not.toHaveTextContent(
        "400",
      );
      expect(screen.getByTestId("hero-forest-dream")).toHaveTextContent(
        "Dream Goal: 400",
      );
    });

    it("celebrates the goal and points at the next stop once 350 is reached", () => {
      renderWithTheme(<HeroForest christmasForest treeCount={352} />);
      const status = screen.getByTestId("hero-forest-status");
      expect(status).toHaveTextContent("350 trees. Year-end goal achieved!");
      expect(status).toHaveTextContent("Next stop: 400 – New Year Dream.");
      expect(status).toHaveTextContent("48 trees to go");
      expect(screen.queryByTestId("hero-forest-dream")).not.toBeInTheDocument();
    });

    it("makes the Dream Goal the primary figure once 350 is reached", () => {
      renderWithTheme(<HeroForest christmasForest treeCount={352} />);
      expect(screen.getByTestId("hero-forest-goal")).toHaveTextContent("400");
      expect(screen.getByTestId("hero-forest-goal")).toHaveTextContent(
        "Dream Goal",
      );
      expect(screen.getByTestId("hero-forest-goal")).not.toHaveTextContent(
        "350",
      );
    });

    it("keeps the bar's accessible reading unchanged once 350 is reached", () => {
      renderWithTheme(<HeroForest christmasForest treeCount={352} />);
      const bar = screen.getByRole("progressbar");
      expect(bar).toHaveAttribute("aria-valuenow", "352");
      expect(bar).toHaveAttribute(
        "aria-valuetext",
        "Year-end goal reached · 48 trees to the Dream Goal",
      );
    });

    it("celebrates in Italian too", () => {
      mockUseRouter.mockReturnValue({ locale: "it" });
      renderWithTheme(<HeroForest christmasForest treeCount={352} />);
      const status = screen.getByTestId("hero-forest-status");
      expect(status).toHaveTextContent(
        "350 alberi. Obiettivo di fine anno raggiunto!",
      );
      expect(status).toHaveTextContent(
        "Prossima tappa: 400 – Sogno di Capodanno.",
      );
    });

    describe("once the Dream Goal is passed", () => {
      it("thanks the community instead of naming a next stop", () => {
        renderWithTheme(<HeroForest christmasForest treeCount={411} />);
        const status = screen.getByTestId("hero-forest-status");
        expect(status).toHaveTextContent("400 Trees. One Growing Community.");
        expect(status).toHaveTextContent(
          "Together, we’ve grown beyond our 400-tree dream goal. And we’re just getting started.",
        );
        expect(status).not.toHaveTextContent("Next stop");
        expect(status).not.toHaveTextContent("to go");
        expect(
          screen.queryByTestId("hero-forest-dream"),
        ).not.toBeInTheDocument();
      });

      it("keeps the Dream Goal as the figure, never the 350 that is long behind", () => {
        renderWithTheme(<HeroForest christmasForest treeCount={411} />);
        expect(screen.getByTestId("hero-forest-count")).toHaveTextContent(
          "411",
        );
        expect(screen.getByTestId("hero-forest-goal")).toHaveTextContent("400");
        expect(screen.getByTestId("hero-forest-goal")).toHaveTextContent(
          "Dream Goal",
        );
        expect(screen.getByTestId("hero-forest-goal")).not.toHaveTextContent(
          "350",
        );
      });

      it("says it in Italian too", () => {
        mockUseRouter.mockReturnValue({ locale: "it" });
        renderWithTheme(<HeroForest christmasForest treeCount={411} />);
        const status = screen.getByTestId("hero-forest-status");
        expect(status).toHaveTextContent(
          "400 alberi. Una comunità che cresce.",
        );
        expect(status).toHaveTextContent(
          "Insieme siamo andati oltre il nostro sogno di 400 alberi. E siamo solo all’inizio.",
        );
      });
    });

    it("keeps the permanent panel whole: only the seasonal parts change", () => {
      renderWithTheme(<HeroForest christmasForest treeCount={314} />);
      expect(screen.getByText("The Forest Project")).toBeInTheDocument();
      expect(screen.getByTestId("hero-forest-count")).toHaveTextContent("314");
      expect(screen.getByTestId("hero-forest-feedback")).toBeInTheDocument();
    });

    it("reads the same count on a bar that ends at the Dream Goal", () => {
      renderWithTheme(<HeroForest christmasForest treeCount={314} />);
      const bar = screen.getByRole("progressbar");
      expect(bar).toHaveAttribute("aria-valuemax", "400");
      expect(bar).toHaveAttribute("aria-valuenow", "314");
    });
  });

  it("asks for the existing feedback modal", () => {
    const onRequest = jest.fn();
    window.addEventListener(OPEN_FEEDBACK_EVENT, onRequest);
    renderWithTheme(<HeroForest treeCount={314} />);
    fireEvent.click(screen.getByRole("button", { name: "Leave feedback" }));
    expect(onRequest).toHaveBeenCalledTimes(1);
    window.removeEventListener(OPEN_FEEDBACK_EVENT, onRequest);
  });

  it("links to the Forest and glides there when it is on the page", () => {
    addForest(true);
    renderWithTheme(<HeroForest treeCount={314} />);
    const link = screen.getByRole("link", { name: /Explore the Forest/ });
    expect(link).toHaveAttribute("href", "#forest");
    expect(fireEvent.click(link)).toBe(false);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it("leaves the hash change to the tab bar when the Forest is hidden", () => {
    addForest(false);
    renderWithTheme(<HeroForest treeCount={314} />);
    const notPrevented = fireEvent.click(
      screen.getByRole("link", { name: /Explore the Forest/ }),
    );
    expect(notPrevented).toBe(true);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("renders in Italian", () => {
    mockUseRouter.mockReturnValue({ locale: "it" });
    renderWithTheme(<HeroForest christmasForest treeCount={314} />);
    expect(screen.getByText("Il progetto Forest")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Il tuo feedback fa crescere alberi veri.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Un albero ogni giorno. Due alberi per ogni contributo significativo.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByTestId("hero-forest-status")).toHaveTextContent(
      "36 alberi all’obiettivo di fine anno",
    );
    expect(
      screen.getByRole("button", { name: "Lascia un feedback" }),
    ).toBeInTheDocument();
  });
});

describe("Forest modal requested from the hero", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
  });

  it("opens the same feedback modal the Plant button opens", async () => {
    renderWithTheme(<Forest {...defaultForest} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event(OPEN_FEEDBACK_EVENT));
    });
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
