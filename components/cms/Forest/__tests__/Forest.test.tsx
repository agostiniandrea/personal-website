import { useRouter } from "next/router";

import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { blockBrowserStorage } from "@test-utils/blockBrowserStorage";
import { renderWithTheme } from "@test-utils/renderWithTheme";

import Forest from "../index";
import {
  defaultForest,
  fullStatForest,
  minimalForest,
  oneStatForest,
  twoStatForest,
} from "../model";

jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

const mockUseRouter = useRouter as jest.Mock;

describe("Forest", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("renders correctly with all props", () => {
    const { container } = renderWithTheme(<Forest {...defaultForest} />);
    expect(container).toMatchSnapshot();
  });

  it("renders correctly with minimal props", () => {
    const { container } = renderWithTheme(<Forest {...minimalForest} />);
    expect(container).toMatchSnapshot();
  });

  it("renders the section heading", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      defaultForest.heading!,
    );
  });

  it("renders the CTA heading", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(
      defaultForest.ctaHeading!,
    );
  });

  it("renders the plant button", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    expect(
      screen.getByRole("button", { name: defaultForest.ctaButtonLabel }),
    ).toBeInTheDocument();
  });

  it("renders the forest progress toward the next milestone", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    // treeCount 34, so the first rung at 50 is still ahead → 68%
    expect(screen.getByText("68% towards next milestone")).toBeInTheDocument();
  });

  describe("milestone ladder", () => {
    it("shows the monthly pulse only when trees landed this month", () => {
      const { rerender } = renderWithTheme(<Forest {...defaultForest} />);
      expect(screen.queryByTestId("month-pulse")).not.toBeInTheDocument();

      rerender(<Forest {...defaultForest} monthTreeCount={8} />);
      expect(screen.getByTestId("month-pulse")).toHaveTextContent(
        "+8 this month",
      );
    });

    it("counts towards the first rung before it is reached", () => {
      renderWithTheme(<Forest {...defaultForest} treeCount={34} />);
      expect(screen.getByText("34 / 50 trees")).toBeInTheDocument();
      expect(screen.queryByTestId("milestone-reached")).not.toBeInTheDocument();
    });

    /* Landing exactly on a rung keeps it as the target: the panel reads as a
       completed milestone, and only the next tree starts the climb to the one
       after. */
    it("holds a reached rung as completed until it is exceeded", () => {
      renderWithTheme(<Forest {...defaultForest} treeCount={50} />);
      expect(screen.getByText("50 / 50 trees")).toBeInTheDocument();
      expect(screen.getByTestId("milestone-reached")).toHaveTextContent(
        "50 trees reached",
      );
      expect(screen.getByTestId("milestone-reached")).toHaveAttribute(
        "data-complete",
        "true",
      );
    });

    it("moves on to the next rung one tree later, with the cumulative count", () => {
      renderWithTheme(<Forest {...defaultForest} treeCount={51} />);
      expect(screen.getByText("51 / 100 trees")).toBeInTheDocument();
      expect(screen.queryByText(/^1 \/ 100/)).not.toBeInTheDocument();
      expect(screen.getByTestId("milestone-reached")).not.toHaveAttribute(
        "data-complete",
      );
    });

    it("keeps the badge while climbing to the next rung", () => {
      renderWithTheme(<Forest {...defaultForest} treeCount={83} />);
      expect(screen.getByText("83 / 100 trees")).toBeInTheDocument();
      expect(screen.getByTestId("milestone-reached")).toHaveTextContent(
        "50 trees reached",
      );
    });

    /* The step is 100 from the second rung on, so the ladder needs no list and
       nothing to maintain when one falls. */
    it("steps by a hundred past the first rung", () => {
      const { rerender } = renderWithTheme(
        <Forest {...defaultForest} treeCount={100} />,
      );
      expect(screen.getByText("100 / 100 trees")).toBeInTheDocument();
      expect(screen.getByTestId("milestone-reached")).toHaveTextContent(
        "100 trees reached",
      );

      rerender(<Forest {...defaultForest} treeCount={1_240} />);
      expect(screen.getByText("1240 / 1300 trees")).toBeInTheDocument();
      expect(screen.getByTestId("milestone-reached")).toHaveTextContent(
        "1200 trees reached",
      );
    });

    /* The milestone boundaries, end to end: the cumulative count stays in the
       numerator and the target advances only once the count exceeds it. The
       bar's fill itself is covered by milestoneProgress. */
    it.each([
      [199, "199 / 200 trees", false],
      [200, "200 / 200 trees", true],
      [201, "201 / 300 trees", false],
      [202, "202 / 300 trees", false],
      [250, "250 / 300 trees", false],
      [299, "299 / 300 trees", false],
      [300, "300 / 300 trees", true],
      [301, "301 / 400 trees", false],
    ])("reads %i trees as %s (complete: %s)", (count, text, complete) => {
      renderWithTheme(<Forest {...defaultForest} treeCount={count} />);
      expect(screen.getByText(text)).toBeInTheDocument();
      const badge = screen.getByTestId("milestone-reached");
      if (complete) {
        expect(badge).toHaveAttribute("data-complete", "true");
      } else {
        expect(badge).not.toHaveAttribute("data-complete");
      }
      expect(badge).toHaveTextContent(
        `${Math.floor(count / 100) * 100} trees reached`,
      );
      // The real Tree-Nation total stays visible and untouched.
      expect(screen.getAllByText(String(count)).length).toBeGreaterThan(0);
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    });

    it("reports the percentage only while no rung has fallen", () => {
      const { rerender } = renderWithTheme(
        <Forest {...defaultForest} treeCount={47} />,
      );
      expect(
        screen.getByText("94% towards next milestone"),
      ).toBeInTheDocument();

      // Past the first rung the badge takes the slot: a milestone outranks a
      // percentage that will reset anyway.
      rerender(<Forest {...defaultForest} treeCount={60} />);
      expect(
        screen.queryByText(/towards next milestone/),
      ).not.toBeInTheDocument();
    });

    it("survives an empty forest", () => {
      renderWithTheme(<Forest {...defaultForest} treeCount={0} />);
      expect(screen.getByText("0 / 50 trees")).toBeInTheDocument();
      expect(screen.queryByTestId("milestone-reached")).not.toBeInTheDocument();
    });
  });

  describe("tree count label", () => {
    it("keeps the English text without a CMS override", () => {
      renderWithTheme(<Forest {...defaultForest} treeCountLabel={undefined} />);
      expect(
        screen.getByText("Trees planted since May 2026"),
      ).toBeInTheDocument();
    });

    it("is localised in Italian without a CMS override", () => {
      mockUseRouter.mockReturnValue({ locale: "it" });
      renderWithTheme(<Forest {...defaultForest} treeCountLabel={undefined} />);
      expect(
        screen.getByText("Alberi piantati da maggio 2026"),
      ).toBeInTheDocument();
      expect(
        screen.queryByText("Trees planted since May 2026"),
      ).not.toBeInTheDocument();
    });

    it("still lets an explicit CMS label win", () => {
      renderWithTheme(<Forest {...defaultForest} treeCountLabel="CMS label" />);
      expect(screen.getByText("CMS label")).toBeInTheDocument();
    });
  });

  it("names the forest total only once, in the panel that tracks it", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    // The CTA card shows the number under its own caption; "My forest" belongs
    // to the progress panel, where it pairs with "Feedback impact". Both on
    // one narrow screen read as a duplicate.
    expect(screen.getAllByText(/my forest/i)).toHaveLength(1);
  });

  describe("species detail", () => {
    const species = [
      {
        label: "Sengon",
        scientific: "Paraserianthes falcataria",
        category: "Fast-growing",
        origin: "Native",
        co2Kg: 400,
      },
    ];

    it("says what a species is instead of only naming it", () => {
      renderWithTheme(<Forest {...defaultForest} forestSpecies={species} />);
      const block = screen.getByTestId("species-detail");
      expect(block).toHaveTextContent("Sengon");
      expect(block).toHaveTextContent("Paraserianthes falcataria");
      expect(block).toHaveTextContent("fast-growing, native");
      expect(block).toHaveTextContent("400 kg CO₂ over its life");
    });

    it("keeps each separator with the clause it closes", () => {
      renderWithTheme(<Forest {...defaultForest} forestSpecies={species} />);
      // A narrow screen was breaking before the "·", opening a line with it.
      // The non-breaking space ties it to the text on its left.
      const text = screen.getByTestId("species-detail").textContent ?? "";
      expect(text).toContain("\u00a0·");
      expect(text).not.toMatch(/\s\u0020·/);
    });

    it("keeps the plain name badges when Tree-Nation told us nothing", () => {
      renderWithTheme(<Forest {...defaultForest} forestSpecies={[]} />);
      expect(screen.queryByTestId("species-detail")).not.toBeInTheDocument();
      // The CMS names still render, so the card never loses its species.
      expect(
        screen.getByText(defaultForest.seasonProjectSpecies![0]),
      ).toBeInTheDocument();
    });

    it("omits the CO₂ figure when Tree-Nation has none", () => {
      renderWithTheme(
        <Forest
          {...defaultForest}
          forestSpecies={[{ ...species[0], co2Kg: 0 }]}
        />,
      );
      expect(screen.getByTestId("species-detail")).not.toHaveTextContent("kg");
    });
  });

  describe("current and earlier feedback project", () => {
    const twoSpecies = [
      {
        label: "Mangrove Cannonball Tree",
        scientific: "Xylocarpus granatum",
        category: "Plant",
        origin: "Native",
        co2Kg: 100,
      },
      {
        label: "Black mangrove",
        scientific: "Bruguiera gymnorhiza",
        category: "Plant",
        origin: "Native",
        co2Kg: 100,
      },
    ];
    it("says whose tree is whose when a card has the two species of a pair", () => {
      renderWithTheme(<Forest {...defaultForest} forestSpecies={twoSpecies} />);
      const rows = screen.getByTestId("species-detail").querySelectorAll("li");
      expect(rows[0]).toHaveTextContent("Mangrove Cannonball Tree");
      expect(rows[0]).toHaveTextContent("for the contributor");
      expect(rows[1]).toHaveTextContent("Black mangrove");
      expect(rows[1]).toHaveTextContent("matched by me");
    });

    it("assigns no role when the species are not a pair", () => {
      renderWithTheme(
        <Forest {...defaultForest} forestSpecies={[twoSpecies[0]]} />,
      );
      const block = screen.getByTestId("species-detail");
      expect(block).not.toHaveTextContent("for the contributor");
      expect(block).not.toHaveTextContent("matched by me");
    });

    it("labels the card without naming a season when the CMS gives no label", () => {
      renderWithTheme(
        <Forest {...defaultForest} seasonProjectLabel={undefined} />,
      );
      const panel = screen.getByTestId("season-project");
      expect(panel).toHaveTextContent("Current feedback project");
      expect(panel).not.toHaveTextContent(/season/i);
    });

    it("localizes that default label", () => {
      mockUseRouter.mockReturnValue({ locale: "it" });
      renderWithTheme(
        <Forest {...defaultForest} seasonProjectLabel={undefined} />,
      );
      expect(screen.getByTestId("season-project")).toHaveTextContent(
        "Progetto attuale dei feedback",
      );
    });

    it("lists the earlier campaigns in one format, each with its month", () => {
      renderWithTheme(
        <Forest
          {...defaultForest}
          seasonProjectName="Plant to Stop Poverty"
          seasonProjectUrl="https://tree-nation.com/projects/plant-to-stop-poverty"
        />,
      );
      const list = screen.getByTestId("earlier-campaigns");
      expect(list).toHaveTextContent("Earlier campaigns");
      const java = screen.getByTestId(
        "earlier-campaign-community-reforestation-in-java-1",
      );
      expect(java).toHaveTextContent(
        "August 2026 · Community Reforestation in Indonesia · Indonesia · Tropical community reforestation · 18 trees · 3.6 t CO₂",
      );
      // Tree-Nation's own count for the project (19) is not what is shown: it
      // includes a tree that was not planted for feedback.
      expect(java).not.toHaveTextContent("19");
      // Only the project name is the link, not the whole line.
      const link = within(java).getByRole("link", {
        name: "Community Reforestation in Indonesia",
      });
      expect(link).toHaveAttribute(
        "href",
        "https://tree-nation.com/projects/community-reforestation-in-java-1",
      );
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link).toHaveStyleRule("text-decoration", "underline");
      expect(link).toHaveTextContent(/^Community Reforestation in Indonesia$/);
    });

    it("lists them without needing Tree-Nation's project list", () => {
      renderWithTheme(
        <Forest
          {...defaultForest}
          seasonProjectName="Plant to Stop Poverty"
          forestProjects={[]}
        />,
      );
      expect(
        screen.getByTestId(
          "earlier-campaign-community-reforestation-in-java-1",
        ),
      ).toBeInTheDocument();
    });

    it("does not list a campaign while the card still shows that project", () => {
      renderWithTheme(
        <Forest
          {...defaultForest}
          seasonProjectName="Community Reforestation in Indonesia"
        />,
      );
      expect(
        screen.queryByTestId(
          "earlier-campaign-community-reforestation-in-java-1",
        ),
      ).not.toBeInTheDocument();
    });

    it("localizes the earlier campaigns", () => {
      mockUseRouter.mockReturnValue({ locale: "it" });
      renderWithTheme(
        <Forest {...defaultForest} seasonProjectName="Plant to Stop Poverty" />,
      );
      expect(screen.getByTestId("earlier-campaigns")).toHaveTextContent(
        "Campagne precedenti",
      );
      expect(
        screen.getByTestId(
          "earlier-campaign-community-reforestation-in-java-1",
        ),
      ).toHaveTextContent(
        "Agosto 2026 · Community Reforestation in Indonesia · Indonesia · Riforestazione tropicale di comunità · 18 alberi · 3,6 t CO₂",
      );
    });
  });

  describe("where the forest grows", () => {
    const projects = [
      {
        id: 568,
        name: "Plant to Stop Poverty",
        slug: "pstp",
        country: "TZ",
        trees: 22,
      },
      { id: 450, name: "Bore", slug: "bore", country: "KE", trees: 5 },
    ];

    it("lists each project with its tree count and country name", () => {
      renderWithTheme(<Forest {...defaultForest} forestProjects={projects} />);
      const block = screen.getByTestId("forest-spread");
      expect(block).toHaveTextContent("22");
      expect(block).toHaveTextContent("Plant to Stop Poverty");
      // The API gives ISO codes; the UI resolves them for the active locale.
      expect(block).toHaveTextContent("Tanzania");
      expect(block).toHaveTextContent("Kenya");
    });

    it("does not repeat a country the project name already carries", () => {
      renderWithTheme(
        <Forest
          {...defaultForest}
          forestProjects={[
            {
              id: 692,
              name: "Community Reforestation in Indonesia",
              slug: "cri",
              country: "ID",
              trees: 5,
            },
          ]}
        />,
      );
      const block = screen.getByTestId("forest-spread");
      expect(block).toHaveTextContent("Community Reforestation in Indonesia");
      expect(block.textContent?.match(/Indonesia/g)).toHaveLength(1);
    });

    it("is omitted when Tree-Nation gave us nothing", () => {
      renderWithTheme(<Forest {...defaultForest} forestProjects={[]} />);
      expect(screen.queryByTestId("forest-spread")).not.toBeInTheDocument();
    });

    it("falls back to the raw code for an unknown country", () => {
      renderWithTheme(
        <Forest
          {...defaultForest}
          forestProjects={[
            { id: 101, name: "Somewhere", slug: "s", country: "", trees: 1 },
          ]}
        />,
      );
      expect(screen.getByTestId("forest-spread")).toHaveTextContent(
        "Somewhere",
      );
    });
  });

  it("places the four blocks so each column tells one story", () => {
    renderWithTheme(
      <Forest
        {...defaultForest}
        forestProjects={[
          { id: 450, name: "Bore", slug: "bore", country: "KE", trees: 5 },
        ]}
      />,
    );
    // One 2x2 grid: mine on the left, the community's on the right, and the
    // two lower blocks share a row so their top rules line up.
    expect(screen.getByTestId("forest-spread")).toHaveStyleRule(
      "grid-area",
      "spread",
    );
    // The community wrapper dissolves (display: contents) so its three lines
    // can take grid rows of their own, facing the progress rows opposite.
    expect(screen.getByTestId("feedback-impact")).toHaveStyleRule(
      "display",
      "contents",
    );
    expect(screen.getByTestId("season-project")).toHaveStyleRule(
      "grid-area",
      "project",
    );
  });

  it("renders the community impact block from real community data", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    const block = screen.getByTestId("feedback-impact");
    expect(block).toHaveTextContent("4 trees grown through portfolio feedback");
    expect(block).toHaveTextContent("2 meaningful contributions");
    expect(block).toHaveTextContent("2 trees planted for each");
  });

  it("keeps the standalone Tree-Nation link below the card, separate from the popover", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Forest {...defaultForest} />);
    const linkName = /View the forest on Tree-Nation/i;
    const standalone = screen.getByRole("link", { name: linkName });
    expect(standalone).toHaveAttribute(
      "href",
      "https://tree-nation.com/profile/andrea-agostini",
    );

    // Opening the popover adds its own link; the standalone one stays.
    await user.click(
      screen.getByRole("button", { name: /Certified by Tree-Nation/i }),
    );
    const links = screen.getAllByRole("link", { name: linkName });
    expect(links).toHaveLength(2);
    expect(links[1]).toHaveAttribute("href", standalone.getAttribute("href")!);
  });

  it("explains in the popover that the two counts may differ, in English and Italian", async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithTheme(<Forest {...defaultForest} />);
    await user.click(
      screen.getByRole("button", { name: /Certified by Tree-Nation/i }),
    );
    expect(
      screen.getByText("Tree-Nation’s count may differ from this site."),
    ).toBeInTheDocument();
    unmount();

    mockUseRouter.mockReturnValue({ locale: "it" });
    renderWithTheme(<Forest {...defaultForest} />);
    await user.click(
      screen.getByRole("button", { name: /Certificato da Tree-Nation/i }),
    );
    expect(
      screen.getByText(
        "Il conteggio di Tree-Nation può differire da quello di questo sito.",
      ),
    ).toBeInTheDocument();
  });

  it("puts the certification badge beside the dynamic tree count, closed by default", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    const badge = screen.getByRole("button", {
      name: /Certified by Tree-Nation/i,
    });
    expect(badge).toHaveAttribute("aria-expanded", "false");
    expect(badge.closest("div")).toHaveTextContent(
      String(defaultForest.treeCount),
    );
    expect(document.querySelector("[data-widget-type]")).toBeNull();
  });

  it("localizes the certification badge", () => {
    mockUseRouter.mockReturnValue({ locale: "it" });
    renderWithTheme(<Forest {...defaultForest} />);
    expect(
      screen.getByRole("button", { name: /Certificato da Tree-Nation/i }),
    ).toBeInTheDocument();
  });

  it("renders the season project panel with species and project link", () => {
    renderWithTheme(<Forest {...defaultForest} />);
    const panel = screen.getByTestId("season-project");
    expect(panel).toHaveTextContent(defaultForest.seasonProjectName!);
    expect(panel).toHaveTextContent(
      "10 trees · 2 species · 1 t CO2 lifetime estimate",
    );
    defaultForest.seasonProjectSpecies!.forEach((species) => {
      expect(screen.getByText(species)).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /View project/i })).toHaveAttribute(
      "href",
      defaultForest.seasonProjectUrl,
    );
  });

  it("hides the season project panel when no project name is provided", () => {
    renderWithTheme(<Forest {...minimalForest} />);
    expect(screen.queryByTestId("season-project")).not.toBeInTheDocument();
  });

  describe("CO₂ metric with clarification tooltip", () => {
    it("renders the structured metric line with a subscripted 2", () => {
      renderWithTheme(<Forest {...defaultForest} />);
      const stats = screen.getByTestId("project-stats");
      expect(stats).toHaveTextContent(
        "10 trees · 2 species · 1 t CO2 lifetime estimate",
      );
      const sub = stats.querySelector("sub");
      expect(sub).not.toBeNull();
      expect(sub).toHaveTextContent("2");
    });

    it("falls back to the legacy stats string without structured values", () => {
      renderWithTheme(
        <Forest
          {...defaultForest}
          seasonProjectTreesCount={undefined}
          seasonProjectCo2Kg={undefined}
        />,
      );
      expect(screen.getByTestId("project-stats")).toHaveTextContent(
        defaultForest.seasonProjectStats!,
      );
      expect(
        screen.queryByRole("button", { name: /CO₂ estimate/i }),
      ).not.toBeInTheDocument();
    });

    it("opens the tooltip with the exact copy and wires aria-describedby", async () => {
      const user = userEvent.setup();
      renderWithTheme(<Forest {...defaultForest} />);
      const trigger = screen.getByRole("button", {
        name: "About the CO₂ estimate",
      });
      await user.click(trigger);
      const tooltip = screen.getByRole("tooltip");
      expect(tooltip).toHaveTextContent(
        "Estimated CO₂ capture over the trees’ expected lifetime, based on Tree-Nation data.",
      );
      expect(trigger).toHaveAttribute("aria-describedby", tooltip.id);
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });

    it("renders the exact localized Italian label and copy", async () => {
      const user = userEvent.setup();
      mockUseRouter.mockReturnValue({ locale: "it" });
      renderWithTheme(<Forest {...defaultForest} treesLabel="alberi" />);

      const trigger = screen.getByRole("button", {
        name: "Informazioni sulla stima della CO₂",
      });
      expect(screen.getByTestId("project-stats")).toHaveTextContent(
        "10 alberi · 2 specie · 1 t CO2 stima sul ciclo di vita",
      );
      await user.click(trigger);

      expect(screen.getByRole("tooltip")).toHaveTextContent(
        "Stima della CO₂ assorbita durante il ciclo di vita previsto degli alberi, basata sui dati di Tree-Nation.",
      );
    });
  });

  it("opens the modal when Plant button is clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Forest {...defaultForest} />);
    const btn = screen.getByRole("button", {
      name: defaultForest.ctaButtonLabel,
    });
    await user.click(btn);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes the modal when ✕ is clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Forest {...defaultForest} />);
    await user.click(
      screen.getByRole("button", { name: defaultForest.ctaButtonLabel }),
    );
    const closeBtn = screen.getByRole("button", { name: "Close" });
    await user.click(closeBtn);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  describe("Prolific usability study", () => {
    const COMPLETION_URL =
      "https://app.prolific.com/submissions/complete?cc=ABC123";
    const SESSION = {
      prolificPid: "5f2a1b9c4d3e2f1a0b9c8d7e",
      studyId: "60d5f8a2b1c3d4e5f6a7b8c9",
      sessionId: "70e6a9b3c2d4e5f6a7b8c9d0",
    };
    const originalUrl = process.env.NEXT_PUBLIC_PROLIFIC_COMPLETION_URL;
    let fetchMock: jest.Mock;

    /* Walks the whole four-step form, which is the only way to reach the
       success step where the return link lives. */
    const submitFeedback = async () => {
      const user = userEvent.setup();
      renderWithTheme(<Forest {...defaultForest} />);
      await user.click(
        screen.getByRole("button", { name: defaultForest.ctaButtonLabel }),
      );
      await user.click(screen.getByRole("button", { name: /continue/i }));
      await user.click(screen.getByRole("button", { name: "UX" }));
      await user.click(screen.getByRole("button", { name: /continue/i }));
      await user.type(
        screen.getByLabelText("Your feedback"),
        "The navigation was clear enough to follow.",
      );
      await user.click(screen.getByRole("button", { name: /continue/i }));
      await user.click(screen.getByRole("button", { name: "Send" }));
    };

    const submittedBody = () =>
      JSON.parse(fetchMock.mock.calls[0][1].body as string);

    /* The header ✕ is also named "Close", so the success step's own button is
       the one carrying that as visible text rather than as a label. */
    const successCloseButton = () =>
      screen
        .getAllByRole("button", { name: "Close" })
        .find((button) => button.textContent === "Close");

    beforeEach(() => {
      sessionStorage.clear();
      localStorage.clear();
      fetchMock = jest.fn().mockResolvedValue({ ok: true });
      global.fetch = fetchMock as unknown as typeof fetch;
      process.env.NEXT_PUBLIC_PROLIFIC_COMPLETION_URL = COMPLETION_URL;
    });

    afterEach(() => {
      process.env.NEXT_PUBLIC_PROLIFIC_COMPLETION_URL = originalUrl;
    });

    it("sends the participant identifiers and offers the way back", async () => {
      sessionStorage.setItem("prolific-session", JSON.stringify(SESSION));
      await submitFeedback();

      expect(submittedBody().prolific).toEqual(SESSION);

      const returnLink = screen.getByTestId("prolific-complete");
      expect(returnLink).toHaveAttribute("href", COMPLETION_URL);
      expect(returnLink).toHaveTextContent("Return to Prolific");
      expect(successCloseButton()).toBeUndefined();
    });

    it("never leaks the identifiers into the page", async () => {
      sessionStorage.setItem("prolific-session", JSON.stringify(SESSION));
      await submitFeedback();

      expect(document.body.textContent).not.toContain(SESSION.prolificPid);
    });

    /* The whole point of requirement 3: an ordinary visitor's experience is
       byte-for-byte the one that shipped before the study existed. */
    it("leaves an ordinary submission untouched", async () => {
      await submitFeedback();

      expect(submittedBody().prolific).toBeUndefined();
      expect(successCloseButton()).toBeInTheDocument();
      expect(screen.queryByTestId("prolific-complete")).not.toBeInTheDocument();
    });

    it("shows no return link when no study is configured", async () => {
      delete process.env.NEXT_PUBLIC_PROLIFIC_COMPLETION_URL;
      sessionStorage.setItem("prolific-session", JSON.stringify(SESSION));
      await submitFeedback();

      expect(submittedBody().prolific).toEqual(SESSION);
      expect(successCloseButton()).toBeInTheDocument();
    });

    /* The feedback is saved server-side before the browser writes its
       "feedback sent" convenience flag, so a refused write must never turn a
       successful submission into an error screen, nor hide the way back to
       Prolific. */
    describe("when browser storage refuses to write", () => {
      const ERROR = /Something went wrong/;

      afterEach(() => jest.restoreAllMocks());

      it("still reaches the success step and the Prolific return link when only localStorage fails", async () => {
        sessionStorage.setItem("prolific-session", JSON.stringify(SESSION));
        blockBrowserStorage("local");
        await submitFeedback();

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(submittedBody().prolific).toEqual(SESSION);
        const returnLink = screen.getByTestId("prolific-complete");
        expect(returnLink).toHaveAttribute("href", COMPLETION_URL);
        expect(screen.queryByText(ERROR)).not.toBeInTheDocument();
      });

      it("still reaches the success step for an ordinary visitor", async () => {
        blockBrowserStorage("local");
        await submitFeedback();

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(submittedBody().prolific).toBeUndefined();
        expect(successCloseButton()).toBeInTheDocument();
        expect(screen.queryByText(ERROR)).not.toBeInTheDocument();
      });

      /* Known limit, kept from the original design: the study ids live in
         sessionStorage, so with ALL storage blocked a participant cannot be
         recognised and is an ordinary visitor. The submission itself must
         still succeed. */
      it("with every store blocked, the submission still succeeds, as an ordinary one", async () => {
        sessionStorage.setItem("prolific-session", JSON.stringify(SESSION));
        blockBrowserStorage();
        await submitFeedback();

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(submittedBody().prolific).toBeUndefined();
        expect(successCloseButton()).toBeInTheDocument();
        expect(
          screen.queryByTestId("prolific-complete"),
        ).not.toBeInTheDocument();
        expect(screen.queryByText(ERROR)).not.toBeInTheDocument();
      });
    });

    /* A request that did not succeed is still an error and records nothing,
       including the duplicate-submission answer. What changed is only the
       wording: a 429 now says it is a cooldown instead of "something went
       wrong" (see the failed-submissions block at the end of this file). */
    describe("when the submission itself is not accepted", () => {
      const ERROR = /Something went wrong/;
      const COOLDOWN = /feedback from you has already been received/;

      afterEach(() => jest.restoreAllMocks());

      it("reports an already-recorded submission as an error and sets no flag", async () => {
        sessionStorage.setItem("prolific-session", JSON.stringify(SESSION));
        fetchMock.mockResolvedValue({ ok: false, status: 429 });
        await submitFeedback();

        expect(await screen.findByText(COOLDOWN)).toBeInTheDocument();
        expect(screen.queryByText(ERROR)).not.toBeInTheDocument();
        expect(
          screen.queryByTestId("prolific-complete"),
        ).not.toBeInTheDocument();
        expect(localStorage.getItem("forest-feedback-submitted")).toBeNull();
      });

      it("reports a network failure as an error, with storage blocked or not", async () => {
        blockBrowserStorage("local");
        fetchMock.mockRejectedValue(new Error("offline"));
        await submitFeedback();

        expect(await screen.findByText(ERROR)).toBeInTheDocument();
        expect(successCloseButton()).toBeUndefined();
      });
    });
  });

  describe("marketing attribution", () => {
    const ATTRIBUTION = {
      source: "reddit",
      medium: "paid_social",
      campaign: "forest200",
    };
    const PROLIFIC_SESSION = {
      prolificPid: "5f2a1b9c4d3e2f1a0b9c8d7e",
      studyId: "60d5f8a2b1c3d4e5f6a7b8c9",
      sessionId: "70e6a9b3c2d4e5f6a7b8c9d0",
    };
    let fetchMock: jest.Mock;

    const submitFeedback = async () => {
      const user = userEvent.setup();
      renderWithTheme(<Forest {...defaultForest} />);
      await user.click(
        screen.getByRole("button", { name: defaultForest.ctaButtonLabel }),
      );
      await user.click(screen.getByRole("button", { name: /continue/i }));
      await user.click(screen.getByRole("button", { name: "UX" }));
      await user.click(screen.getByRole("button", { name: /continue/i }));
      await user.type(
        screen.getByLabelText("Your feedback"),
        "The navigation was clear enough to follow.",
      );
      await user.click(screen.getByRole("button", { name: /continue/i }));
      await user.click(screen.getByRole("button", { name: "Send" }));
    };

    const submittedBody = () =>
      JSON.parse(fetchMock.mock.calls[0][1].body as string);

    beforeEach(() => {
      sessionStorage.clear();
      localStorage.clear();
      fetchMock = jest.fn().mockResolvedValue({ ok: true });
      global.fetch = fetchMock as unknown as typeof fetch;
    });

    it("sends the stored attribution with the submission", async () => {
      sessionStorage.setItem(
        "marketing-attribution",
        JSON.stringify(ATTRIBUTION),
      );
      await submitFeedback();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0][0]).toBe("/api/feedback");
      expect(submittedBody().attribution).toEqual(ATTRIBUTION);
      expect(submittedBody().prolific).toBeUndefined();
    });

    it("sends nothing extra for a direct visitor", async () => {
      await submitFeedback();

      expect(submittedBody()).not.toHaveProperty("attribution");
      expect(submittedBody()).not.toHaveProperty("prolific");
      expect(submittedBody()).toMatchObject({
        category: "UX",
        message: "The navigation was clear enough to follow.",
      });
    });

    it("re-validates a hand-edited stored value before sending it", async () => {
      sessionStorage.setItem(
        "marketing-attribution",
        JSON.stringify({ source: "<script>", medium: "Social" }),
      );
      await submitFeedback();

      expect(submittedBody().attribution).toEqual({ medium: "social" });
    });

    it("leaves a Prolific submission exactly as it was", async () => {
      sessionStorage.setItem(
        "prolific-session",
        JSON.stringify(PROLIFIC_SESSION),
      );
      sessionStorage.setItem(
        "marketing-attribution",
        JSON.stringify(ATTRIBUTION),
      );
      await submitFeedback();

      expect(submittedBody().prolific).toEqual(PROLIFIC_SESSION);
      expect(submittedBody().attribution).toBeUndefined();
    });

    it("still shows the normal success step after an attributed submission", async () => {
      sessionStorage.setItem(
        "marketing-attribution",
        JSON.stringify(ATTRIBUTION),
      );
      await submitFeedback();

      expect(screen.queryByTestId("prolific-complete")).not.toBeInTheDocument();
      expect(localStorage.getItem("forest-feedback-submitted")).toBe("true");
    });
  });

  describe("device, browser and OS", () => {
    const IPHONE_UA =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
    const ATTRIBUTION = { source: "reddit", campaign: "forest200" };
    const PROLIFIC_SESSION = {
      prolificPid: "5f2a1b9c4d3e2f1a0b9c8d7e",
      studyId: "60d5f8a2b1c3d4e5f6a7b8c9",
      sessionId: "70e6a9b3c2d4e5f6a7b8c9d0",
    };
    const originalUserAgent = Object.getOwnPropertyDescriptor(
      window.navigator,
      "userAgent",
    );
    let fetchMock: jest.Mock;

    const submitFeedback = async () => {
      const user = userEvent.setup();
      renderWithTheme(<Forest {...defaultForest} />);
      await user.click(
        screen.getByRole("button", { name: defaultForest.ctaButtonLabel }),
      );
      await user.click(screen.getByRole("button", { name: /continue/i }));
      await user.click(screen.getByRole("button", { name: "UX" }));
      await user.click(screen.getByRole("button", { name: /continue/i }));
      await user.type(
        screen.getByLabelText("Your feedback"),
        "The navigation was clear enough to follow.",
      );
      await user.click(screen.getByRole("button", { name: /continue/i }));
      await user.click(screen.getByRole("button", { name: "Send" }));
    };

    const submittedBody = () =>
      JSON.parse(fetchMock.mock.calls[0][1].body as string);

    beforeEach(() => {
      sessionStorage.clear();
      localStorage.clear();
      fetchMock = jest.fn().mockResolvedValue({ ok: true });
      global.fetch = fetchMock as unknown as typeof fetch;
      Object.defineProperty(window.navigator, "userAgent", {
        value: IPHONE_UA,
        configurable: true,
      });
    });

    afterEach(() => {
      if (originalUserAgent) {
        Object.defineProperty(window.navigator, "userAgent", originalUserAgent);
      }
    });

    it("sends the three labels read from the visitor's browser", async () => {
      await submitFeedback();

      expect(submittedBody().environment).toEqual({
        deviceType: "mobile",
        browser: "Safari",
        os: "iOS",
      });
    });

    it("never sends the raw user agent", async () => {
      await submitFeedback();

      expect(fetchMock.mock.calls[0][1].body).not.toContain("iPhone");
    });

    it("sends them alongside the UTM attribution, which is unchanged", async () => {
      sessionStorage.setItem(
        "marketing-attribution",
        JSON.stringify(ATTRIBUTION),
      );
      await submitFeedback();

      expect(submittedBody().attribution).toEqual(ATTRIBUTION);
      expect(submittedBody().environment).toMatchObject({ os: "iOS" });
    });

    it("sends them alongside the Prolific identifiers, which are unchanged", async () => {
      sessionStorage.setItem(
        "prolific-session",
        JSON.stringify(PROLIFIC_SESSION),
      );
      await submitFeedback();

      expect(submittedBody().prolific).toEqual(PROLIFIC_SESSION);
      expect(submittedBody().environment).toMatchObject({ os: "iOS" });
    });
  });

  describe("the current campaign and the campaign history", () => {
    const UPDATES_URL =
      "https://tree-nation.com/projects/plant-to-stop-poverty/updates";
    const current = {
      ...defaultForest,
      seasonProjectName: "Plant to Stop Poverty",
      seasonProjectMeta: "Tanzania · Reforestation",
      seasonProjectUrl: UPDATES_URL,
      seasonProjectSpecies: ["Trichilia emetica", "Artocarpus heterophyllus"],
    };
    it("sends the campaign link to the Tree-Nation updates page, still clickable", () => {
      renderWithTheme(<Forest {...current} />);
      const link = within(screen.getByTestId("season-project")).getByRole(
        "link",
        { name: /View project/ },
      );
      expect(link).toHaveAttribute("href", UPDATES_URL);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    });

    it("connects feedback to the planting in one sentence", () => {
      renderWithTheme(<Forest {...current} />);
      expect(screen.getByTestId("campaign-gifts-intro")).toHaveTextContent(
        "Your feedback grows a forest. For every contribution, I also plant trees myself to make the impact grow further.",
      );
    });

    it("tells the two gifts apart by name and by purpose", () => {
      renderWithTheme(<Forest {...current} />);
      const owner = screen.getByTestId("gift-owner");
      const matching = screen.getByTestId("gift-matching");

      expect(owner).toHaveTextContent("Feedback owner gift");
      expect(owner).toHaveTextContent(
        "dedicated to the person who sent the feedback",
      );
      expect(matching).toHaveTextContent("Personal matching gift");
      expect(matching).toHaveTextContent(
        "My own additional planting, matching the feedback owner’s gift.",
      );
    });

    it("keeps each species with its own certificate", () => {
      renderWithTheme(<Forest {...current} />);
      const owner = screen.getByTestId("gift-owner");
      const matching = screen.getByTestId("gift-matching");

      expect(owner).toHaveTextContent("5 × Trichilia emetica");
      expect(owner).toHaveTextContent("Tanzania");
      expect(owner).toHaveTextContent("500 kg CO₂");
      expect(owner).toHaveTextContent("Tree-Nation certificate 10069506");
      expect(owner).not.toHaveTextContent("10069510");
      expect(owner).not.toHaveTextContent("Artocarpus");

      expect(matching).toHaveTextContent("5 × Artocarpus heterophyllus");
      expect(matching).toHaveTextContent("Tanzania");
      expect(matching).toHaveTextContent("500 kg CO₂");
      expect(matching).toHaveTextContent("Tree-Nation certificate 10069510");
      expect(matching).not.toHaveTextContent("10069506");
      expect(matching).not.toHaveTextContent("Trichilia");
    });

    it("never says the contributor paid for the trees", () => {
      renderWithTheme(<Forest {...current} />);
      expect(screen.getByTestId("campaign-gifts")).not.toHaveTextContent(
        /\b(paid|pay|your money|you fund)\b/i,
      );
    });

    it("labels the project as the current one", () => {
      renderWithTheme(<Forest {...current} />);
      expect(screen.getByText("Current feedback project")).toBeInTheDocument();
    });

    it("keeps campaigns 1 and 2 as history under the current one, newest first", () => {
      renderWithTheme(<Forest {...current} />);

      const list = screen.getByTestId("earlier-campaigns");
      expect(list).toHaveTextContent("Earlier campaigns");
      const items = within(list).getAllByRole("listitem");
      expect(items).toHaveLength(2);

      const mkussu = items[0];
      expect(mkussu).toHaveTextContent(
        "October 2026 · Replanting the burnt Mkussu Forest · Tanzania · Mangrove restoration · 12 trees · 1.2 t CO₂",
      );
      expect(
        within(mkussu).getByRole("link", {
          name: "Replanting the burnt Mkussu Forest",
        }),
      ).toHaveAttribute(
        "href",
        "https://tree-nation.com/projects/replanting-the-burnt-mkussu-forest",
      );

      const java = items[1];
      expect(java).toHaveTextContent(
        "August 2026 · Community Reforestation in Indonesia · Indonesia · Tropical community reforestation · 18 trees · 3.6 t CO₂",
      );
      expect(
        within(java).getByRole("link", {
          name: "Community Reforestation in Indonesia",
        }),
      ).toHaveAttribute(
        "href",
        "https://tree-nation.com/projects/community-reforestation-in-java-1",
      );
    });

    it("keeps the history apart from the current campaign: the gifts are not in it", () => {
      renderWithTheme(<Forest {...current} />);
      expect(screen.getByTestId("earlier-campaigns")).not.toHaveTextContent(
        "certificate",
      );
      expect(screen.getByTestId("season-project")).toContainElement(
        screen.getByTestId("campaign-gifts"),
      );
    });

    it("does not list Mkussu as history while the card is still on it", () => {
      renderWithTheme(<Forest {...defaultForest} />);
      expect(
        screen.queryByTestId(
          "earlier-campaign-replanting-the-burnt-mkussu-forest",
        ),
      ).not.toBeInTheDocument();
      expect(screen.queryByTestId("campaign-gifts")).not.toBeInTheDocument();
      expect(
        screen.getByText("Replanting the burnt Mkussu Forest"),
      ).toBeVisible();
    });

    it("shows no gifts for a project that has none", () => {
      renderWithTheme(
        <Forest
          {...current}
          seasonProjectName="Another project"
          seasonProjectUrl="https://tree-nation.com/projects/another-project"
        />,
      );
      expect(screen.queryByTestId("campaign-gifts")).not.toBeInTheDocument();
    });

    it("says it all in Italian too", () => {
      mockUseRouter.mockReturnValue({ locale: "it" });
      renderWithTheme(<Forest {...current} />);

      expect(screen.getByTestId("campaign-gifts-intro")).toHaveTextContent(
        "Il tuo feedback fa crescere una foresta.",
      );
      expect(screen.getByTestId("gift-owner")).toHaveTextContent(
        "Regalo per chi lascia il feedback",
      );
      expect(screen.getByTestId("gift-owner")).toHaveTextContent(
        "Certificato Tree-Nation 10069506",
      );
      expect(screen.getByTestId("gift-matching")).toHaveTextContent(
        "Il mio regalo di abbinamento",
      );
      expect(screen.getByTestId("gift-matching")).toHaveTextContent(
        "Certificato Tree-Nation 10069510",
      );
      expect(screen.getByTestId("earlier-campaigns")).toHaveTextContent(
        "Campagne precedenti",
      );
      expect(
        screen.getByTestId(
          "earlier-campaign-replanting-the-burnt-mkussu-forest",
        ),
      ).toHaveTextContent(
        "Ottobre 2026 · Replanting the burnt Mkussu Forest · Tanzania · Ripristino delle mangrovie · 12 alberi · 1,2 t CO₂",
      );
    });
  });

  describe("stats section visibility", () => {
    const getStatItems = (container: HTMLElement) =>
      container.querySelectorAll("[data-testid='stat-item']");

    it("hides stats when no stats are positive", () => {
      const { container } = renderWithTheme(
        <Forest
          {...defaultForest}
          insightsCollectedCount={0}
          treesDedicatedCount={0}
          improvementsShippedCount={0}
        />,
      );
      expect(getStatItems(container).length).toBe(0);
    });

    it("hides stats when only one stat is positive", () => {
      const { container } = renderWithTheme(<Forest {...oneStatForest} />);
      expect(getStatItems(container).length).toBe(0);
    });

    it("shows stats when two stats are positive", () => {
      const { container } = renderWithTheme(<Forest {...twoStatForest} />);
      expect(getStatItems(container).length).toBe(2);
    });

    it("shows all three stats when all are positive", () => {
      const { container } = renderWithTheme(<Forest {...fullStatForest} />);
      expect(getStatItems(container).length).toBe(3);
    });

    it("renders the real stat values on first render, before any intersection", () => {
      const { container } = renderWithTheme(<Forest {...fullStatForest} />);
      const numbers = Array.from(getStatItems(container)).map(
        (item) => item.firstElementChild?.textContent,
      );
      expect(numbers).toEqual([
        String(fullStatForest.insightsCollectedCount),
        String(fullStatForest.treesDedicatedCount),
        String(fullStatForest.improvementsShippedCount),
      ]);
    });
  });
});

