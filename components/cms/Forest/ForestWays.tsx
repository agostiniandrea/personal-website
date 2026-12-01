import React from "react";

import { useRouter } from "next/router";

import { TreePine } from "lucide-react";
import styled from "styled-components";

import { BREAKPOINTS, BREAKPOINTS_BELOW } from "@constants";
import { alpha } from "@lib/utils/color";
import { useI18n } from "@lib/utils/i18n";

/* The two ways the Forest grows, told apart: a tree Andrea plants every day on
   his own, and the two trees a meaningful contribution earns. The first is a
   personal commitment, the second the reward for the community's. Nothing here
   counts or verifies anything: the numbers are the promise, and the live total
   from Tree-Nation is what shows what has actually been planted. */
const Wrap = styled.div`
  display: flex;
  flex-direction: column;
`;

const Ways = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  grid-template-columns: minmax(0, 1fr);
  list-style: none;
  margin: 0;
  padding: 0;

  @media (min-width: ${BREAKPOINTS.xTablet}) {
    gap: ${({ theme }) => theme.space.xl};
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const Way = styled.li`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => alpha(theme.colors.highlight, 28)};
  border-radius: ${({ theme }) => theme.radii.lg};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.xl};

  @media (max-width: ${BREAKPOINTS_BELOW.mobile}) {
    padding: ${({ theme }) => theme.space.lg};
  }
`;

const Eyebrow = styled.p`
  color: ${({ theme }) => theme.colors.highlight};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  letter-spacing: 0.16em;
  margin: 0;
  text-transform: uppercase;
`;

const Lead = styled.div`
  align-items: center;
  display: flex;
  gap: ${({ theme }) => theme.space.md};
`;

const Numeral = styled.span`
  color: ${({ theme }) => theme.colors.headline};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes["4xl"]};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  line-height: 1;
`;

const Title = styled.p`
  color: ${({ theme }) => theme.colors.headline};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  line-height: ${({ theme }) => theme.lineHeights.tight};
  margin: 0;
`;

const Trees = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.space.xl};
`;

const Tree = styled.div<{ $soft?: boolean }>`
  align-items: center;
  color: ${({ $soft, theme }) =>
    $soft ? alpha(theme.colors.highlight, 60) : theme.colors.highlight};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};
`;

const TreeCaption = styled.span`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  letter-spacing: 0.04em;
`;

const Body = styled.p`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.md};
  line-height: 1.6;
  margin: 0;
`;

const Together = styled.p`
  color: ${({ theme }) => theme.colors.paragraph};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-style: italic;
  text-align: center;

  /* Centred between the cards above and the campaign panel below: the space it
     used to take (1rem above, 2.5rem below) is shared equally, so the section's
     overall rhythm is unchanged. Phones: 1rem + 1.5rem, shared the same way. */
  margin: 1.75rem 0;

  @media (max-width: ${BREAKPOINTS_BELOW.mobile}) {
    margin: 1.25rem 0;
  }
`;

const ForestWays: React.FC = () => {
  const { locale } = useRouter();
  const t = useI18n(locale);

  return (
    <Wrap data-testid="forest-ways">
      <Ways>
        <Way data-testid="forest-way-daily">
          <Eyebrow>{t.forestWaysDailyEyebrow}</Eyebrow>
          <Lead>
            <Numeral aria-hidden="true">1</Numeral>
            <Title>{t.forestWaysDailyTitle}</Title>
          </Lead>
          <Trees aria-hidden="true">
            <Tree>
              <TreePine size={32} strokeWidth={1.5} />
              <TreeCaption>{t.forestWaysByMe}</TreeCaption>
            </Tree>
          </Trees>
          <Body>{t.forestWaysDailyBody}</Body>
        </Way>
        <Way data-testid="forest-way-community">
          <Eyebrow>{t.forestWaysCommunityEyebrow}</Eyebrow>
          <Lead>
            <Numeral aria-hidden="true">2</Numeral>
            <Title>{t.forestWaysCommunityTitle}</Title>
          </Lead>
          <Trees aria-hidden="true">
            <Tree>
              <TreePine size={32} strokeWidth={1.5} />
              <TreeCaption>{t.forestWaysForContributor}</TreeCaption>
            </Tree>
            <Tree $soft>
              <TreePine size={32} strokeWidth={1.5} />
              <TreeCaption>{t.forestWaysMatched}</TreeCaption>
            </Tree>
          </Trees>
          <Body>{t.forestWaysCommunityBody}</Body>
        </Way>
      </Ways>
      <Together>{t.forestWaysTogether}</Together>
    </Wrap>
  );
};

export default ForestWays;
