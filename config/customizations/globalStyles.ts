import { createGlobalStyle, css } from "styled-components";

import { BREAKPOINTS, BREAKPOINTS_BELOW } from "@constants";
import { VIEW_SECTIONS } from "@lib/utils/mobileNav";

/* App-like mobile tabs: below the desktop-nav breakpoint, when the
   pre-hydration script has resolved a view, only that view's sections stay
   visible. Without JS the attribute is absent and the page keeps its full
   one-page layout. */
const MANAGED_SECTION_IDS = Array.from(
  new Set(Object.values(VIEW_SECTIONS).flat()),
);

const mobileTabRules = Object.entries(VIEW_SECTIONS)
  .map(([view, visible]) => {
    const hidden = MANAGED_SECTION_IDS.filter((id) => !visible.includes(id));
    const selectors = hidden
      .map((id) => `html[data-mobile-view="${view}"] main #${id}`)
      .join(",\n");
    return `${selectors} { display: none; }`;
  })
  .join("\n");

const storySubRules = `
  html[data-mobile-view="story"][data-story-sub="journey"] main #experience { display: none; }
  html[data-mobile-view="story"][data-story-sub="experience"] main #journey { display: none; }
`;

const GlobalStyle = createGlobalStyle`
  :root {
    --font-inter: "Inter", sans-serif;
    --font-space-grotesk: "Space Grotesk", sans-serif;

    /* Height of the fixed site header — single source of truth. SiteHeader
       sizes itself from it, and every fixed-header offset reads it back, so
       the two can never drift apart. */
    --site-header-height: 3.5rem;

    /* Height of the fixed bottom tab bar (excluding the safe-area inset);
       everything that offsets around it reads this back. Matches the real
       rendered bar (~62px) so clearances don't over-reserve space. */
    --mobile-nav-height: 4rem;

    @media (min-width: ${BREAKPOINTS.xTablet}) {
      --site-header-height: 4.3125rem;
    }

    /* color tokens — dark (default) */
    --artwork-opacity: 0.22;
    --color-background: #0a0a0f;
    --color-headline: #ffffff;
    --color-paragraph: #a0a0b0;
    /* Darkened from #0d9488: white on that only reached 3.74:1, and button
       labels are 16px bold — not large text, so AA asks for 4.5. */
    --color-button: #0b7f74;
    --color-button-text: #ffffff;
    --color-stroke: #0f2a28;
    --color-main: #a0a0b0;
    /* Section dividers. Their own token because --color-main is the body text
       colour, and one value cannot serve both: text needs contrast, a divider
       needs to stay quiet. */
    --color-border: #a0a0b0;
    --color-highlight: #2dd4bf;
    /* Logo ink: a gradient from the brand teal up to a brighter one, so it
       catches the eye on the dark ground. */
    --logo-shine-from: #2f8a82;
    --logo-shine-to: #6ff0dc;
    --color-secondary: #ffffff;
    --color-tertiary: #2dd4bf;
    --color-surface: rgba(45, 212, 191, 0.04);
    --color-surface-raised: #203c34;
    --color-badge-bg: rgba(45, 212, 191, 0.08);
    --color-ring-start: #2dd4bf;
    --color-ring-end: #34d399;
    /* The milestone gold: one colour, a value per theme (the bright gold on
       dark, a deeper one on light where it still has to read as small text). */
    --color-milestone: #e9b957;
    --color-season-gold: #e6b84f;
    --color-season-green: #3f9b70;
    --color-thai-navy: var(--color-headline);
  }

  @media (prefers-color-scheme: light) {
    :root {
      --artwork-opacity: 0.35;
      --color-background: #f5f5fa;
      --color-headline: #0a0a0f;
      --color-paragraph: #5e5e72;
      --color-button: #0f766e;
      --color-button-text: #ffffff;
      --color-stroke: #c8e6e4;
      /* Was #c0c0d4, which is the body text colour at 1.65:1 on this ground —
         unreadable for anything that does not set its own colour. */
      --color-main: #5e5e72;
      --color-border: #9a9ab0;
      --color-highlight: #0f766e;
      --logo-shine-from: #1f6b65;
      --logo-shine-to: #379a90;
      --color-secondary: #0a0a0f;
      --color-tertiary: #0f766e;
      --color-surface: rgba(15, 118, 110, 0.04);
      --color-surface-raised: #eaf1e6;
      --color-badge-bg: rgba(15, 118, 110, 0.07);
      --color-ring-start: #0f766e;
      --color-ring-end: #059669;
      --color-milestone: #8a6000;
      --color-season-gold: #8a6000;
      --color-season-green: #2a7552;
      --color-thai-navy: #2d2a4a;
    }
  }

  /* Explicit visitor choice (and the Storybook toggle) — mirrors
     prefers-color-scheme via the data-theme attribute. Higher specificity than
     both the bare :root and the media-query :root, so it wins in either
     direction: light on a dark system and dark on a light one. */
  :root[data-theme="light"] {
    /* Was missing while these blocks only served Storybook, where nobody ever
       forced light on a dark OS. Without it that visitor keeps the dark 0.22
       and the artwork reads washed out on a light ground. */
    --artwork-opacity: 0.35;
    --color-background: #f5f5fa;
    --color-headline: #0a0a0f;
    --color-paragraph: #5e5e72;
    --color-button: #0f766e;
    --color-button-text: #ffffff;
    --color-stroke: #c8e6e4;
    --color-main: #5e5e72;
    --color-border: #9a9ab0;
    --color-highlight: #0f766e;
    --logo-shine-from: #1f6b65;
    --logo-shine-to: #379a90;
    --color-secondary: #0a0a0f;
    --color-tertiary: #0f766e;
    --color-surface: rgba(15, 118, 110, 0.04);
    --color-surface-raised: #eaf1e6;
    --color-badge-bg: rgba(15, 118, 110, 0.07);
    --color-ring-start: #0f766e;
    --color-ring-end: #059669;
    --color-milestone: #8a6000;
    --color-season-gold: #8a6000;
    --color-season-green: #2a7552;
    --color-thai-navy: #2d2a4a;
  }

  :root[data-theme="dark"] {
    --artwork-opacity: 0.22;
    --color-background: #0a0a0f;
    --color-headline: #ffffff;
    --color-paragraph: #a0a0b0;
    --color-button: #0b7f74;
    --color-button-text: #ffffff;
    --color-stroke: #0f2a28;
    --color-main: #a0a0b0;
    --color-border: #a0a0b0;
    --color-highlight: #2dd4bf;
    /* Logo ink: a gradient from the brand teal up to a brighter one, so it
       catches the eye on the dark ground. */
    --logo-shine-from: #2f8a82;
    --logo-shine-to: #6ff0dc;
    --color-secondary: #ffffff;
    --color-tertiary: #2dd4bf;
    --color-surface: rgba(45, 212, 191, 0.04);
    --color-surface-raised: #203c34;
    --color-badge-bg: rgba(45, 212, 191, 0.08);
    --color-ring-start: #2dd4bf;
    --color-ring-end: #34d399;
    --color-milestone: #e9b957;
    --color-season-gold: #e6b84f;
    --color-season-green: #3f9b70;
    --color-thai-navy: var(--color-headline);
  }

  ${({ theme }) => css`
    html {
      background: ${theme.colors.background};
      overflow-y: scroll;
      scrollbar-width: none;
      &::-webkit-scrollbar {
        display: none;
      }
    }

    body {
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      background: ${theme.colors.background};
      color: ${theme.colors.main};
      font-family: var(--font-inter), sans-serif;
      font-size: 18px;
      margin: 0;
      overflow-x: hidden;
      padding: 0;
      scroll-behavior: smooth;
      text-rendering: optimizeLegibility;
      visibility: visible;
    }

    p,
    ul,
    h1,
    h2,
    h3,
    h4,
    h5,
    h6 {
      margin: 0;
      padding: 0;
    }

    a {
      color: inherit;
      text-decoration: none;
    }

    :focus-visible {
      outline: 2px solid ${theme.colors.highlight};
      outline-offset: 3px;
      border-radius: 2px;
    }

    h1,
    h2,
    h3,
    h4,
    h5,
    h6 {
      color: var(--color-headline);
    }

    ul {
      list-style: none;
    }

    .sr-only {
      border: 0;
      clip: rect(0, 0, 0, 0);
      height: 1px;
      margin: -1px;
      overflow: hidden;
      padding: 0;
      position: absolute;
      white-space: nowrap;
      width: 1px;
    }

    main {
      margin-top: 0;
      padding-top: 0;
    }

    section[id] {
      scroll-margin-top: 5rem;
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        scroll-behavior: auto !important;
        transition-duration: 0.01ms !important;
      }
    }

    @media (max-width: ${BREAKPOINTS_BELOW.xTablet}) {
      ${mobileTabRules}
      ${storySubRules}

      /* The footer is hidden on mobile, so main itself starts below the fixed
         header and clears the fixed tab bar — otherwise the last section would
         hide behind it. */
      html[data-mobile-view] main {
        padding-bottom: calc(
          var(--mobile-nav-height) + env(safe-area-inset-bottom)
        );
        padding-top: var(--site-header-height);
      }
    }
  `}
`;

export default GlobalStyle;
