import { useRouter } from "next/router";

import styled from "styled-components";

import { Box, Heading, Text } from "@components/ions";
import {
  Badge,
  ContextEyebrow,
  ContextSubtitle,
  DesktopSectionLabel,
  ExploreContext,
  Section,
} from "@components/molecules";
import { BREAKPOINTS, BREAKPOINTS_BELOW } from "@constants";
import { useI18n } from "@lib/utils/i18n";

import type { SustainabilityProps } from "./model";

const SectionHeading = styled(Heading)`
  margin: 0 0 2rem;
  max-width: 600px;
  @media (max-width: ${BREAKPOINTS_BELOW.tablet}) {
    margin-bottom: 1.5rem;
  }
`;

const Intro = styled(Text)`
  line-height: ${({ theme }) => theme.lineHeights.loose};
  margin-bottom: ${({ theme }) => theme.space["3xl"]};
  max-width: 680px;
  @media (max-width: ${BREAKPOINTS_BELOW.tablet}) {
    margin-bottom: 1.5rem;
  }
`;

const SubHeading = styled.h3`
  color: ${({ theme }) => theme.colors.highlight};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: 0.12em;
  margin: 0 0 ${({ theme }) => theme.space.xl};
  text-transform: uppercase;
`;

const ValuesList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};
  list-style: none;
  margin: 0 0 ${({ theme }) => theme.space["3xl"]};
  padding: 0;
`;

const VolunteeringList = styled.ol`
  display: flex;
  flex-direction: column;
  list-style: none;
  margin: 0;
  padding: 0;
`;

const VolunteeringItem = styled.li`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  grid-template-columns: 1fr;
  padding: ${({ theme }) => theme.space.xl} 0;

  /* Rules only between entries — none under the sub-heading, none at the end.
     The first entry keeps a small top padding: the sub-heading's own 1.5rem
     margin does most of the work, so a full one here would over-space it. */
  &:first-child {
    padding-top: ${({ theme }) => theme.space.sm};
  }

  &:not(:first-child) {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }

  @media (max-width: ${BREAKPOINTS_BELOW.mobile}) {
    &:last-child {
      padding-bottom: 0;
    }
  }

  /* Desktop: the name column takes about 18rem (a quarter of the row up to
     that), enough for a long name like "Stichting Care4Good Foundation" on one
     line; the description gets everything left. Rows are a little tighter than
     on a phone. */
  @media (min-width: ${BREAKPOINTS.xTablet}) {
    gap: ${({ theme }) => theme.space["2xl"]};
    grid-template-columns: clamp(14rem, 26%, 18.5rem) minmax(0, 1fr);
    padding: ${({ theme }) => theme.space.lg} 0;
  }
`;

const OrgName = styled(Text)`
  color: ${({ theme }) => theme.colors.headline};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  margin: 0 0 0.25rem;
`;

const Period = styled(Text)`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  margin: 0;
`;

const Description = styled(Text)`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  line-height: ${({ theme }) => theme.lineHeights.relaxed};
  margin: 0;

  /* On desktop the description starts level with the organisation name and
     lets the free space fall below it (the auto bottom margin takes it up),
     so it reads like a table row whatever height the name block has: a long
     name, a date, a badge. */
  @media (min-width: ${BREAKPOINTS.xTablet}) {
    margin-bottom: auto;
  }
`;

const Sustainability: React.FC<SustainabilityProps> = ({
  sectionLabel,
  heading,
  intro,
  valuesHeading,
  values,
  volunteeringHeading,
  volunteeringItems,
}) => {
  const { locale } = useRouter();
  const t = useI18n(locale);

  return (
    <Section id="sustainability">
      <ExploreContext />
      <ContextEyebrow>{t.moreSustainabilityTitle}</ContextEyebrow>
      <DesktopSectionLabel aria-hidden="true">{sectionLabel}</DesktopSectionLabel>
      <SectionHeading>{heading}</SectionHeading>
      <ContextSubtitle>{t.moreSustainabilitySubtitle}</ContextSubtitle>
      <Intro variant="large">{intro}</Intro>

        {values.length > 0 && (
          <Box>
            {valuesHeading && <SubHeading>{valuesHeading}</SubHeading>}
            <ValuesList aria-label={valuesHeading ?? "Values"}>
              {values.map((value) => (
                <Badge key={value} as="li" size="md">
                  {value}
                </Badge>
              ))}
            </ValuesList>
          </Box>
        )}

        {volunteeringItems.length > 0 && (
          <Box>
            {volunteeringHeading && (
              <SubHeading>{volunteeringHeading}</SubHeading>
            )}
            <VolunteeringList
              aria-label={volunteeringHeading ?? "Volunteering"}
            >
              {volunteeringItems.map((item) => (
                <VolunteeringItem key={`${item.organization}-${item.period}`}>
                  <Box>
                    <OrgName>{item.organization}</OrgName>
                    <Period>{item.period}</Period>
                    {item.cause && (
                      <Box mt="sm">
                        <Badge size="sm">{item.cause}</Badge>
                      </Box>
                    )}
                  </Box>
                  <Description>{item.description}</Description>
                </VolunteeringItem>
              ))}
            </VolunteeringList>
          </Box>
        )}
    </Section>
  );
};

export default Sustainability;
export type { SustainabilityProps } from "./model";
