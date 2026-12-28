import { findSamePageLink } from "../samePageLink";

const clickOn = (
  html: string,
  init: ConstructorParameters<typeof MouseEvent>[1] = {},
): HTMLAnchorElement | null => {
  document.body.innerHTML = html;
  const link = document.querySelector("a") as HTMLAnchorElement;
  let found: HTMLAnchorElement | null = null;
  const listener = (event: MouseEvent) => {
    found = findSamePageLink(event);
    event.preventDefault();
  };
  document.addEventListener("click", listener);
  link.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, ...init }),
  );
  document.removeEventListener("click", listener);
  return found;
};

describe("findSamePageLink", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/privacy");
  });

  afterEach(() => {
    window.history.replaceState(null, "", "/");
    document.body.innerHTML = "";
  });

  it("finds a link to the current page", () => {
    expect(clickOn('<a href="/privacy">Privacy</a>')).not.toBeNull();
  });

  it("ignores a trailing slash", () => {
    expect(clickOn('<a href="/privacy/">Privacy</a>')).not.toBeNull();
  });

  it("ignores a link to another page, another language or another site", () => {
    expect(clickOn('<a href="/accessibility">A</a>')).toBeNull();
    expect(clickOn('<a href="/it/privacy">P</a>')).toBeNull();
    expect(clickOn('<a href="https://example.com/privacy">P</a>')).toBeNull();
  });

  it("leaves a link with a #hash to its own handlers", () => {
    expect(clickOn('<a href="/privacy#cookies">P</a>')).toBeNull();
  });

  it("ignores clicks that open somewhere else", () => {
    expect(clickOn('<a href="/privacy" target="_blank">P</a>')).toBeNull();
    expect(clickOn('<a href="/privacy">P</a>', { metaKey: true })).toBeNull();
    expect(clickOn('<a href="/privacy">P</a>', { button: 1 })).toBeNull();
  });
});
