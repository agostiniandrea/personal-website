import { useRouter } from "next/router";

import styled, { css } from "styled-components";

import { Link } from "@components/ions";
import { toSpacing } from "@config/tokens";
import { BREAKPOINTS, BREAKPOINTS_BELOW, BUSINESS_DETAILS } from "@constants";
import { useI18n } from "@lib/utils/i18n";

export interface BusinessDetailsProps {
  /**
   * "inline" (footer): one centred line that wraps as needed.
   * "rows" (More sheet): the address, email, KVK and VAT number in a
   * collapsible "Legal information" disclosure, then the accessibility
   * statement and the privacy policy on one line. The name is not repeated
   * here: the sheet shows it in its brand signature just above.
   */
  layout?: "inline" | "rows";
  /** Called when the email address is clicked (the More sheet reports it). */
  onEmailClick?: () => void;
  className?: string;
}

/* The middle dot trails its own item, so when a line wraps a dot can end it
   but never start one. It is decorative and kept faint: the empty alternative
   text keeps screen readers from announcing it (the first `content` is the
   fallback for browsers without the alt syntax). */
const separator = css`
  content: "·";
  content: "·" / "";
  margin: 0 0.75em;
  opacity: 0.6;
`;

/* Small print, 12px everywhere. Inline (footer): centred, one wrapping line;
   between the two breakpoints (900-1199px) it is two set lines instead, so a
   wrap never leaves a lone link on the second one. Rows (More sheet):
   left-aligned on the same edge as the items above it, with tight leading and
   a 6px gap, so the lines read as one quiet signature. */
const Address = styled.address<{ $rows: boolean }>`
  align-items: ${({ $rows }) => ($rows ? "flex-start" : "center")};
  color: ${({ theme }) => theme.colors.paragraph};
  display: flex;
  flex-direction: ${({ $rows }) => ($rows ? "column" : "row")};
  flex-wrap: wrap;
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-style: normal;
  font-weight: ${({ theme }) => theme.fontWeights.regular};
  justify-content: center;
  line-height: ${({ $rows, theme }) =>
    $rows ? "1.35" : theme.lineHeights.relaxed};
  margin: 0;
  max-width: 100%;
  row-gap: ${({ $rows }) => ($rows ? "0.375rem" : toSpacing("xs"))};
  text-align: ${({ $rows }) => ($rows ? "left" : "center")};

  ${({ $rows }) =>
    !$rows &&
    css`
      @media (min-width: ${BREAKPOINTS.xTablet}) and (max-width: ${BREAKPOINTS_BELOW.tablet}) {
        flex-direction: column;
      }
    `}
`;

/* In "rows" each group is its own left-aligned line. In "inline" the groups
   dissolve so every item flows in one wrapping line; the last item of a group
   then needs its own dot, because it is no longer last in its row. */
const Row = styled.span<{ $rows: boolean }>`
  align-items: center;
  display: ${({ $rows }) => ($rows ? "flex" : "contents")};
  flex-wrap: wrap;
  justify-content: ${({ $rows }) => ($rows ? "flex-start" : "center")};

  ${({ $rows }) =>
    !$rows &&
    css`
      &:not(:last-child) > :last-child::after {
        ${separator}
      }

      /* The two lines of the 900-1199px layout: each group is a line of its
         own, so the last item of the first one needs no trailing dot. */
      @media (min-width: ${BREAKPOINTS.xTablet}) and (max-width: ${BREAKPOINTS_BELOW.tablet}) {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;

        &:not(:last-child) > :last-child::after {
          content: none;
        }
      }
    `}
`;

const Item = styled.span`
  &:not(:last-child)::after {
    ${separator}
  }
`;

/* Short items stay whole. The address is the one long item: it is allowed to
   wrap so a narrow phone never gets a horizontal scrollbar. */
const NoWrapItem = styled(Item)`
  white-space: nowrap;
`;

/* The More sheet gives the two legal links one line of their own, a dot between
   them; the row gap of the address is the only space above it, the same as
   between the other lines. */
const PolicyRow = styled.span`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
`;

/* Small print: the link keeps the text colour (the underline says it is a
   link) so it does not pull the eye; the accent only shows on hover. */
const EmailLink = styled.a`
  color: inherit;
  font-weight: inherit;
  text-decoration: underline;
  text-underline-offset: 0.15em;

  @media (hover: hover) {
    &:hover {
      color: ${({ theme }) => theme.colors.highlight};
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.highlight};
    outline-offset: 2px;
  }
`;

/* Same treatment as the email link: small print that keeps the text colour. */
const PolicyLink = styled(Link)`
  color: inherit;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  text-decoration: underline;
  text-underline-offset: 0.15em;

  @media (hover: hover) {
    &:hover {
      color: ${({ theme }) => theme.colors.highlight};
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.highlight};
    outline-offset: 2px;
  }
`;

