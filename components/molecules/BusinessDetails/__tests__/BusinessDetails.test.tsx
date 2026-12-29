import { screen } from "@testing-library/react";

import { BUSINESS_DETAILS } from "@constants";
import { renderWithTheme } from "@test-utils/renderWithTheme";

import BusinessDetails from "../index";

describe("BusinessDetails", () => {
  it("renders the legal identity of the business", () => {
    renderWithTheme(<BusinessDetails />);

    expect(screen.getByText(BUSINESS_DETAILS.name)).toBeInTheDocument();
    expect(
      screen.getByText(/Piet Heinstraat 12, 7511 JE Enschede, The Netherlands/),
    ).toBeInTheDocument();
    expect(screen.getByText(/KVK: 86233858/)).toBeInTheDocument();
    expect(screen.getByText(/VAT ID: NL004214781B58/)).toBeInTheDocument();
  });

  it("links the email address with mailto", () => {
    renderWithTheme(<BusinessDetails />);

    expect(
      screen.getByRole("link", { name: BUSINESS_DETAILS.email }),
    ).toHaveAttribute("href", `mailto:${BUSINESS_DETAILS.email}`);
  });

  it("does not expose a phone number", () => {
    renderWithTheme(<BusinessDetails />);

    expect(screen.queryByText(/\+66|tel:/i)).not.toBeInTheDocument();
  });

  it("renders the address, KVK, VAT and email in the three-row layout, without repeating the name", () => {
    renderWithTheme(<BusinessDetails layout="rows" />);

    expect(screen.getByText(/Piet Heinstraat 12/)).toBeInTheDocument();
    expect(screen.getByText(/KVK: 86233858/)).toBeInTheDocument();
    expect(screen.getByText(/VAT ID: NL004214781B58/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: BUSINESS_DETAILS.email, hidden: true }),
    ).toHaveAttribute("href", `mailto:${BUSINESS_DETAILS.email}`);
    // The More sheet shows the name in its brand signature.
    expect(screen.queryByText(BUSINESS_DETAILS.name)).not.toBeInTheDocument();
  });

  it("reports a click on the email in the three-row layout", () => {
    const onEmailClick = jest.fn();
    // jsdom cannot follow a mailto: link: cancel the navigation.
    const stop = (event: MouseEvent) => event.preventDefault();
    document.addEventListener("click", stop);
    renderWithTheme(
      <BusinessDetails layout="rows" onEmailClick={onEmailClick} />,
    );

    screen
      .getByRole("link", { name: BUSINESS_DETAILS.email, hidden: true })
      .click();
    document.removeEventListener("click", stop);

    expect(onEmailClick).toHaveBeenCalledTimes(1);
  });

  it("gives the privacy policy its own line in the three-row layout only", () => {
    const { unmount } = renderWithTheme(<BusinessDetails />);
    const inlineVat = screen.getByText(/VAT ID: NL004214781B58/).parentElement;
    expect(inlineVat).toContainElement(
      screen.getByRole("link", { name: "Privacy policy" }),
    );
    unmount();

    renderWithTheme(<BusinessDetails layout="rows" />);
    const rowsVat = screen.getByText(/VAT ID: NL004214781B58/).parentElement;
    expect(rowsVat).not.toContainElement(
      screen.getByRole("link", { name: "Privacy policy" }),
    );
  });

  it("links to the privacy policy in both layouts", () => {
    const { unmount } = renderWithTheme(<BusinessDetails />);
    expect(
      screen.getByRole("link", { name: "Privacy policy" }),
    ).toHaveAttribute("href", "/privacy");
    unmount();

    renderWithTheme(<BusinessDetails layout="rows" />);
    expect(
      screen.getByRole("link", { name: "Privacy policy" }),
    ).toHaveAttribute("href", "/privacy");
  });

  it("links to the accessibility statement in both layouts, before the privacy policy", () => {
    const { unmount } = renderWithTheme(<BusinessDetails />);
    const inline = screen.getAllByRole("link").map((link) => link.textContent);
    expect(
      screen.getByRole("link", { name: "Accessibility statement" }),
    ).toHaveAttribute("href", "/accessibility");
    // The privacy policy stays the last link: it is the More sheet's last tab stop.
    expect(inline.at(-1)).toBe("Privacy policy");
    unmount();

    renderWithTheme(<BusinessDetails layout="rows" />);
    const rows = screen.getAllByRole("link").map((link) => link.textContent);
    expect(
      screen.getByRole("link", { name: "Accessibility statement" }),
    ).toHaveAttribute("href", "/accessibility");
    expect(rows.at(-1)).toBe("Privacy policy");
  });

  it("tucks the address, email, KVK and VAT into a closed disclosure in the three-row layout", () => {
    const { container } = renderWithTheme(<BusinessDetails layout="rows" />);

    const details = container.querySelector("details");
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute("open");
    expect(screen.getByText("Legal information").tagName).toBe("SUMMARY");
    // Still in the page, just collapsed: nothing was removed.
    expect(details).toContainElement(screen.getByText(/Piet Heinstraat 12/));
    expect(details).toContainElement(screen.getByText(/KVK: 86233858/));
    expect(details).toContainElement(
      screen.getByText(/VAT ID: NL004214781B58/),
    );
    expect(details).toContainElement(
      screen.getByRole("link", { name: BUSINESS_DETAILS.email, hidden: true }),
    );
    // The two legal links stay outside it.
    expect(details).not.toContainElement(
      screen.getByRole("link", { name: "Accessibility statement" }),
    );
    expect(details).not.toContainElement(
      screen.getByRole("link", { name: "Privacy policy" }),
    );
  });

  it("shows the full details inline in the footer layout, with no disclosure", () => {
    const { container } = renderWithTheme(<BusinessDetails />);

    expect(container.querySelector("details")).toBeNull();
    expect(screen.getByText(/Piet Heinstraat 12/)).toBeVisible();
  });
});
