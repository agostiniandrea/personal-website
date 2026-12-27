import {
  EARLIER_CAMPAIGNS,
  giftsForProject,
  JAVA_CAMPAIGN,
  MKUSSU_CAMPAIGN,
  projectSlugFromUrl,
  STOP_POVERTY_CAMPAIGN,
} from "../feedbackCampaigns";

describe("projectSlugFromUrl", () => {
  it("reads the slug at the end of a project URL", () => {
    expect(
      projectSlugFromUrl(
        "https://tree-nation.com/projects/plant-to-stop-poverty",
      ),
    ).toBe("plant-to-stop-poverty");
  });

  it("gives the same project for its /updates page", () => {
    expect(
      projectSlugFromUrl(
        "https://tree-nation.com/projects/plant-to-stop-poverty/updates",
      ),
    ).toBe("plant-to-stop-poverty");
    expect(
      projectSlugFromUrl(
        "https://tree-nation.com/projects/plant-to-stop-poverty/updates/",
      ),
    ).toBe("plant-to-stop-poverty");
  });

  it("ignores a query string and a fragment", () => {
    expect(
      projectSlugFromUrl(
        "https://tree-nation.com/projects/plant-to-stop-poverty/updates?x=1#top",
      ),
    ).toBe("plant-to-stop-poverty");
  });

  it("reads the other projects the same way as before", () => {
    expect(
      projectSlugFromUrl(
        "https://tree-nation.com/projects/replanting-the-burnt-mkussu-forest",
      ),
    ).toBe("replanting-the-burnt-mkussu-forest");
  });

  it("returns nothing for a missing URL", () => {
    expect(projectSlugFromUrl(undefined)).toBeUndefined();
    expect(projectSlugFromUrl(null)).toBeUndefined();
    expect(projectSlugFromUrl("")).toBeUndefined();
  });
});

describe("the closed campaigns are kept exactly as they were", () => {
  it("keeps campaign 1, the Indonesia project, with its 18 feedback trees", () => {
    expect(JAVA_CAMPAIGN).toEqual({
      slug: "community-reforestation-in-java-1",
      url: "https://tree-nation.com/projects/community-reforestation-in-java-1",
      name: "Community Reforestation in Indonesia",
      meta: "Indonesia · Tropical community reforestation",
      metaIt: "Indonesia · Riforestazione tropicale di comunità",
      month: "2026-08",
      trees: 18,
      co2Kg: 3600,
    });
  });

  it("keeps campaign 2, Mkussu, with the figures and species it was shown with", () => {
    expect(MKUSSU_CAMPAIGN).toEqual({
      slug: "replanting-the-burnt-mkussu-forest",
      url: "https://tree-nation.com/projects/replanting-the-burnt-mkussu-forest",
      name: "Replanting the burnt Mkussu Forest",
      meta: "Tanzania · Mangrove restoration",
      metaIt: "Tanzania · Ripristino delle mangrovie",
      month: "2026-10",
      trees: 12,
      co2Kg: 1200,
      species: ["Mangrove Cannonball Tree", "Black Mangrove"],
    });
  });
});

describe("the tree gifts of the current campaign", () => {
  const gifts = STOP_POVERTY_CAMPAIGN.gifts;
  const owner = gifts.find((gift) => gift.kind === "owner");
  const matching = gifts.find((gift) => gift.kind === "matching");

  it("has exactly two, one for the feedback owner and one matching it", () => {
    expect(gifts.map((gift) => gift.kind)).toEqual(["owner", "matching"]);
  });

  it("pairs each species with its own certificate, never the other's", () => {
    expect(owner).toMatchObject({
      trees: 5,
      species: "Trichilia emetica",
      country: "Tanzania",
      co2Kg: 500,
      certificate: "10069506",
    });
    expect(matching).toMatchObject({
      trees: 5,
      species: "Artocarpus heterophyllus",
      country: "Tanzania",
      co2Kg: 500,
      certificate: "10069510",
    });
  });

  it("belongs to the Plant to Stop Poverty project and no other", () => {
    expect(STOP_POVERTY_CAMPAIGN.slug).toBe("plant-to-stop-poverty");
    expect(giftsForProject("plant-to-stop-poverty")).toBe(gifts);
    expect(giftsForProject(MKUSSU_CAMPAIGN.slug)).toBeNull();
    expect(giftsForProject(JAVA_CAMPAIGN.slug)).toBeNull();
    expect(giftsForProject(undefined)).toBeNull();
  });
});

describe("the earlier campaigns list", () => {
  it("lists the closed campaigns newest first", () => {
    expect(EARLIER_CAMPAIGNS.map((campaign) => campaign.slug)).toEqual([
      MKUSSU_CAMPAIGN.slug,
      JAVA_CAMPAIGN.slug,
    ]);
    const months = EARLIER_CAMPAIGNS.map((campaign) => campaign.month);
    expect([...months].sort().reverse()).toEqual(months);
  });
});
