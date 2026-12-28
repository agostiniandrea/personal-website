import React, { useEffect, useState } from "react";

import { useRouter } from "next/router";

import { ArrowRight, Check, Sparkle } from "lucide-react";
import styled from "styled-components";

import { LeafIcon } from "@components/molecules";
import { BREAKPOINTS } from "@constants";
import { CHRISTMAS_FOREST } from "@lib/utils/christmasForest";
import { alpha, tint } from "@lib/utils/color";
import { requestFeedbackModal } from "@lib/utils/feedbackEvents";
import {
  lastMilestoneReached,
  milestoneProgress,
} from "@lib/utils/forestMilestones";
import { useI18n } from "@lib/utils/i18n";

import {
  ChristmasProgressBar,
  useChristmasForestStatus,
} from "./ChristmasProgress";

export interface HeroForestProps {
  /** The live forest total from Tree-Nation. */
  treeCount: number;
  /** While the Christmas Forest campaign runs, the panel carries its goal. */
  christmasForest?: boolean;
}

/* The Forest as part of the introduction, as one slim strip inside the hero
   rather than a block: what it is, the mechanism, where it stands and how to
   join, on a single row from tablet up. The Forest section tells the whole
   story. The permanent look is the theme's teal; December only adds a gold
   label and goal on top, so removing the campaign leaves the strip whole. */
const Panel = styled.section`
  align-items: center;
  background: ${({ theme }) =>
    `linear-gradient(
      112deg,
      ${theme.colors.surfaceRaised} 0%,
      ${tint(theme.colors.highlight, 3, theme.colors.surfaceRaised)} 100%
    )`};
  border: 1px solid ${({ theme }) => alpha(theme.colors.highlight, 34)};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-sizing: border-box;
  display: grid;
  gap: ${({ theme }) => theme.space.lg};
  grid-template-columns: minmax(0, 1fr);
  margin-top: ${({ theme }) => theme.space.xl};
  padding: ${({ theme }) => theme.space.lg};
  width: 100%;

  @media (min-width: ${BREAKPOINTS.xTablet}) {
    gap: ${({ theme }) => theme.space.xl};
    grid-template-columns: minmax(0, 1.25fr) minmax(12rem, 1fr) auto;
    margin-top: ${({ theme }) => theme.space["2xl"]};
    padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.xl};
  }

  /* Wide screens: the same three areas, with more air between them and a
     little more around the edge, so the strip fills the width without the
     progress being squeezed or any rule between the groups. */
  @media (min-width: ${BREAKPOINTS.tablet}) {
    column-gap: ${({ theme }) => theme.space["4xl"]};
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1.2fr) auto;
    padding: ${({ theme }) => theme.space.xl}
      ${({ theme }) => theme.space["3xl"]};
  }
`;

const Intro = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
`;

const TopRow = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.lg};
  justify-content: flex-start;
`;

const Eyebrow = styled.p`
  align-items: center;
  color: ${({ theme }) => theme.colors.highlight};
  display: inline-flex;
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  gap: ${({ theme }) => theme.space.sm};
  letter-spacing: 0.16em;
  margin: 0;
  text-transform: uppercase;
`;

const SeasonLabel = styled.p`
  align-items: center;
  color: ${({ theme }) => theme.colors.milestone};
  display: inline-flex;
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

const Heading = styled.h2`
  color: ${({ theme }) => theme.colors.headline};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  line-height: ${({ theme }) => theme.lineHeights.tight};
  margin: 0;
`;

const Mechanism = styled.p`
  color: ${({ theme }) => theme.colors.highlight};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semiBold};
  line-height: 1.3;
  margin: 0;
`;

const Figures = styled.div`
  align-items: flex-end;
  display: flex;
  gap: ${({ theme }) => theme.space.lg};
  justify-content: space-between;
`;

const Figure = styled.div<{ $end?: boolean }>`
  align-items: ${({ $end }) => ($end ? "flex-end" : "flex-start")};
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  text-align: ${({ $end }) => ($end ? "right" : "left")};
`;

const FigureNumber = styled.span<{ $gold?: boolean; $green?: boolean }>`
  color: ${({ $gold, $green, theme }) =>
    $gold
      ? theme.colors.seasonGold
      : $green
        ? theme.colors.seasonGreen
        : theme.colors.headline};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  line-height: ${({ theme }) => theme.lineHeights.tight};
