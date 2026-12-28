import { useEffect } from "react";

const withoutTrailingSlash = (pathname: string) =>
  pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;

/**
 * The link a plain click landed on, when it points at the page already open:
 * same site, same path and query, and no #hash (a hash is a place on the page,
 * and its own handlers take care of it). Clicks that open somewhere else (a
 * modifier key, a middle click, a new tab, a download) are not "the same page".
 */
export function findSamePageLink(event: MouseEvent): HTMLAnchorElement | null {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return null;
  }
  const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>(
    "a[href]",
  );
  if (!anchor || anchor.hasAttribute("download")) return null;
  if (anchor.target && anchor.target !== "_self") return null;

  const destination = new URL(anchor.href, window.location.href);
  if (
    destination.origin !== window.location.origin ||
    destination.hash !== "" ||
    destination.search !== window.location.search ||
    withoutTrailingSlash(destination.pathname) !==
      withoutTrailingSlash(window.location.pathname)
  ) {
    return null;
  }
  return anchor;
}

/**
 * Clicking a link to the page you are already on does nothing in the router:
 * no navigation, so no scroll either. A link is a way to "go to" that page, so
 * it brings you to the top of it. Links that do navigate keep the router's own
 * behaviour (new pages open at the top).
 */
export function useScrollToTopOnSamePageLink() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      // Something else already handled this click (e.g. the header logo).
      if (event.defaultPrevented) return;
      if (!findSamePageLink(event)) return;
      window.scrollTo({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        left: 0,
        top: 0,
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}
