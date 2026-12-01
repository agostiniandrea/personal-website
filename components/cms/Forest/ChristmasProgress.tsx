import React, { useId, useState } from "react";

import styled from "styled-components";

import {
  type ChristmasForestProgress,
  christmasForestProgress,
} from "@lib/utils/christmasForest";
import { alpha } from "@lib/utils/color";
import { useI18n } from "@lib/utils/i18n";
import { CHRISTMAS_PALETTE } from "@lib/utils/season";

/* The campaign's seasonal colours, from the one palette in `season.tsx`. The
   theme's teal is the Forest's colour all year; the deep evergreen is what
   makes December read as winter without repainting anything, and only ever
   appears as a translucent tint, so it sits on both grounds. The Christmas
   goal is warm gold and the Dream Goal evergreen, both theme tokens
   (`seasonGold`, `seasonGreen`) so they keep their contrast on either ground. */
export const EVERGREEN = CHRISTMAS_PALETTE.evergreen;

/* What the campaign says about the live count, in one place, so the card in the
   Forest and the strip under the hero can never disagree. */
export function useChristmasForestStatus(treeCount: number, locale?: string) {
  const t = useI18n(locale);
  const progress = christmasForestProgress(treeCount);

  const status =
    progress.status === "dream-reached"
      ? t.christmasForestDreamReached
      : progress.status === "goal-reached"
        ? `${t.christmasForestGoalReached} · ${t.christmasForestToDream(progress.remainingToDream)}`
        : t.christmasForestToGoal(progress.remainingToGoal);

  /* What each marker says on hover: the number, which goal it is, and how many
     trees are still missing, from the same live count as everything else. */
  const tooltips: ChristmasMarkerTooltips = {
    goal: {
      title: `${progress.goal} · ${t.christmasForestGoalLabel}`,
      detail:
        progress.remainingToGoal > 0
          ? t.christmasForestToGo(progress.remainingToGoal)
          : t.christmasForestReachedShort,
    },
    dream: {
      title: `${progress.dreamGoal} · ${t.christmasForestDreamLabel}`,
      detail:
        progress.remainingToDream > 0
          ? t.christmasForestToGo(progress.remainingToDream)
          : t.christmasForestReachedShort,
    },
  };

  return { progress, status, t, tooltips };
}

export interface ChristmasMarkerTooltip {
  title: string;
  detail: string;
}

export interface ChristmasMarkerTooltips {
  goal: ChristmasMarkerTooltip;
  dream: ChristmasMarkerTooltip;
}

/* The bar ends at the Dream Goal, with the Christmas goal marked on the way:
   one scale, so the two goals can be read against each other. */
const Bar = styled.div`
  padding: 0.375rem 0;
  position: relative;
`;

const Track = styled.div`
  background: ${alpha(EVERGREEN, 16)};
  border-radius: 999px;
  height: 8px;
  overflow: hidden;
`;

const Fill = styled.div<{ $pct: number; $animate: boolean }>`
  background: ${({ theme }) =>
    `linear-gradient(90deg, ${EVERGREEN}, ${theme.colors.highlight})`};
  border-radius: 999px;
  height: 100%;
  transition: width 1.2s cubic-bezier(0.4, 0, 0.2, 1) 0.3s;
  width: ${({ $animate, $pct }) => ($animate ? `${$pct}%` : "0%")};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/* The markers are real buttons when they carry a tooltip, so the numbers are
   reachable by keyboard and by touch, not only by hovering. The hit area is
   wider than the 3px tick itself. */
const markerReset = `
  appearance: none;
  border: none;
  cursor: default;
  padding: 0;
`;

/* A gold tick across the track at the Christmas goal. */
const GoalTick = styled.button<{ $pct: number }>`
  ${markerReset}
  background: ${({ theme }) => theme.colors.seasonGold};
  border-radius: 2px;
  height: 18px;
  left: ${({ $pct }) => $pct}%;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 3px;

  &::after {
    content: "";
    inset: -8px -10px;
    position: absolute;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.headline};
    outline-offset: 3px;
  }
`;

/* The Dream Goal is where the track ends: a gold ring on the right edge. */
const DreamRing = styled.button`
  ${markerReset}
  background: ${({ theme }) => theme.colors.background};
  border: 2px solid ${({ theme }) => theme.colors.seasonGreen};
  box-shadow: 0 0 0 1px ${({ theme }) => alpha(theme.colors.seasonGreen, 35)};
  border-radius: 50%;
  height: 12px;
  position: absolute;
  right: -2px;
  top: 50%;
  transform: translateY(-50%);
  width: 12px;

  &::after {
    content: "";
    inset: -8px;
    position: absolute;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.headline};
    outline-offset: 3px;
  }