`;

/* The Dream Goal is mentioned, not promoted: smaller and softer than the
   Christmas goal the whole strip is built around. */
const DreamNote = styled.span`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  margin-left: ${({ theme }) => theme.space.sm};
  opacity: 0.8;
`;

/* A touch lighter than the body text: on the strip's green ground the plain
   paragraph grey fell just under 4.5:1 in the dark theme. */
const FigureLabel = styled.span`
  color: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.paragraph} 85%,
    ${({ theme }) => theme.colors.headline}
  );
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

/* The permanent bar: the live count against the next milestone. */
const MeterTrack = styled.div`
  background: ${({ theme }) => alpha(theme.colors.highlight, 14)};
  border-radius: 999px;
  height: 8px;
  overflow: hidden;
`;

const MeterFill = styled.div<{ $pct: number; $animate: boolean }>`
  background: ${({ theme }) => theme.colors.highlight};
  border-radius: 999px;
  height: 100%;
  transition: width 1.2s cubic-bezier(0.4, 0, 0.2, 1) 0.3s;
  width: ${({ $animate, $pct }) => ($animate ? `${$pct}%` : "0%")};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Meter = styled.div`
  padding: 0.375rem 0;
`;

const Status = styled.p`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  margin: 0;
  margin-top: ${({ theme }) => theme.space.xs};
`;

/* Once the Christmas goal is reached, the line under the bar becomes the news
   (gold, the achievement) and the next stop (green, the Dream Goal). */
const Achieved = styled.span`
  align-items: center;
  color: ${({ theme }) => theme.colors.seasonGold};
  display: flex;
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  gap: 0.375rem;

  svg {
    flex-shrink: 0;
  }
`;

const NextStop = styled.span`
  color: ${({ theme }) => theme.colors.seasonGreen};
  display: block;
  font-weight: ${({ theme }) => theme.fontWeights.semiBold};
`;

const Actions = styled.div`
  align-items: stretch;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.xs};

  @media (min-width: ${BREAKPOINTS.xTablet}) {
    align-items: center;
  }
`;

const FeedbackButton = styled.button`
  align-items: center;
  background: ${({ theme }) => theme.colors.button};
  border-radius: ${({ theme }) => theme.radii.sm};
  color: ${({ theme }) => theme.colors.button_text};
  cursor: pointer;
  display: inline-flex;
  font-family: inherit;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  gap: 0.5rem;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0.5rem 1.25rem;
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.headline};
    outline-offset: 3px;
  }
`;

const ExploreLink = styled.a`
  align-items: center;
  color: ${({ theme }) => theme.colors.highlight};
  display: inline-flex;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  gap: 0.375rem;
  justify-content: center;
  min-height: 2.75rem;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.headline};
    outline-offset: 3px;
  }

  svg {
    transform: translateY(1px);
  }
