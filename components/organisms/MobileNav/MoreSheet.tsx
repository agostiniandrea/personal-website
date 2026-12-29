import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useRouter } from "next/router";

import {
  ArrowDown,
  Briefcase,
  ChevronRight,
  Crosshair,
  Globe,
  Leaf,
  X,
} from "lucide-react";
import styled, { keyframes } from "styled-components";

import BrandLogo from "@components/atoms/BrandLogo";
import { Link, Text } from "@components/ions";
import { BusinessDetails } from "@components/molecules";
import { BREAKPOINTS, BUSINESS_DETAILS } from "@constants";
import { trackContactInteraction, trackEvent } from "@lib/utils/analytics";
import { useI18n } from "@lib/utils/i18n";
import { MobileView, MoreDestination } from "@lib/utils/mobileNav";
import { findSamePageLink } from "@lib/utils/samePageLink";

export interface MoreSheetSocialLink {
  label: string;
  url: string;
}

export interface MoreSheetProps {
  isOpen: boolean;
  activeView: MobileView;
  cvDownloadUrl?: string;
  /* On mobile the footer is hidden and its contact/social/carbon/copyright
     content lives here instead — the app-style tabs make a per-page footer
     redundant. */
  socialLinks?: MoreSheetSocialLink[];
  onClose: () => void;
  onNavigate: (destination: MoreDestination) => void;
}

const ITEM_META: Record<
  MoreDestination,
  { title: { en: string; it: string }; subtitle: { en: string; it: string } }
> = {
  skills: {
    title: { en: "Skills & tools", it: "Competenze e strumenti" },
    subtitle: { en: "Technologies and practices", it: "Tecnologie e pratiche" },
  },
  experience: {
    title: { en: "Experience", it: "Esperienza" },
    subtitle: { en: "Where I've worked", it: "Dove ho lavorato" },
  },
  sustainability: {
    title: { en: "Sustainability", it: "Sostenibilità" },
    subtitle: { en: "Values and action", it: "Valori e azioni" },
  },
  "beyond-code": {
    title: { en: "Beyond code", it: "Oltre il codice" },
    subtitle: {
      en: "Life, travel and passions",
      it: "Vita, viaggi e passioni",
    },
  },
};

/* Experience lives under the Story tab, so it is not repeated here */
const ITEM_ORDER: MoreDestination[] = [
  "skills",
  "sustainability",
  "beyond-code",
];

const enter = keyframes`
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
`;

const exit = keyframes`
  from { transform: translateY(0); }
  to { transform: translateY(100%); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const SHEET_ANIMATION_MS = 240;

/**
 * Marks the app background inert while the sheet is open, but keeps the bottom
 * tab bar operable — it is the sheet's own trigger, so tapping another tab must
 * still switch section (closing the sheet) and tapping More must close it.
 * Walks up from the nav to #__next, inerting each level's other children.
 * Returns a restore function.
 */
const inertBackground = (): (() => void) => {
  const nav = document.querySelector('[data-testid="mobile-nav"]');
  const root = document.getElementById("__next");
  const affected: Element[] = [];
  const mark = (el: Element) => {
    el.setAttribute("inert", "");
    el.setAttribute("aria-hidden", "true");
    affected.push(el);
  };

  if (nav && root) {
    let node: Element | null = nav;
    while (node && node !== root && node.parentElement) {
      for (const sibling of Array.from(node.parentElement.children)) {
        if (sibling !== node && !sibling.contains(nav)) mark(sibling);
      }
      node = node.parentElement;
    }
  } else if (root) {
    mark(root);
  }

  return () =>
    affected.forEach((el) => {
      el.removeAttribute("inert");
      el.removeAttribute("aria-hidden");
    });
};

/* Sits behind the tab bar (the nav has the higher z-index), so the tabs stay
   visible and tappable while the sheet is open. */
const Backdrop = styled.div<{ $closing: boolean }>`
  animation: ${({ $closing }) => ($closing ? fadeOut : fadeIn)}
    ${SHEET_ANIMATION_MS}ms ease-out forwards;
  backdrop-filter: blur(2px);
  background: rgba(10, 10, 15, 0.52);
  inset: 0;
  position: fixed;
  z-index: 201;

  @media (min-width: ${BREAKPOINTS.xTablet}) {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    opacity: ${({ $closing }) => ($closing ? 0 : 1)};
  }
