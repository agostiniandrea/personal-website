import { CHRISTMAS_PALETTE } from "@lib/utils/season";

/* A little party hat for the logo's disc, drawn in the logo's own 1000-unit
   space so it scales with the mark and stays sharp at any size. It sits where
   the winter hat did: on the disc's upper left, tilted along its curve, with
   the band overlapping the edge so it reads as worn, not stuck on. It is an SVG
   group: BrandLogo drops it into its own <svg> during the season and leaves the
   mark untouched. Champagne and gold only, the palette's quiet end. */
const PartyHat: React.FC = () => (
  <g
    data-testid="party-hat"
    transform="translate(204 104) rotate(-30) scale(0.9)"
  >
    <path
      d="M-176 6 C-120 -96 -56 -214 0 -292 C56 -214 120 -96 176 6 Z"
      fill={CHRISTMAS_PALETTE.champagneDeep}
    />
    <path
      d="M0 -292 C56 -214 120 -96 176 6 L40 6 C46 -86 30 -200 0 -292 Z"
      fill={CHRISTMAS_PALETTE.champagneDeep}
      opacity="0.55"
    />
    <path
      d="M-92 -132 L92 -132 L116 -90 L-116 -90 Z"
      fill={CHRISTMAS_PALETTE.snow}
      opacity="0.9"
    />
    <path
      d="M-46 -210 L46 -210 L64 -180 L-64 -180 Z"
      fill={CHRISTMAS_PALETTE.snow}
      opacity="0.9"
    />
    <path
      d="M-120 -36 C-84 -110 -52 -170 -22 -226"
      fill="none"
      opacity="0.3"
      stroke="#ffffff"
      strokeLinecap="round"
      strokeWidth="12"
    />
    <rect
      fill={CHRISTMAS_PALETTE.champagne}
      height="76"
      rx="38"
      width="400"
      x="-200"
      y="-36"
    />
    <circle cx="0" cy="-296" fill={CHRISTMAS_PALETTE.champagne} r="40" />
    <circle
      cx="0"
      cy="-296"
      fill={CHRISTMAS_PALETTE.snow}
      opacity="0.55"
      r="20"
    />
  </g>
);

export default PartyHat;
