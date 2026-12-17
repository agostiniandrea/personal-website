import { useRouter } from "next/router";

import { ArrowUpRight } from "lucide-react";
import styled from "styled-components";

import { Flex, Grid, Heading, Image, Link, Text } from "@components/ions";
import { Badge, Section } from "@components/molecules";
import { BREAKPOINTS_BELOW } from "@constants";
import { trackEvent } from "@lib/utils/analytics";
import { useI18n } from "@lib/utils/i18n";
import { contentfulImageUrl } from "@utils/contentfulImage";
import { useNearViewport } from "@utils/useNearViewport";

const STATUS_LABELS: Record<string, Record<string, string>> = {
  internal: { en: "Internal", it: "Interno" },
  live: { en: "Live", it: "Live" },
  "pre-launch": { en: "Pre-launch", it: "Pre lancio" },
};

export interface ProjectItem {
  title: string;
  description: string;
  tags?: string[];
  url?: string;
  urlLabel?: string;
  status?: "internal" | "live" | "pre-launch";
  image?: ImageProps;
}

export interface ProjectsProps {
  sectionLabel: string;
  heading: string;
  items: ProjectItem[];
}

const ProjectsGrid = styled(Grid)``;

const Card = styled.article`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;

  &::before {
    background: linear-gradient(
      90deg,
      var(--color-ring-start),
      var(--color-ring-end)
    );
    content: "";
    height: 3px;
    left: 0;
    opacity: 0;
    position: absolute;
    right: 0;
    top: 0;
    transition: opacity 0.2s ease;
    z-index: 1;
  }

  @media (hover: hover) {
    &:hover {
      border-color: ${({ theme }) => theme.colors.highlight};
      box-shadow: 0 4px 24px ${({ theme }) => theme.colors.surface};

      &::before {
        opacity: 1;
      }
    }
  }
`;

const ImageSlot = styled.div`
  aspect-ratio: 16 / 9;
  background: ${({ theme }) => theme.colors.surface};
  flex-shrink: 0;
  overflow: hidden;
  position: relative;
  width: 100%;
`;

const Placeholder = styled.div`
  align-items: center;
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.surface} 0%,
    ${({ theme }) => theme.colors.badgeBg} 100%
  );
  display: flex;
  height: 100%;
  justify-content: center;
  padding: ${({ theme }) => theme.space.lg};
  width: 100%;
`;

const PlaceholderText = styled.span`
  color: ${({ theme }) => theme.colors.highlight};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  opacity: 0.6;
  text-align: center;
`;

const CardBody = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: ${({ theme }) => theme.space.xl};

  @media (max-width: ${BREAKPOINTS_BELOW.mobile}) {
    padding: ${({ theme }) => theme.space.lg};
  }
`;

const CardTitle = styled(Heading).attrs({ size: "card", as: "h3" })`
  margin: 0 0 ${({ theme }) => theme.space.md};
`;

const CardDescription = styled(Text)`
  flex: 1;
  margin-bottom: ${({ theme }) => theme.space.xl};
`;

const StatusTag = styled.span`
  align-self: flex-start;
  color: ${({ theme }) => theme.colors.secondary};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  letter-spacing: 0.1em;
  text-transform: uppercase;
`;

const CardLink = styled(Link)`
  align-items: center;
  display: inline-flex;
  gap: 0.375rem;
  align-self: flex-start;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.bold};

  &:hover {
    text-decoration: underline;
  }

  &::after {
    content: "";
    inset: 0;
    position: absolute;
  }

  /* The trailing glyph is geometrically centred already; a diagonal arrow just
     reads as lifted next to lowercase text, so nudge it optically. */
  svg {
    transform: translateY(1px);
  }
`;

/* The card images are about 2/3 of what the section weighs, and most readers
   never scroll that far, so each one is mounted only when its slot is about to
   come into view. The slot keeps its 16:9 box, so nothing shifts when the
   image arrives. */
const ProjectImage: React.FC<{ item: ProjectItem }> = ({ item }) => {
  const [slotRef, isNear] = useNearViewport<HTMLDivElement>();

  return (
    <ImageSlot ref={slotRef}>
      {item.image ? (
        isNear && (
          <Image
            src={contentfulImageUrl(item.image.url, {
              width: 1200,
              height: 675,
            })}
            alt={item.image.alt || item.title}
            width={1200}
            height={675}
            sizes="(max-width: 899px) 100vw, (max-width: 1535px) 50vw, 33vw"
          />
        )
      ) : (
        <Placeholder>
          <PlaceholderText>{item.title}</PlaceholderText>
        </Placeholder>
      )}
    </ImageSlot>
  );
};

const Projects: React.FC<ProjectsProps> = ({
  sectionLabel,
  heading,
  items,
}) => {
  const { locale = "en" } = useRouter();
  const t = useI18n(locale);
  return (
    <Section id="projects" eyebrow={sectionLabel} heading={heading}>
      <ProjectsGrid columns={[1, undefined, 2, undefined, 3]} gap="xl">
          {items.map((item) => (
            <Card key={item.title}>
              <ProjectImage item={item} />
              <CardBody>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription variant="small">
                  {item.description}
                </CardDescription>
                {item.tags && item.tags.length > 0 && (
                  <Flex gap="sm" wrap="wrap" styles="margin-bottom: 1.5rem;">
                    {item.tags.map((tag) => (
                      <Badge key={tag} size="sm">
                        {tag}
                      </Badge>
                    ))}
                  </Flex>
                )}
                {item.url ? (
                  <CardLink
                    href={item.url}
                    isExternal
                    ariaLabel={t.viewProject(item.title)}
                    onClick={() =>
                      trackEvent("project_opened", { project_name: item.title })
                    }
                  >
                    {item.urlLabel ?? "View project"}
                    <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                  </CardLink>
                ) : item.status ? (
                  <StatusTag>
                    — {STATUS_LABELS[item.status]?.[locale] ?? item.status}
                  </StatusTag>
                ) : null}
              </CardBody>
            </Card>
          ))}
        </ProjectsGrid>
    </Section>
  );
};

export default Projects;