`;

const Sheet = styled.div<{ $closing: boolean }>`
  animation: ${({ $closing }) => ($closing ? exit : enter)}
    ${SHEET_ANIMATION_MS}ms ease-out forwards;
  -webkit-overflow-scrolling: touch;
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid rgba(128, 128, 128, 0.16);
  border-bottom: 0;
  border-radius: 1.25rem 1.25rem 0 0;
  bottom: 0;
  box-sizing: border-box;
  box-shadow: 0 -16px 48px rgba(0, 0, 0, 0.18);
  left: 0;
  max-height: calc(100svh - 4rem);
  overscroll-behavior: contain;
  overflow-y: auto;
  /* Horizontal padding matches the page's 1rem mobile gutter so the sheet
     content lines up with the sections behind it. Bottom padding clears the
     fixed tab bar the sheet slides behind — just a small gap, not a big void. */
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg}
    calc(
      var(--mobile-nav-height) + env(safe-area-inset-bottom) +
        ${({ theme }) => theme.space.sm}
    );
  position: fixed;
  right: 0;
  /* scrollIntoView stops short of the tab bar the sheet slides behind, the
     same clearance the bottom padding gives the content. */
  scroll-padding-bottom: calc(
    var(--mobile-nav-height) + env(safe-area-inset-bottom) + 0.75rem
  );
  z-index: 301;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transform: ${({ $closing }) =>
      $closing ? "translateY(100%)" : "translateY(0)"};
  }
`;

const SheetHeader = styled.div`
  align-items: center;
  background: ${({ theme }) => theme.colors.background};
  display: flex;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.space.lg};
  position: sticky;
  top: 0;
  z-index: 1;
`;

const SheetTitle = styled.h2`
  color: ${({ theme }) => theme.colors.headline};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  margin: 0;
`;

const CloseButton = styled.button`
  align-items: center;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid rgba(128, 128, 128, 0.16);
  border-radius: ${({ theme }) => theme.radii.rounded};
  color: ${({ theme }) => theme.colors.paragraph};
  cursor: pointer;
  display: flex;
  font-size: ${({ theme }) => theme.fontSizes.md};
  justify-content: center;
  min-height: 44px;
  min-width: 44px;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.highlight};
    outline-offset: 2px;
  }
`;

const ItemList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};
  list-style: none;
  /* Negative inline margin cancels the buttons' own padding so the icons line
     up with the sheet title, while the hover background keeps its inset. */
  margin: 0 -${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.lg};
  padding: 0;
`;

const ItemButton = styled.button<{ $active?: boolean }>`
  align-items: center;
  background: ${({ $active, theme }) =>
    $active ? theme.colors.badgeBg : "transparent"};
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.stroke : "transparent")};
  border-radius: ${({ theme }) => theme.radii.sm};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.highlight : theme.colors.headline};
  cursor: pointer;
  display: flex;
  font-family: inherit;
  gap: ${({ theme }) => theme.space.md};
  min-height: 56px;
  padding: ${({ theme }) => theme.space.sm};
  text-align: left;
  width: 100%;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.highlight};
    outline-offset: -2px;
  }
`;

const ItemIconWrap = styled.span`
  align-items: center;
  background: ${({ theme }) => theme.colors.badgeBg};
  border-radius: ${({ theme }) => theme.radii.sm};
  color: ${({ theme }) => theme.colors.highlight};
  display: flex;
  flex: 0 0 40px;
  height: 40px;
  justify-content: center;
`;

const ItemCopy = styled.span`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.125rem;
`;

const ItemTitle = styled.span`
  color: ${({ theme }) => theme.colors.headline};
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-weight: ${({ theme }) => theme.fontWeights.semiBold};
`;

const ItemSubtitle = styled.span`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.xs};
`;

const Chevron = styled.span`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.lg};
`;

const DESTINATION_ICONS: Record<
  MoreDestination,
  React.ComponentType<{ size?: number; strokeWidth?: number }>
> = {
  "beyond-code": Globe,
  experience: Briefcase,
  skills: Crosshair,
  sustainability: Leaf,
};

const ItemIcon = ({ destination }: { destination: MoreDestination }) => {
  const Glyph = DESTINATION_ICONS[destination];
  return (
    <ItemIconWrap aria-hidden="true">
      <Glyph size={20} strokeWidth={1.8} />
    </ItemIconWrap>
  );
};

