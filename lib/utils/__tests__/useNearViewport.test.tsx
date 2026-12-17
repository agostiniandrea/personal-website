import { act, render, screen } from "@testing-library/react";

import { useNearViewport } from "../useNearViewport";

const Probe = ({ margin }: { margin?: string }) => {
  const [ref, isNear] = useNearViewport<HTMLDivElement>(margin);
  return (
    <div ref={ref} data-testid="probe">
      {isNear ? "near" : "far"}
    </div>
  );
};

describe("useNearViewport", () => {
  const originalObserver = global.IntersectionObserver;
  let callback: ConstructorParameters<typeof IntersectionObserver>[0];
  let options: ConstructorParameters<typeof IntersectionObserver>[1];
  const observe = jest.fn();
  const disconnect = jest.fn();

  beforeEach(() => {
    observe.mockClear();
    disconnect.mockClear();
    global.IntersectionObserver = jest.fn().mockImplementation((cb, opts) => {
      callback = cb;
      options = opts;
      return { observe, disconnect, unobserve: jest.fn() };
    }) as unknown as typeof IntersectionObserver;
  });

  afterAll(() => {
    global.IntersectionObserver = originalObserver;
  });

  const fire = (isIntersecting: boolean) =>
    act(() => {
      callback(
        [{ isIntersecting } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

  it("starts far and observes the element with the given margin", () => {
    render(<Probe margin="120px" />);

    expect(screen.getByTestId("probe")).toHaveTextContent("far");
    expect(observe).toHaveBeenCalledWith(screen.getByTestId("probe"));
    expect(options).toEqual({ rootMargin: "120px" });
  });

  it("stays far while the element is outside the margin", () => {
    render(<Probe />);

    fire(false);

    expect(screen.getByTestId("probe")).toHaveTextContent("far");
    expect(disconnect).not.toHaveBeenCalled();
  });

  it("becomes near once the element intersects, and stops observing", () => {
    render(<Probe />);

    fire(true);

    expect(screen.getByTestId("probe")).toHaveTextContent("near");
    expect(disconnect).toHaveBeenCalled();
  });

  it("reports near immediately when IntersectionObserver is unavailable", () => {
    // @ts-expect-error simulating an old browser
    delete global.IntersectionObserver;

    render(<Probe />);

    expect(screen.getByTestId("probe")).toHaveTextContent("near");
  });
});
