import { useEffect, useState } from "react";

import type { AppProps } from "next/app";
import { Inter, Space_Grotesk } from "next/font/google";

import styled from "styled-components";
import { ThemeProvider } from "styled-components";

import { Head } from "@components/atoms";
import {
  AnalyticsScripts,
  CookieBanner,
  ScrollToTop,
} from "@components/molecules";
import GlobalStyle from "@config/customizations/globalStyles";
import theme from "@config/theme";
import { useAttributionCapture } from "@lib/utils/attribution";
import { readConsent } from "@lib/utils/consent";
import { useI18n } from "@lib/utils/i18n";
import { useProlificCapture } from "@lib/utils/prolific";
import { useScrollToTopOnSamePageLink } from "@lib/utils/samePageLink";
import { SeasonProvider } from "@lib/utils/season";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  preload: false,
});

const SkipLink = styled.a`
  background: ${({ theme }) => theme.colors.button};
  color: ${({ theme }) => theme.colors.button_text};
  font-size: 1rem;
  font-weight: bold;
  left: 0;
  padding: 0.75rem 1.25rem;
  position: absolute;
  text-decoration: none;
  top: -100%;
  z-index: 9999;

  &:focus-visible {
    top: 0;
  }
`;

export default function App({ Component, pageProps, router }: AppProps) {
  const [gaConsent, setGaConsent] = useState(false);
  const t = useI18n(router.locale);
  /* The admin area is private and mine: no analytics, no cookie banner. */
  const isAdmin = router.pathname.startsWith("/admin");

  /* Reads the Prolific study parameters once, if they are there. Renders
     nothing and leaves the page identical for everyone else. */
  useProlificCapture();

  /* Same for the campaign (UTM) tags: first touch, sessionStorage only, and
     independent of the cookie-consent choice. See lib/utils/attribution.ts. */
  useAttributionCapture();

  /* A link to the page you are already on goes to its top: the router does
     nothing for it, so without this the click seems to do nothing. */
  useScrollToTopOnSamePageLink();

  /* The server sets <html lang>; this keeps it right when the language
     switch navigates on the client without a new document. */
  useEffect(() => {
    if (router.locale) {
      document.documentElement.lang = router.locale;
    }
  }, [router.locale]);

  useEffect(() => {
    if (readConsent() === "accepted") {
      setGaConsent(true);
    }
    const handler = () => setGaConsent(true);
    window.addEventListener("cookie-consent-accepted", handler);
    return () => window.removeEventListener("cookie-consent-accepted", handler);
  }, []);

  return (
    <div
      className={`${inter.variable} ${spaceGrotesk.variable}`}
      style={{ display: "contents" }}
    >
      <ThemeProvider theme={theme}>
        <SkipLink href="#main-content">{t.skipToMainContent}</SkipLink>
        <GlobalStyle />
        <Head />
        <SeasonProvider value={pageProps.christmasSeason === true}>
          <Component {...pageProps} />
        </SeasonProvider>
        <ScrollToTop />
        {!isAdmin && <CookieBanner />}
        {!isAdmin && (
          <AnalyticsScripts
            gaId={GA_ID}
            clarityId={CLARITY_ID}
            hasConsent={gaConsent}
          />
        )}
      </ThemeProvider>
    </div>
  );
}