`;

const HeroForest: React.FC<HeroForestProps> = ({
  treeCount,
  christmasForest = false,
}) => {
  const { locale } = useRouter();
  const t = useI18n(locale);
  const campaign = useChristmasForestStatus(treeCount, locale);
  const milestone = milestoneProgress(treeCount);
  const lastMilestone = lastMilestoneReached(treeCount);
  /* Between 350 and 400 the strip is about the Dream Goal: the Christmas goal
     is shown as done and the next stop takes the figure. */
  const goalReached =
    christmasForest && campaign.progress.status === "goal-reached";
  /* Past 400 the strip keeps the Dream Goal as its figure and thanks the
     community instead of pointing at a next stop. */
  const dreamReached =
    christmasForest && campaign.progress.status === "dream-reached";
  /* The panel sits in the hero, above the fold, so the bar fills once on
     arrival rather than waiting for a scroll. */
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    setFilled(true);
  }, []);

  /* On desktop the Forest is on the same page, so glide to it. On the mobile
     Home view it is hidden, and the plain #forest link is what the tab bar
     listens to (it switches to the Forest tab on the hash change). */
  const openForest = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const forest = document.getElementById("forest");
    if (!forest || forest.getClientRects().length === 0) return;
    e.preventDefault();
    forest.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  };

  /* One count, two readings. In December the bar runs to the Dream Goal with
     the Christmas goal marked on it; the rest of the year it runs to the next
     milestone. Both read the same live total, so they cannot disagree. */
  const status = christmasForest
    ? campaign.status
    : lastMilestone !== null
      ? `${t.forestMilestonePassed(lastMilestone)} · ${t.forestMilestone(milestone.pct)}`
      : t.forestMilestone(milestone.pct);

  return (
    <Panel
      aria-labelledby="hero-forest-heading"
      data-testid="hero-forest"
      id="hero-forest"
    >
      <Intro>
        <TopRow>
          <Eyebrow>
            <LeafIcon size={16} />
            {t.forestHeroEyebrow}
          </Eyebrow>
          {christmasForest && (
            <SeasonLabel data-testid="hero-forest-season">
              <Sparkle aria-hidden="true" size={14} strokeWidth={2} />
              {t.christmasForestLabel}
            </SeasonLabel>
          )}
        </TopRow>
        <Heading id="hero-forest-heading">{t.forestHeroHeading}</Heading>
        <Mechanism>{t.forestHeroMechanism}</Mechanism>
      </Intro>

      <div>
        <Figures>
          <Figure>
            <FigureNumber data-testid="hero-forest-count">
              {treeCount}
            </FigureNumber>
            <FigureLabel>{t.forestHeroTreesLabel}</FigureLabel>
          </Figure>
          {goalReached || dreamReached ? (
            <Figure $end data-testid="hero-forest-goal">
              <FigureNumber $green>{CHRISTMAS_FOREST.dreamGoal}</FigureNumber>
              <FigureLabel>{t.christmasForestDreamLabel}</FigureLabel>
            </Figure>
          ) : christmasForest ? (
            <Figure $end data-testid="hero-forest-goal">
              <FigureNumber $gold>{CHRISTMAS_FOREST.goal}</FigureNumber>
              <FigureLabel>{t.christmasForestGoalLabel}</FigureLabel>
            </Figure>
          ) : (
            <Figure $end data-testid="hero-forest-goal">
              <FigureNumber>{milestone.target}</FigureNumber>
              <FigureLabel>{t.forestHeroNextMilestone}</FigureLabel>
            </Figure>
          )}
        </Figures>

        {christmasForest ? (
          <ChristmasProgressBar
            ariaLabel={t.christmasForestAria}
            inView={filled}
            progress={campaign.progress}
            status={campaign.status}
            testId="hero-forest-progress"
            tooltips={campaign.tooltips}
            treeCount={treeCount}
          />
        ) : (
          <Meter
            aria-label={t.forestProgressTitle}
            aria-valuemax={milestone.target}
            aria-valuemin={0}
            aria-valuenow={treeCount}
            aria-valuetext={status}
            data-testid="hero-forest-progress"
            role="progressbar"
          >
            <MeterTrack>
              <MeterFill $animate={filled} $pct={milestone.pct} />
            </MeterTrack>
          </Meter>
        )}
        <Status data-testid="hero-forest-status">
          {dreamReached ? (
            <>
              <Achieved>
                <Check aria-hidden="true" size={14} strokeWidth={3} />
                {t.christmasForestDreamTitle(CHRISTMAS_FOREST.dreamGoal)}
              </Achieved>
              <NextStop>
                {t.christmasForestDreamSupport(CHRISTMAS_FOREST.dreamGoal)}
              </NextStop>
            </>
          ) : goalReached ? (
            <>
              <Achieved>
                <Check aria-hidden="true" size={14} strokeWidth={3} />
                {t.christmasForestCelebrateTitle(CHRISTMAS_FOREST.goal)}
              </Achieved>
              <NextStop>
                {t.christmasForestNextStop(CHRISTMAS_FOREST.dreamGoal)}{" "}
                {t.christmasForestToGo(campaign.progress.remainingToDream)}
              </NextStop>
            </>
          ) : (
            <>
              {status}
              {christmasForest && campaign.progress.status === "building" && (
                <DreamNote data-testid="hero-forest-dream">
                  · {t.christmasForestDreamNote(CHRISTMAS_FOREST.dreamGoal)}
                </DreamNote>
              )}
            </>
          )}
        </Status>
      </div>

      <Actions>
        <FeedbackButton
          aria-haspopup="dialog"
          data-testid="hero-forest-feedback"
          onClick={requestFeedbackModal}
          type="button"
        >
          <LeafIcon size={16} />
          {t.forestHeroCta}
        </FeedbackButton>
        <ExploreLink
          data-testid="hero-forest-explore"
          href="#forest"
          onClick={openForest}
        >
          {t.forestInlineCta}
          <ArrowRight aria-hidden="true" size={16} strokeWidth={2} />
        </ExploreLink>
      </Actions>
    </Panel>
  );
};

export default HeroForest;