const CvLink = styled.a`
  align-items: center;
  border: 1px solid ${({ theme }) => theme.colors.highlight};
  border-radius: ${({ theme }) => theme.radii.xs};
  color: ${({ theme }) => theme.colors.highlight};
  display: flex;
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-weight: ${({ theme }) => theme.fontWeights.semiBold};
  gap: 0.375rem;
  justify-content: center;
  margin-bottom: ${({ theme }) => theme.space.lg};
  min-height: 44px;
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.highlight};
    outline-offset: 2px;
  }
`;

/* Stretched, not centred: the social row fills the width and centres its own
   buttons, and the legal block sits on the left edge of the sheet content,
   the same edge as the Explore items and the CV button. */
const FooterInfo = styled.div`
  align-items: stretch;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
`;

/* The desktop footer's brand signature (monogram, then "© year name"), scaled
   down: the logo is 24px against the footer's 32px. Left-aligned on the sheet
   content edge, with a hairline above it to start the legal part of the sheet.
   The logo is decorative: the copyright line already names the owner. */
const Signature = styled.div`
  align-items: center;
  border-top: 1px solid rgba(128, 128, 128, 0.16);
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
  padding-top: ${({ theme }) => theme.space.md};
`;

const SignatureLogo = styled(BrandLogo)`
  display: block;
  height: 1.5rem;
  width: auto;
`;

/* Legal signature: no extra padding of its own, the gap of FooterInfo is the
   only space between it and the social buttons. */
const LegalInfo = styled.div`
  margin: 0;
`;

const SocialRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.sm};
  width: 100%;
`;

const SocialLink = styled(Link)`
  align-items: center;
  border: 1px solid rgba(128, 128, 128, 0.18);
  border-radius: ${({ theme }) => theme.radii.xs};
  color: ${({ theme }) => theme.colors.highlight};
  display: flex;
  flex: 1;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  justify-content: center;
  min-height: 48px;

  @media (hover: hover) {
    &:hover {
      background: ${({ theme }) => theme.colors.surface};
    }
  }