describe("Forest — milestone leaf and call to action", () => {
  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("follows the automatic milestone ladder", () => {
    for (const [count, progress, badge] of [
      [200, "200 / 200 trees", "200 trees reached"],
      [205, "205 / 300 trees", "200 trees reached"],
      [300, "300 / 300 trees", "300 trees reached"],
      [301, "301 / 400 trees", "300 trees reached"],
    ] as const) {
      const { unmount } = renderWithTheme(
        <Forest {...defaultForest} treeCount={count} />,
      );
      expect(screen.getByText(progress)).toBeInTheDocument();
      expect(screen.getByTestId("milestone-reached")).toHaveTextContent(badge);
      expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
      // The real Tree-Nation total stays visible and untouched.
      expect(screen.getByText(String(count))).toBeInTheDocument();
      unmount();
    }
  });

  /* The leaf from the hero badge, beside the count. It is the Tree-Nation
     certification button wearing the milestone mark, so nothing is lost: same
     name, same popover, one control instead of a leaf plus a check. */
  it("carries the hero's gold leaf beside the count as the certification button", () => {
    renderWithTheme(<Forest {...defaultForest} treeCount={200} />);
    const button = screen.getByRole("button", {
      name: /Certified by Tree-Nation/i,
    });
    const counter = screen.getByText("200").parentElement!;
    expect(counter).toContainElement(button);
    const leaf = button.querySelector('svg[data-icon="milestone-leaf"]');
    expect(leaf).not.toBeNull();
    expect(leaf).toHaveAttribute("aria-hidden", "true");
    expect(leaf).toHaveStyleRule("color", "var(--color-milestone)");
    // Replaced, not duplicated: no check mark next to the leaf.
    expect(counter.querySelector("svg.lucide-badge-check")).toBeNull();
    expect(button).toHaveAttribute("aria-haspopup", "dialog");
    // The number itself stays teal.
    expect(screen.getByText("200")).toHaveStyleRule(
      "color",
      "var(--color-highlight)",
    );
  });

  /* The leaf and its sparkles are one group: softened at rest, full strength on
     hover, keyboard focus or while the popover is open. */
  it("softens the leaf group at rest and brings it to full strength on hover and focus", () => {
    renderWithTheme(<Forest {...defaultForest} treeCount={200} />);
    const group = screen
      .getByRole("button", { name: /Certified by Tree-Nation/i })
      .closest("span[class]")!.parentElement!;
    expect(group).toHaveStyleRule("opacity", "0.85");
    expect(group).toHaveStyleRule("opacity", "1", {
      media: "(hover:hover)",
      modifier: ":hover",
    });
    expect(group).toHaveStyleRule("opacity", "1", {
      modifier: ":focus-within",
    });
  });

  it("still opens the Tree-Nation popover from the leaf", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Forest {...defaultForest} treeCount={200} />);
    const button = screen.getByRole("button", {
      name: /Certified by Tree-Nation/i,
    });
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  /* One rule for the motif: while a milestone is behind us, the leaf closes the
     bar, rides the count and marks the hero badge. The bar itself stays teal. */
  it("closes the progress bar with the gold leaf once a milestone is reached", () => {
    renderWithTheme(<Forest {...defaultForest} treeCount={200} />);
    const bar = screen.getByTestId("progress-bar");
    const leaf = bar.querySelector('svg[data-icon="milestone-leaf"]');
    expect(leaf).not.toBeNull();
    expect(leaf).toHaveStyleRule("color", "var(--color-milestone)");
    expect(bar.lastElementChild).toBe(leaf);
  });

  it("keeps the leaf at the end of the bar while climbing to the next milestone", () => {
    renderWithTheme(<Forest {...defaultForest} treeCount={250} />);
    expect(
      screen
        .getByTestId("progress-bar")
        .querySelector('svg[data-icon="milestone-leaf"]'),
    ).not.toBeNull();
    expect(screen.getByText("250 / 300 trees")).toBeInTheDocument();
  });

  it("shows no leaf on the bar before the first milestone", () => {
    renderWithTheme(<Forest {...defaultForest} treeCount={34} />);
    expect(
      screen
        .getByTestId("progress-bar")
        .querySelector('svg[data-icon="milestone-leaf"]'),
    ).toBeNull();
  });

  it("sets the reached badge in gold", () => {
    renderWithTheme(<Forest {...defaultForest} treeCount={200} />);
    expect(screen.getByTestId("milestone-reached")).toHaveStyleRule(
      "color",
      "var(--color-milestone)",
    );
  });

  it("keeps the plain check on the button before the first milestone", () => {
    renderWithTheme(<Forest {...defaultForest} treeCount={34} />);
    const counter = screen.getByText("34").parentElement!;
    expect(counter.querySelector('svg[data-icon="milestone-leaf"]')).toBeNull();
    expect(counter.querySelector("svg.lucide-badge-check")).not.toBeNull();
  });

  it("renders the Contentful heading, body and button", () => {
    const cms = {
      ctaHeading: "CMS heading",
      ctaBody: "CMS body copy",
      ctaButtonLabel: "CMS button",
    };
    renderWithTheme(<Forest {...defaultForest} {...cms} treeCount={179} />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(
      "CMS heading",
    );
    expect(screen.getByText("CMS body copy")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "CMS button" }),
    ).toBeInTheDocument();
    expect(screen.getByText("179 / 200 trees")).toBeInTheDocument();
  });

  it("keeps the monthly pulse and the Feedback Impact card", () => {
    renderWithTheme(
      <Forest {...defaultForest} treeCount={179} monthTreeCount={8} />,
    );
    expect(screen.getByTestId("month-pulse")).toHaveTextContent(
      "+8 this month",
    );
    expect(screen.getByTestId("feedback-impact")).toBeInTheDocument();
  });
});

