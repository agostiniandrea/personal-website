import { useEffect, useRef, useState } from "react";

/**
 * Becomes `true` once the element is within `margin` of the viewport, and
 * stays `true` after that. Use it to mount heavy content (images) only when
 * the reader is about to see it.
 *
 * Without `IntersectionObserver` (old browsers) it reports `true` right away,
 * so the content is never withheld.
 */
export function useNearViewport<T extends Element>(margin = "300px") {
  const ref = useRef<T | null>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (isNear) return;
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [isNear, margin]);

  return [ref, isNear] as const;
}
