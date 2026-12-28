import React from "react";

import { useRouter } from "next/router";

import styled from "styled-components";

import { useI18n } from "@lib/utils/i18n";

interface EveryoneIsWelcomeBadgeProps {
  className?: string;
}

// The "Everyone Is Welcome" badge from everyoneiswelcome.club, saved as a
// static file (public/everyone-is-welcome.svg) and shown unmodified, next to
// the sustainability credentials. Like the Green Web badge it is not
// hotlinked: no third-party request on page view, and the artwork cannot change
// under the page. It is a statement of values from an independent initiative,
// not an accessibility claim (the accessibility statement says so); the link
// goes back to the initiative's site.
const EVERYONE_IS_WELCOME_URL = "https://everyoneiswelcome.club/";

const BadgeLink = styled.a`
  display: inline-flex;
  line-height: 0;
`;

/* The same height as its neighbours in the footer: the Green Web badge is
   120 × 57 and the Tree-Nation label 167 × 58, so the three share one visual
   baseline. The width follows the artwork, so the badge is never stretched. */
const BadgeImage = styled.img`
  display: block;
  height: 3.5625rem;
  width: auto;
`;

const EveryoneIsWelcomeBadge: React.FC<EveryoneIsWelcomeBadgeProps> = ({
  className,
}) => {
  const router = useRouter();
  const t = useI18n(router.locale);

  return (
    <BadgeLink
      className={className}
      href={EVERYONE_IS_WELCOME_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      <BadgeImage
        src="/everyone-is-welcome.svg"
        alt={t.inclusionBadgeAlt}
        width={57}
        height={57}
        loading="lazy"
        decoding="async"
      />
    </BadgeLink>
  );
};

export default EveryoneIsWelcomeBadge;