`;

export const MoreSheet: React.FC<MoreSheetProps> = ({
  isOpen,
  activeView,
  cvDownloadUrl,
  socialLinks,
  onClose,
  onNavigate,
}) => {
  const router = useRouter();
  const t = useI18n(router.locale);
  const localeKey = router.locale === "it" ? "it" : "en";
  /* The email address is shown, as a link, in the contact details below, so
     the sheet keeps only the web profiles as buttons: two equal columns. */
  const profileLinks = (socialLinks ?? []).filter(
    (link) => !link.url.startsWith("mailto:"),
  );
  const sheetRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  /* True when the sheet is closing because the user picked a destination (not a
     plain dismiss). The scroll-lock cleanup then lands on the top of the new
     view instead of restoring the scroll position the sheet was opened at. The
     same goes when a link in the sheet opens another page (see the cleanup). */
  const navigatingRef = useRef(false);
  /* Stays true while the exit animation plays, so the sheet can slide down
     before unmounting; onAnimationEnd flips it off. */
  const [mounted, setMounted] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      return;
    }
    // reduced motion renders no exit animation, so unmount straight away
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMounted(false);
    }
  }, [isOpen]);

  useEffect(() => {
    /* Guarded on mounted too: on open the sheet only exists from the second
       render (mounted flips in an effect), so focusing must wait for it. */
    if (!isOpen || !mounted) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const sheet = sheetRef.current;
    sheet?.querySelector<HTMLElement>("button, a")?.focus();
    /* Full scroll lock: overflow alone still lets touch scrolling drag the
       page on iOS, so the body is pinned and the offset restored on close. */
    const bodyStyle = document.body.style;
    const previousBodyStyles = {
      left: bodyStyle.left,
      overflow: bodyStyle.overflow,
      position: bodyStyle.position,
      right: bodyStyle.right,
      top: bodyStyle.top,
      width: bodyStyle.width,
    };
    const scrollPosition = window.scrollY;
    const openedAtPath = window.location.pathname;
    bodyStyle.left = "0";
    bodyStyle.overflow = "hidden";
    bodyStyle.position = "fixed";
    bodyStyle.right = "0";
    bodyStyle.top = `-${scrollPosition}px`;
    bodyStyle.width = "100%";
    const restoreInert = inertBackground();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !sheet) return;
      const focusables = Array.from(
        sheet.querySelectorAll<HTMLElement>("button, a[href], summary"),
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      bodyStyle.left = previousBodyStyles.left;
      bodyStyle.overflow = previousBodyStyles.overflow;
      bodyStyle.position = previousBodyStyles.position;
      bodyStyle.right = previousBodyStyles.right;
      bodyStyle.top = previousBodyStyles.top;
      bodyStyle.width = previousBodyStyles.width;
      /* A link in the sheet that opens another page (privacy, accessibility)
         changes the path before the sheet unmounts: the new page starts at the
         top, like any page change, instead of at the old page's offset. */
      const openedAnotherPage = window.location.pathname !== openedAtPath;
      window.scrollTo({
        behavior: "auto",
        left: 0,
        top: navigatingRef.current || openedAnotherPage ? 0 : scrollPosition,
      });
      navigatingRef.current = false;
      restoreInert();
      restoreFocusRef.current?.focus();
    };
  }, [isOpen, mounted, onClose]);

  if (!mounted) return null;

  const closing = !isOpen;

  return createPortal(
    <>
      <Backdrop
        $closing={closing}
        onClick={onClose}
        data-testid="more-backdrop"
      />
      <Sheet
        $closing={closing}
        onAnimationEnd={() => {
          if (closing) setMounted(false);
        }}
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.moreTitle}
        data-testid="more-sheet"
        onClickCapture={(event) => {
          /* A link to the page that is already open goes nowhere, so the sheet
             would stay put and the tap would seem dead: close it and land on
             the top of the page. */
          if (findSamePageLink(event.nativeEvent)) {
            navigatingRef.current = true;
            onClose();
          }
        }}
      >
        <SheetHeader>
          <SheetTitle>{t.moreTitle}</SheetTitle>
          <CloseButton onClick={onClose} aria-label={t.closeMenu}>
            <X size={18} strokeWidth={2} />
          </CloseButton>
        </SheetHeader>
        <ItemList>
          {ITEM_ORDER.map((destination) => (
            <li key={destination}>
              <ItemButton
                $active={activeView === destination}
                aria-current={activeView === destination ? "page" : undefined}
                onClick={() => {
                  navigatingRef.current = true;
                  onNavigate(destination);
                }}
              >
                <ItemIcon destination={destination} />
                <ItemCopy>
                  <ItemTitle>
                    {ITEM_META[destination].title[localeKey]}
                  </ItemTitle>
                  <ItemSubtitle>
                    {ITEM_META[destination].subtitle[localeKey]}
                  </ItemSubtitle>
                </ItemCopy>
                <Chevron aria-hidden="true">
                  <ChevronRight size={18} strokeWidth={2} />
                </Chevron>
              </ItemButton>
            </li>
          ))}
        </ItemList>
        {cvDownloadUrl && (
          <CvLink
            href={cvDownloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("cv_downloaded", { locale: router.locale ?? "en" })
            }
          >
            <ArrowDown size={16} strokeWidth={2} aria-hidden="true" />
            {t.moreDownloadCv}
          </CvLink>
        )}
        <FooterInfo>
          {profileLinks.length > 0 && (
            <SocialRow>
              {profileLinks.map((link) => (
                <SocialLink
                  key={link.url}
                  href={link.url}
                  isExternal
                  ariaLabel={link.label}
                  onClick={() => trackContactInteraction(link.url, "more")}
                >
                  {link.label}
                </SocialLink>
              ))}
            </SocialRow>
          )}
          <Signature>
            <span aria-hidden="true">
              <SignatureLogo label={BUSINESS_DETAILS.name} variant="symbol" />
            </span>
            <Text variant="small">
              © {new Date().getFullYear()} {BUSINESS_DETAILS.name}
            </Text>
          </Signature>
          <LegalInfo>
            <BusinessDetails
              layout="rows"
              onEmailClick={() =>
                trackContactInteraction(
                  `mailto:${BUSINESS_DETAILS.email}`,
                  "more",
                )
              }
            />
          </LegalInfo>
        </FooterInfo>
      </Sheet>
    </>,
    document.body,
  );
};
