import React, { useId, useState } from "react";

import { Check } from "lucide-react";
import styled, { keyframes } from "styled-components";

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
  position: relative;
`;

/* Once the Christmas goal is behind the forest, the fill ends in the goal's
   gold, so the bar reads as a finished first stage. */
const Fill = styled.div<{
  $pct: number;
  $animate: boolean;
  $goalDone: boolean;
}>`
  background: ${({ $goalDone, theme }) =>
    $goalDone
      ? `linear-gradient(90deg, ${EVERGREEN}, ${theme.colors.highlight} 72%, ${theme.colors.seasonGold})`
      : `linear-gradient(90deg, ${EVERGREEN}, ${theme.colors.highlight})`};
  border-radius: 999px;
  height: 100%;
  position: relative;
  transition: width 1.2s cubic-bezier(0.4, 0, 0.2, 1) 0.3s;
  width: ${({ $animate, $pct }) => ($animate ? `${$pct}%` : "0%")};
  z-index: 1;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const stripes = keyframes`
  to {
    background-position: 1rem 0;
  }
`;

const pop = keyframes`
  0% {
    transform: translate(-50%, -50%) scale(0.5);
  }
  70% {
    transform: translate(-50%, -50%) scale(1.15);
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
  }
`;

const ringPulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-season-green) 55%, transparent);
  }
  70% {
    box-shadow: 0 0 0 9px transparent;
  }
  100% {
    box-shadow: 0 0 0 0 transparent;
  }
`;

/* The last stretch, from the Christmas goal to the Dream Goal: a soft green
   band with slow diagonal stripes, so the 50 trees that are left read as the
   one thing still to do. The fill runs over it as the forest grows. */
const FinalStretch = styled.span<{ $from: number }>`
  animation: ${stripes} 1.4s linear infinite;
  background-color: ${({ theme }) => alpha(theme.colors.seasonGreen, 24)};
  background-image: linear-gradient(
    45deg,
    ${({ theme }) => alpha(theme.colors.seasonGreen, 45)} 25%,
    transparent 25%,
    transparent 50%,
    ${({ theme }) => alpha(theme.colors.seasonGreen, 45)} 50%,
    ${({ theme }) => alpha(theme.colors.seasonGreen, 45)} 75%,
    transparent 75%,
    transparent
  );
  background-size: 1rem 1rem;
  bottom: 0;
  left: ${({ $from }) => $from}%;
  position: absolute;
  right: 0;
  top: 0;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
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

/* A gold tick across the track at the Christmas goal; once the goal is
   reached it becomes a gold badge with a check, the first stage done. */
const GoalTick = styled.button<{ $pct: number; $done: boolean }>`
  ${markerReset}
  align-items: center;
  animation: ${({ $done }) => ($done ? pop : "none")} 0.6s ease-out 1.4s both;
  background: ${({ theme }) => theme.colors.seasonGold};
  border-radius: ${({ $done }) => ($done ? "50%" : "2px")};
  color: ${({ theme }) => theme.colors.background};
  display: ${({ $done }) => ($done ? "inline-flex" : "block")};
  height: ${({ $done }) => ($done ? "20px" : "18px")};
  justify-content: center;
  left: ${({ $pct }) => $pct}%;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: ${({ $done }) => ($done ? "20px" : "3px")};
  z-index: 2;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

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

/* The Dream Goal is where the track ends: a green ring on the right edge. When
   it is the next stop it grows and gives off a slow pulse. */
const DreamRing = styled.button<{ $focus?: boolean }>`
  ${markerReset}
  animation: ${({ $focus }) => ($focus ? ringPulse : "none")} 2.4s ease-out
    infinite;
  background: ${({ $focus, theme }) =>
    $focus ? theme.colors.seasonGreen : theme.colors.background};
  border: 2px solid ${({ theme }) => theme.colors.seasonGreen};
  box-shadow: 0 0 0 1px ${({ theme }) => alpha(theme.colors.seasonGreen, 35)};
  border-radius: 50%;
  height: ${({ $focus }) => ($focus ? "16px" : "12px")};
  position: absolute;
  right: ${({ $focus }) => ($focus ? "-4px" : "-2px")};
  top: 50%;
  transform: translateY(-50%);
  width: ${({ $focus }) => ($focus ? "16px" : "12px")};
  z-index: 2;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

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
  /* The first stage is behind the forest once the status moves past
     "building"; the Dream Goal is the next stop only until it is reached too. */
  const goalDone = progress.status !== "building";
  const dreamNext = progress.status === "goal-reached";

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
          {dreamNext && <FinalStretch $from={progress.goalPct} />}
          <Fill
            $animate={inView}
            $goalDone={goalDone}
            $pct={progress.fillPct}
          />
        </Track>
      </div>
      {interactive && tooltips ? (
        <>
          <GoalTick
            $done={goalDone}
            $pct={progress.goalPct}
            aria-label={`${tooltips.goal.title}, ${tooltips.goal.detail}`}
            {...markerProps("goal")}
          >
            {goalDone && <Check aria-hidden="true" size={12} strokeWidth={3} />}
          </GoalTick>
          <DreamRing
            $focus={dreamNext}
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
            $done={goalDone}
            $pct={progress.goalPct}
            aria-hidden="true"
            as="span"
            tabIndex={-1}
          >
            {goalDone && <Check aria-hidden="true" size={12} strokeWidth={3} />}
          </GoalTick>
          <DreamRing
            $focus={dreamNext}
            aria-hidden="true"
            as="span"
            tabIndex={-1}
          />
        </>
      )}
    </Bar>
  );
};
