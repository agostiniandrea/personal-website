import React from "react";

import {
  About,
  AboutProps,
  BeyondCode,
  BeyondCodeProps,
  Contact,
  ContactProps,
  Experience,
  ExperienceProps,
  Forest,
  ForestProps,
  HeroPortfolio,
  HeroPortfolioProps,
  Journey,
  JourneyProps,
  Projects,
  ProjectsProps,
  Skills,
  SkillsProps,
  Sustainability,
  SustainabilityProps,
} from "@components/cms";
import { ForestTeaser } from "@components/molecules";
import { MODULES } from "@constants";
import { TPageModule } from "@lib/utils/cms";
import { DESKTOP_MODULE_ORDER } from "@lib/utils/sectionOrder";

type DefaultModuleProps = {
  data: TPageModule;
  typename: string;
};

const DefaultModule: React.FC<DefaultModuleProps> = ({
  data = {},
  typename = "",
}) => {
  return (
    <div>
      {typename ? (
        <>
          <h3>
            Component Missing:
            {typename}
          </h3>
          <code>
            <pre>{JSON.stringify(data)} </pre>
          </code>
        </>
      ) : (
        <>
          <h2>Component Missing</h2>
        </>
      )}
    </div>
  );
};

/**
 * Cleans the props of a page module by filtering out the "name" field and transforming image data.
 * @param fields - The fields of the page module.
 * @returns The cleaned props object.
 */
type ContentfulAssetFields = {
  fields?: {
    description?: string;
    file?: {
      url?: string;
      contentType?: string;
      details?: {
        image?: {
          height?: number;
          width?: number;
        };
      };
    };
  };
};

export const cleanProps = (fields: TPageModule["fields"]) => {
  const keys = Object.keys(fields).filter((key) => key !== "name");

  const newProps: Record<string, unknown> = {};

  for (const key of keys) {
    const data = fields[key as keyof typeof fields];

    if (
      typeof data === "string" ||
      typeof data === "number" ||
      typeof data === "boolean"
    ) {
      newProps[key] = data;
    }

    if (Array.isArray(data)) {
      newProps[key] = (data as Array<unknown>).map((item) => {
        if (typeof item === "string") return item;
        if (item !== null && typeof item === "object" && "fields" in item) {
          return cleanProps((item as { fields: TPageModule["fields"] }).fields);
        }
        return item;
      });
    }

    if (data !== null && typeof data === "object" && !Array.isArray(data)) {
      const contentfulData = data as ContentfulAssetFields;
      const nestedFields = contentfulData.fields;

      if (nestedFields?.file?.contentType?.includes("image")) {
        newProps[key] = {
          alt: nestedFields.description,
          height: nestedFields.file.details?.image?.height,
          type: nestedFields.file.contentType,
          url: nestedFields.file.url?.replace("//", "https://"),
          width: nestedFields.file.details?.image?.width,
        } as ImageProps;
      } else if (nestedFields?.file?.url) {
        newProps[key] = (nestedFields.file.url as string).replace(
          "//",
          "https://",
        );
      } else if (nestedFields) {
        newProps[key] = nestedFields;
      }
    }
  }

  return newProps;
};

type ModuleMatrixProps = {
  data: TPageModule;
  pageOrigin: string;
  /** Live Tree-Nation total, taken from the Forest module's data. */
  treesPlanted?: number;
  /** Whether the Christmas Forest campaign is live, from the Forest module. */
  christmasForest?: boolean;
};

const ModuleMatrix: React.FC<ModuleMatrixProps> = ({
  data,
  treesPlanted,
  christmasForest,
}) => {
  const { type, fields } = data;

  const propsComponent = cleanProps(fields);

  switch (type) {
    case MODULES.ABOUT:
      return <About {...(propsComponent as unknown as AboutProps)} />;
    case MODULES.BEYOND_CODE:
      return <BeyondCode {...(propsComponent as unknown as BeyondCodeProps)} />;
    case MODULES.CONTACT:
      return <Contact {...(propsComponent as unknown as ContactProps)} />;
    case MODULES.EXPERIENCE:
      return <Experience {...(propsComponent as unknown as ExperienceProps)} />;
    case MODULES.FOREST:
      return <Forest {...(propsComponent as unknown as ForestProps)} />;
    case MODULES.HERO_PORTFOLIO:
      return (
        <HeroPortfolio
          {...(propsComponent as unknown as HeroPortfolioProps)}
          christmasForest={christmasForest}
          treesPlanted={treesPlanted}
        />
      );
    case MODULES.JOURNEY:
      return <Journey {...(propsComponent as unknown as JourneyProps)} />;
    case MODULES.PROJECTS:
      return <Projects {...(propsComponent as unknown as ProjectsProps)} />;
    case MODULES.SKILLS:
      return <Skills {...(propsComponent as unknown as SkillsProps)} />;
    case MODULES.SUSTAINABILITY:
      return (
        <Sustainability
          {...(propsComponent as unknown as SustainabilityProps)}
        />
      );
    default:
      return <DefaultModule data={data} typename={type} />;
  }
};

type ModuleRendererProps = {
  components: TPageModule[];
  pageOrigin?: string;
};

const ModuleRenderer: React.FC<ModuleRendererProps> = ({
  components = [],
  pageOrigin = "",
  ...rest
}) => {
  const forestModule = components.find(({ type }) => type === MODULES.FOREST);
  const forestProps = forestModule ? cleanProps(forestModule.fields) : {};
  const feedbackTrees = Number(
    forestProps.treesDedicatedCount ?? forestProps.seasonProjectTreesCount ?? 0,
  );
  const totalTrees = Number(forestProps.treeCount ?? 0);
  const christmasForest = forestProps.christmasForest === true;
  const orderedComponents = components
    .map((component, index) => ({ component, index }))
    .sort(
      (a, b) =>
        (DESKTOP_MODULE_ORDER[a.component.type] ?? Number.MAX_SAFE_INTEGER) -
          (DESKTOP_MODULE_ORDER[b.component.type] ?? Number.MAX_SAFE_INTEGER) ||
        a.index - b.index,
    )
    .map(({ component }) => component);

  return (
    <>
      {orderedComponents.map((componentData, index) => (
        <React.Fragment key={`${componentData.id}-${index.toString()}`}>
          {componentData && (
            <ModuleMatrix
              data={componentData}
              pageOrigin={pageOrigin}
              christmasForest={christmasForest}
              treesPlanted={totalTrees}
              {...rest}
            />
          )}
          {componentData.type === MODULES.PROJECTS && (
            <ForestTeaser
              feedbackTrees={feedbackTrees}
              totalTrees={totalTrees}
            />
          )}
        </React.Fragment>
      ))}
    </>
  );
};

export default ModuleRenderer;