`;

/* Fixed width so it can be kept inside the bar at both ends: the goal tip is
   centred on its tick but never reaches past the bar's right edge, and the
   Dream tip lines up with that edge. */
const TIP_WIDTH = "10.5rem";

const Tip = styled.span<{ $show: boolean; $left?: number; $dream?: boolean }>`
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid
    ${({ $dream, theme }) =>
      $dream
        ? alpha(theme.colors.seasonGreen, 60)
        : alpha(theme.colors.seasonGold, 55)};
  border-radius: ${({ theme }) => theme.radii.sm};
  bottom: 100%;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  left: ${({ $left }) =>
    $left === undefined
      ? "auto"
      : `min(${$left}%, calc(100% - ${TIP_WIDTH} / 2))`};
  margin-bottom: 2px;
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  padding: 0.375rem 0.625rem;
  pointer-events: none;
  position: absolute;
  right: ${({ $left }) => ($left === undefined ? "0" : "auto")};
  text-align: center;
  transform: ${({ $left }) =>
    $left === undefined ? "none" : "translateX(-50%)"};
  transition: opacity 0.15s ease;
  visibility: ${({ $show }) => ($show ? "visible" : "hidden")};
  width: ${TIP_WIDTH};
  z-index: 5;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const TipTitle = styled.span<{ $dream?: boolean }>`
  color: ${({ $dream, theme }) =>
    $dream ? theme.colors.seasonGreen : theme.colors.seasonGold};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
`;

const TipDetail = styled.span`
  color: ${({ theme }) => theme.colors.headline};
  font-size: ${({ theme }) => theme.fontSizes.xs};
`;

interface ChristmasProgressBarProps {
  treeCount: number;
  progress: ChristmasForestProgress;
  status: string;
  ariaLabel: string;
  /** Set once the section is on screen, to run the bar's single fill. */
  inView: boolean;
  testId?: string;
  /** Hidden from assistive tech when the surrounding text already says it. */
  decorative?: boolean;
  /** What the markers say on hover or focus; without it they are plain marks. */
  tooltips?: ChristmasMarkerTooltips;
}

type MarkerKey = "goal" | "dream";

export const ChristmasProgressBar: React.FC<ChristmasProgressBarProps> = ({
  treeCount,
  progress,
  status,
  ariaLabel,
  inView,
  testId,
  decorative = false,
  tooltips,
}) => {
  const id = useId();
  const [active, setActive] = useState<MarkerKey | null>(null);
  const interactive = Boolean(tooltips) && !decorative;

  /* The same four hooks for both markers: hover and focus show the tip, leaving
     or blurring hides it, Escape dismisses it, and a tap shows it on touch. */
  const markerProps = (key: MarkerKey) => ({
    "aria-describedby": `${id}-${key}`,
    onBlur: () => setActive(null),
    onClick: () => setActive(key),
    onFocus: () => setActive(key),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    },
    onMouseEnter: () => setActive(key),
    onMouseLeave: () => setActive(null),
    type: "button" as const,
  });

  return (
    <Bar>
      <div
        data-testid={testId}
        {...(decorative
          ? { "aria-hidden": true }
          : {
              "aria-label": ariaLabel,
              "aria-valuemax": progress.dreamGoal,
              "aria-valuemin": 0,
              "aria-valuenow": Math.min(
                Math.max(0, treeCount),
                progress.dreamGoal,
              ),
              "aria-valuetext": status,
              role: "progressbar",
            })}
      >
        <Track>
          <Fill $animate={inView} $pct={progress.fillPct} />
        </Track>
      </div>
      {interactive && tooltips ? (
        <>
          <GoalTick
            $pct={progress.goalPct}
            aria-label={`${tooltips.goal.title}, ${tooltips.goal.detail}`}
            {...markerProps("goal")}
          />
          <DreamRing
            aria-label={`${tooltips.dream.title}, ${tooltips.dream.detail}`}
            {...markerProps("dream")}
          />
          <Tip
            $left={progress.goalPct}
            $show={active === "goal"}
            id={`${id}-goal`}
            role="tooltip"
          >
            <TipTitle>{tooltips.goal.title}</TipTitle>
            <TipDetail>{tooltips.goal.detail}</TipDetail>
          </Tip>
          <Tip
            $dream
            $show={active === "dream"}
            id={`${id}-dream`}
            role="tooltip"
          >
            <TipTitle $dream>{tooltips.dream.title}</TipTitle>
            <TipDetail>{tooltips.dream.detail}</TipDetail>
          </Tip>
        </>
      ) : (
        <>
          <GoalTick
            $pct={progress.goalPct}
            aria-hidden="true"
            as="span"
            tabIndex={-1}
          />
          <DreamRing aria-hidden="true" as="span" tabIndex={-1} />
        </>
      )}
    </Bar>
  );
};
