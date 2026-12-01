import React from "react";

import { Sparkle } from "lucide-react";
import styled from "styled-components";

import { BREAKPOINTS_BELOW } from "@constants";
import { CHRISTMAS_FOREST } from "@lib/utils/christmasForest";
import { alpha } from "@lib/utils/color";

import { ChristmasTree } from "./ChristmasDecor";
import {
  ChristmasProgressBar,
  EVERGREEN,
  useChristmasForestStatus,
} from "./ChristmasProgress";

export interface ChristmasForestProps {
  /** The live forest total from Tree-Nation, measured against the goals. */
  treeCount: number;
  /** Set once the section is on screen, to run the bar's single fill. */
  inView?: boolean;
  locale?: string;
}

const Card = styled.div`
  background: linear-gradient(
    160deg,
    ${alpha(EVERGREEN, 14)},
    ${alpha(EVERGREEN, 4)}
  );
  border: 1px solid ${({ theme }) => alpha(theme.colors.milestone, 32)};
  border-radius: 1rem;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.lg};
  margin-bottom: 2.5rem;
  padding: ${({ theme }) => theme.space["2xl"]};

  @media (max-width: ${BREAKPOINTS_BELOW.mobile}) {
    gap: ${({ theme }) => theme.space.md};
    margin-bottom: 1.5rem;
    padding: ${({ theme }) => theme.space.lg};
  }
`;

const Header = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.md};
  justify-content: space-between;
`;

const Eyebrow = styled.h3`
  align-items: center;
  color: ${({ theme }) => theme.colors.milestone};
  display: inline-flex;
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  gap: 0.5rem;
  letter-spacing: 0.12em;
  margin: 0;
  text-transform: uppercase;

  svg {
    fill: ${({ theme }) => theme.colors.milestone};
    flex-shrink: 0;
  }
`;

const Period = styled.span`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  letter-spacing: 0.05em;
`;

const Body = styled.p`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.md};
  line-height: 1.6;
  margin: 0;
  max-width: 42rem;
`;

const Footer = styled.div`
  align-items: flex-end;
  display: flex;
  gap: ${({ theme }) => theme.space.lg};
  justify-content: space-between;
`;

const Readout = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  min-width: 0;
`;

const Status = styled.p<{ $reached: boolean }>`
  color: ${({ $reached, theme }) =>
    $reached ? theme.colors.seasonGold : theme.colors.headline};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semiBold};
  margin: 0;
`;

const Legend = styled.ul`
  color: ${({ theme }) => theme.colors.paragraph};
  display: flex;
  flex-wrap: wrap;
  font-size: ${({ theme }) => theme.fontSizes.xs};
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.lg};
  list-style: none;
  margin: 0;
  padding: 0;
`;

const LegendItem = styled.li<{ $ring?: boolean }>`
  align-items: center;
  display: inline-flex;
  gap: 0.5rem;

  &::before {
    background: ${({ $ring, theme }) =>
      $ring ? theme.colors.background : theme.colors.seasonGold};
    border: 2px solid
      ${({ $ring, theme }) =>
        $ring ? theme.colors.seasonGreen : theme.colors.seasonGold};
    border-radius: ${({ $ring }) => ($ring ? "50%" : "2px")};
    content: "";
    flex-shrink: 0;
    height: ${({ $ring }) => ($ring ? "10px" : "12px")};
    width: ${({ $ring }) => ($ring ? "10px" : "3px")};
  }
`;

/* Said once, plainly: the bar counts what Tree-Nation has recorded, so a tree
   planned for tomorrow is not in it. */
const Note = styled.p`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  margin: 0;
`;

/* The bar takes the width the tree leaves it, so the 350 and 400 markers stay
   true to the bar's own scale. The tree is a still decoration at the end of
   the row, centred on the bar's line; it says nothing about progress. */
const BarRow = styled.div`
  align-items: center;
  display: flex;
  gap: ${({ theme }) => theme.space.lg};

  & > :first-child {
    flex: 1;
    min-width: 0;
  }

  @media (max-width: ${BREAKPOINTS_BELOW.mobile}) {
    gap: ${({ theme }) => theme.space.md};
  }
`;

const TreeSlot = styled.div`
  flex-shrink: 0;
  width: 3rem;

  @media (max-width: ${BREAKPOINTS_BELOW.mobile}) {
    width: 2.25rem;
  }
`;

const ChristmasForest: React.FC<ChristmasForestProps> = ({
  treeCount,
  inView = false,
  locale,
}) => {
  const { progress, status, t, tooltips } = useChristmasForestStatus(
    treeCount,
    locale,
  );

  return (
    <Card data-testid="christmas-forest">
      <Header>
        <Eyebrow>
          <Sparkle aria-hidden="true" size={14} strokeWidth={2} />
          {t.christmasForestLabel}
        </Eyebrow>
        <Period>{t.christmasForestPeriod}</Period>
      </Header>

      <Body>{t.christmasForestBody}</Body>
      <Body data-testid="christmas-forest-goals">
        {t.christmasForestGoalsExplain(
          CHRISTMAS_FOREST.goal,
          CHRISTMAS_FOREST.dreamGoal,
        )}
      </Body>

      <BarRow>
        <ChristmasProgressBar
          ariaLabel={t.christmasForestAria}
          inView={inView}
          progress={progress}
          status={status}
          testId="christmas-forest-progress"
          tooltips={tooltips}
          treeCount={treeCount}
        />
        <TreeSlot>
          <ChristmasTree />
        </TreeSlot>
      </BarRow>

      <Footer>
        <Readout>
          <Status
            $reached={progress.status !== "building"}
            data-testid="christmas-forest-status"
          >
            {status}
          </Status>
          <Legend>
            <LegendItem>
              {t.christmasForestGoalLegend(CHRISTMAS_FOREST.goal)}
            </LegendItem>
            <LegendItem $ring>
              {t.christmasForestDreamLegend(CHRISTMAS_FOREST.dreamGoal)}
            </LegendItem>
          </Legend>
          <Note data-testid="christmas-forest-note">
            {t.christmasForestNote}
          </Note>
        </Readout>
      </Footer>
    </Card>
  );
};

export default ChristmasForest;
