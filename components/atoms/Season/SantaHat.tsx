import { CHRISTMAS_PALETTE } from "@lib/utils/season";

/* A little Santa hat for the logo's disc, drawn in the logo's own 1000-unit
   space so it scales with the mark and stays sharp at any size. It sits on the
   disc's upper left, tilted along its curve, with the trim overlapping the
   edge so it reads as worn, not stuck on. It is an SVG group: BrandLogo drops
   it into its own <svg> during the season and leaves the mark untouched. */
const SantaHat: React.FC = () => (
  <g
    data-testid="santa-hat"
    transform="translate(204 104) rotate(-30) scale(0.9)"
  >
    <path
      d="M-190 6 C-196 -100 -140 -205 -45 -255 C25 -292 125 -290 196 -222 C150 -250 104 -242 74 -204 C98 -140 150 -66 190 6 Z"
      fill={CHRISTMAS_PALETTE.cranberry}
    />
    <path
      d="M74 -204 C98 -140 150 -66 190 6 L36 6 C66 -56 74 -130 74 -204 Z"
      fill={CHRISTMAS_PALETTE.cranberryDeep}
      opacity="0.5"
    />
    <path
      d="M-150 -60 C-140 -130 -100 -190 -45 -228"
      fill="none"
      opacity="0.3"
      stroke="#ffffff"
      strokeLinecap="round"
      strokeWidth="14"
    />
    <rect
      fill={CHRISTMAS_PALETTE.snow}
      height="100"
      rx="50"
      width="430"
      x="-215"
      y="-48"
    />
    <circle cx="202" cy="-224" fill={CHRISTMAS_PALETTE.snow} r="50" />
  </g>
);

export default SantaHat;