/* ---------------------------------------------------------------------------
 * Failed submissions: the form says which kind of failure it was
 * ------------------------------------------------------------------------- */

describe("Forest feedback form — failed submissions", () => {
  type Locale = "en" | "it";

  const LABELS = {
    en: {
      next: /continue/i,
      send: "Send",
      textarea: "Your feedback",
      back: /^back$/i,
    },
    it: {
      next: /continua/i,
      send: "Invia",
      textarea: "Il tuo feedback",
      back: /^indietro$/i,
    },
  } as const;

  const GENERIC = {
    en: /Something went wrong/,
    it: /Qualcosa è andato storto/,
  } as const;
  const CONTENT = {
    en: /I couldn't accept this message/,
    it: /Non ho potuto accettare questo messaggio/,
  } as const;
  const COOLDOWN = {
    en: /feedback from you has already been received recently/,
    it: /ho già ricevuto un tuo feedback di recente/,
  } as const;

  let fetchMock: jest.Mock;

  const respond = (status: number, body?: unknown) =>
    fetchMock.mockResolvedValue({
      ok: false,
      status,
      ...(body !== undefined && { json: async () => body }),
    });

  /* Walks the form to the last step and presses Send. */
  const submitFeedback = async (locale: Locale = "en") => {
    mockUseRouter.mockReturnValue({ locale });
    const labels = LABELS[locale];
    const user = userEvent.setup();
    renderWithTheme(<Forest {...defaultForest} />);
    await user.click(
      screen.getByRole("button", { name: defaultForest.ctaButtonLabel }),
    );
    await user.click(screen.getByRole("button", { name: labels.next }));
    await user.click(screen.getByRole("button", { name: "UX" }));
    await user.click(screen.getByRole("button", { name: labels.next }));
    await user.type(
      screen.getByLabelText(labels.textarea),
      "The navigation was clear enough to follow.",
    );
    await user.click(screen.getByRole("button", { name: labels.next }));
    await user.click(screen.getByRole("button", { name: labels.send }));
    return user;
  };

  beforeEach(() => {
    mockUseRouter.mockReturnValue({ locale: "en" });
    sessionStorage.clear();
    localStorage.clear();
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(["en", "it"] as const)(
    "tells a visitor whose content was refused to edit it (%s)",
    async (locale) => {
      respond(400, {
        error: "This message can't be accepted.",
        code: "content_rejected",
      });
      await submitFeedback(locale);

      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent(CONTENT[locale]);
      expect(alert).toHaveAttribute("data-error-kind", "content");
      expect(screen.queryByText(GENERIC[locale])).not.toBeInTheDocument();
      expect(screen.queryByText(COOLDOWN[locale])).not.toBeInTheDocument();
    },
  );

  it.each(["en", "it"] as const)(
    "tells a visitor who hit the cooldown to come back later (%s)",
    async (locale) => {
      respond(429, { error: "You've already submitted feedback recently." });
      await submitFeedback(locale);

      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent(COOLDOWN[locale]);
      expect(alert).toHaveAttribute("data-error-kind", "cooldown");
      expect(screen.queryByText(GENERIC[locale])).not.toBeInTheDocument();
      expect(screen.queryByText(CONTENT[locale])).not.toBeInTheDocument();
    },
  );

  it("recognises a 429 whatever the body looks like", async () => {
    respond(429);
    await submitFeedback();

    expect(await screen.findByText(COOLDOWN.en)).toBeInTheDocument();
  });

  it.each([
    ["a server error", 500, { error: "Failed to save feedback" }],
    ["a 400 that is not a content refusal", 400, { error: "Invalid email" }],
    ["a 400 with no body", 400, undefined],
    ["a misconfigured server", 500, undefined],
  ])("keeps the generic message for %s", async (_label, status, body) => {
    respond(status, body);
    await submitFeedback();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(GENERIC.en);
    expect(alert).toHaveAttribute("data-error-kind", "generic");
  });

  it("keeps the generic message when the 400 body is not JSON", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => {
        throw new SyntaxError("Unexpected token <");
      },
    });
    await submitFeedback();

    expect(await screen.findByRole("alert")).toHaveTextContent(GENERIC.en);
  });

  it("keeps the generic message when the network fails", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    await submitFeedback();

    expect(await screen.findByRole("alert")).toHaveTextContent(GENERIC.en);
  });

  it("never records a refused submission as sent", async () => {
    respond(400, { error: "x", code: "content_rejected" });
    await submitFeedback();
    await screen.findByRole("alert");

    expect(localStorage.getItem("forest-feedback-submitted")).toBeNull();
    expect(screen.queryByText("Thank you.")).not.toBeInTheDocument();
  });

  it("clears the message when the visitor goes back to edit", async () => {
    respond(400, { error: "x", code: "content_rejected" });
    const user = await submitFeedback();
    await screen.findByRole("alert");

    await user.click(screen.getByRole("button", { name: LABELS.en.back }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("lets a corrected message go through afterwards", async () => {
    respond(400, { error: "x", code: "content_rejected" });
    const user = await submitFeedback();
    await screen.findByRole("alert");

    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    await user.click(screen.getByRole("button", { name: LABELS.en.send }));

    expect(await screen.findByText("Thank you.")).toBeInTheDocument();
  });

  it("stops the message field at the length the API accepts", async () => {
    mockUseRouter.mockReturnValue({ locale: "en" });
    const user = userEvent.setup();
    renderWithTheme(<Forest {...defaultForest} />);
    await user.click(
      screen.getByRole("button", { name: defaultForest.ctaButtonLabel }),
    );
    await user.click(screen.getByRole("button", { name: /continue/i }));
    await user.click(screen.getByRole("button", { name: "UX" }));
    await user.click(screen.getByRole("button", { name: /continue/i }));

    expect(screen.getByLabelText("Your feedback")).toHaveAttribute(
      "maxlength",
      "2000",
    );
  });
});
