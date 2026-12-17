type FocusArea =
  | "face"
  | "faces"
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right";

interface ContentfulImageOptions {
  width: number;
  height: number;
  focus?: FocusArea;
  /** WebP quality, 1-100. Cards are fine at 65; use more for faces. */
  quality?: number;
}

export function contentfulImageUrl(
  url: string,
  { width, height, focus = "center", quality = 65 }: ContentfulImageOptions,
): string {
  const base = url.split("?")[0];
  /* Contentful serves the original format unless `fm` is set: the uploads
     here are PNG, which made the portrait and the project cards ~2.6 MB of
     the homepage. WebP is visually the same at these sizes and an order of
     magnitude smaller. */
  const params = new URLSearchParams({
    w: String(width),
    h: String(height),
    fit: "crop",
    f: focus,
    fm: "webp",
    q: String(quality),
  });
  return `${base}?${params}`;
}