/* More sheet: the postal address, email, KVK and VAT number sit in a native
   disclosure, so the sheet shows only the two legal links and the rest is one
   tap (or Enter / Space) away. Nothing is removed: the
   text stays in the page, and <details> brings the keyboard and screen-reader
   behaviour (expanded / collapsed) with it. The summary is a full-width row
   like the Explore items above it: the label on the left edge, a chevron on
   the right that turns when it opens. */
const Legal = styled.details`
  max-width: 100%;
  width: 100%;
`;

/* The label is a step stronger than the details under it (headline colour,
   medium weight against the body's paragraph colour and regular weight), so
   the closed row reads as a control and the open lines as its content. */
const LegalSummary = styled.summary`
  align-items: center;
  color: ${({ theme }) => theme.colors.headline};
  cursor: pointer;
  display: flex;
  gap: 0.375rem;
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  justify-content: space-between;
  list-style: none;
  min-height: 1.75rem;

  &::-webkit-details-marker {
    display: none;
  }

  &::after {
    border: solid currentcolor;
    border-width: 0 1.5px 1.5px 0;
    content: "";
    height: 0.4em;
    transform: translateY(-0.1em) rotate(45deg);
    width: 0.4em;
  }

  ${() => Legal}[open] > &::after {
    transform: translateY(0.1em) rotate(-135deg);
  }

  @media (hover: hover) {
    &:hover {
      color: ${({ theme }) => theme.colors.highlight};
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.highlight};
    outline-offset: 2px;
  }
`;

const LegalBody = styled.span`
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  /* The bottom padding is only there while the disclosure is open (a closed
     <details> does not render its body), so it adds no height when collapsed:
     it sets the open content 8px off the legal links below it, on top of the
     6px row gap. */
  padding-bottom: 0.5rem;
  padding-top: 0.375rem;
  row-gap: 0.375rem;
`;

/* Opening the disclosure at the bottom of a scrolling sheet pushes the new
   lines below the fold: scroll just enough to bring the last line of the block
   (the legal links, which sit under the disclosure) into view. The sheet's
   `scroll-padding-bottom` keeps that line clear of the tab bar. */
const revealWhenOpened = (event: React.SyntheticEvent<HTMLDetailsElement>) => {
  if (event.currentTarget.open) {
    event.currentTarget.parentElement?.lastElementChild?.scrollIntoView?.({
      block: "nearest",
    });
  }
};

const BusinessDetails: React.FC<BusinessDetailsProps> = ({
  layout = "inline",
  onEmailClick,
  className,
}) => {
  const router = useRouter();
  const t = useI18n(router.locale);
  const localeKey = router.locale === "it" ? "it" : "en";
  const { name, street, postalCode, city, country, email, kvk, vatId } =
    BUSINESS_DETAILS;
  /* The privacy policy stays last: it is the final tab stop of the More sheet. */
  const accessibility = (
    <NoWrapItem>
      <PolicyLink href="/accessibility">
        {t.accessibilityStatementLink}
      </PolicyLink>
    </NoWrapItem>
  );
  const policy = (
    <NoWrapItem>
      <PolicyLink href="/privacy">{t.privacyPolicyLink}</PolicyLink>
    </NoWrapItem>
  );
  const emailItem = (
    <NoWrapItem>
      <EmailLink href={`mailto:${email}`} onClick={onEmailClick}>
        {email}
      </EmailLink>
    </NoWrapItem>
  );

  if (layout === "rows") {
    return (
      <Address $rows className={className}>
        <Legal onToggle={revealWhenOpened}>
          <LegalSummary>{t.legalInformationLabel}</LegalSummary>
          <LegalBody>
            <span>
              {street}, {postalCode} {city}, {country[localeKey]}
            </span>
            <Row $rows>{emailItem}</Row>
            <Row $rows>
              <NoWrapItem>
                {t.businessKvkLabel} {kvk}
              </NoWrapItem>
              <NoWrapItem>
                {t.businessVatLabel} {vatId}
              </NoWrapItem>
            </Row>
          </LegalBody>
        </Legal>
        <PolicyRow>
          {accessibility}
          {policy}
        </PolicyRow>
      </Address>
    );
  }

  return (
    <Address $rows={false} className={className}>
      <Row $rows={false}>
        <NoWrapItem>{name}</NoWrapItem>
        <Item>
          {street}, {postalCode} {city}, {country[localeKey]}
        </Item>
        {emailItem}
      </Row>
      <Row $rows={false}>
        <NoWrapItem>
          {t.businessKvkLabel} {kvk}
        </NoWrapItem>
        <NoWrapItem>
          {t.businessVatLabel} {vatId}
        </NoWrapItem>
        {accessibility}
        {policy}
      </Row>
    </Address>
  );
};

export default BusinessDetails;
