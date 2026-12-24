import {
  classifyEnvironment,
  detectClientEnvironment,
  sanitizeClientEnvironment,
} from "../clientEnvironment";

/* Real user agent strings, one per case that has to come out right. */
const UA = {
  chromeMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  safariMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
  firefoxWindows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0",
  edgeWindows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0",
  operaWindows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 OPR/111.0.0.0",
  chromeLinux:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  chromeOs:
    "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  safariIphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  chromeIphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.153 Mobile/15E148 Safari/604.1",
  firefoxIphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/127.0 Mobile/15E148 Safari/605.1.15",
  safariIpad:
    "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  chromeAndroidPhone:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  chromeAndroidTablet:
    "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  samsungInternet:
    "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36",
  edgeAndroid:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 EdgA/126.0.0.0",
  inAppWebView:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
};

describe("classifyEnvironment", () => {
  it.each([
    ["Chrome on a Mac", UA.chromeMac, ["desktop", "Chrome", "macOS"]],
    ["Safari on a Mac", UA.safariMac, ["desktop", "Safari", "macOS"]],
    [
      "Firefox on Windows",
      UA.firefoxWindows,
      ["desktop", "Firefox", "Windows"],
    ],
    ["Edge on Windows", UA.edgeWindows, ["desktop", "Edge", "Windows"]],
    ["Opera on Windows", UA.operaWindows, ["desktop", "other", "Windows"]],
    ["Chrome on Linux", UA.chromeLinux, ["desktop", "Chrome", "Linux"]],
    ["Chrome on ChromeOS", UA.chromeOs, ["desktop", "Chrome", "other"]],
    ["Safari on an iPhone", UA.safariIphone, ["mobile", "Safari", "iOS"]],
    ["Chrome on an iPhone", UA.chromeIphone, ["mobile", "Chrome", "iOS"]],
    ["Firefox on an iPhone", UA.firefoxIphone, ["mobile", "Firefox", "iOS"]],
    ["Safari on an iPad", UA.safariIpad, ["tablet", "Safari", "iOS"]],
    [
      "Chrome on an Android phone",
      UA.chromeAndroidPhone,
      ["mobile", "Chrome", "Android"],
    ],
    [
      "Chrome on an Android tablet",
      UA.chromeAndroidTablet,
      ["tablet", "Chrome", "Android"],
    ],
    ["Samsung Internet", UA.samsungInternet, ["mobile", "other", "Android"]],
    ["Edge on Android", UA.edgeAndroid, ["mobile", "Edge", "Android"]],
    ["an in-app web view", UA.inAppWebView, ["mobile", "other", "iOS"]],
  ])("reads %s", (_name, userAgent, [deviceType, browser, os]) => {
    expect(classifyEnvironment({ userAgent })).toEqual({
      deviceType,
      browser,
      os,
    });
  });

  it("recognises an iPad in desktop mode by its touch points, and a Mac by their absence", () => {
    expect(
      classifyEnvironment({ userAgent: UA.safariMac, maxTouchPoints: 5 }),
    ).toEqual({ deviceType: "tablet", browser: "Safari", os: "iOS" });
    expect(
      classifyEnvironment({ userAgent: UA.safariMac, maxTouchPoints: 0 }),
    ).toEqual({ deviceType: "desktop", browser: "Safari", os: "macOS" });
  });

  it("trusts the browser's own mobile and platform hints", () => {
    expect(
      classifyEnvironment({
        userAgent: UA.chromeLinux,
        uaMobile: true,
        uaPlatform: '"Android"',
      }),
    ).toEqual({ deviceType: "mobile", browser: "Chrome", os: "Android" });
    expect(
      classifyEnvironment({
        userAgent: UA.chromeMac,
        uaMobile: false,
        uaPlatform: '"macOS"',
      }),
    ).toEqual({ deviceType: "desktop", browser: "Chrome", os: "macOS" });
  });

  it("returns null rather than a guess when there is no user agent to read", () => {
    expect(classifyEnvironment({})).toBeNull();
    expect(classifyEnvironment({ userAgent: "" })).toBeNull();
    expect(classifyEnvironment({ userAgent: null })).toBeNull();
  });

  it("refuses an absurdly long user agent", () => {
    expect(classifyEnvironment({ userAgent: "a".repeat(5000) })).toBeNull();
  });

  it("files an unknown client as 'other' instead of failing", () => {
    expect(classifyEnvironment({ userAgent: "curl/8.4.0" })).toEqual({
      deviceType: "desktop",
      browser: "other",
      os: "other",
    });
  });
});

describe("detectClientEnvironment", () => {
  const original = Object.getOwnPropertyDescriptor(
    window.navigator,
    "userAgent",
  );

  afterEach(() => {
    if (original)
      Object.defineProperty(window.navigator, "userAgent", original);
  });

  it("reads the visitor's own browser", () => {
    Object.defineProperty(window.navigator, "userAgent", {
      value: UA.safariIphone,
      configurable: true,
    });
    expect(detectClientEnvironment()).toEqual({
      deviceType: "mobile",
      browser: "Safari",
      os: "iOS",
    });
  });
});

describe("sanitizeClientEnvironment", () => {
  it("keeps the labels that are on the allowlist", () => {
    expect(
      sanitizeClientEnvironment({
        deviceType: "tablet",
        browser: "Edge",
        os: "Linux",
      }),
    ).toEqual({ deviceType: "tablet", browser: "Edge", os: "Linux" });
  });

  it("nulls each field that is not, without touching the others", () => {
    expect(
      sanitizeClientEnvironment({
        deviceType: "smart-fridge",
        browser: "Safari",
        os: "<script>alert(1)</script>",
      }),
    ).toEqual({ deviceType: null, browser: "Safari", os: null });
  });

  it("is case-sensitive, because the database check is", () => {
    expect(
      sanitizeClientEnvironment({ deviceType: "Mobile", browser: "chrome" }),
    ).toEqual({ deviceType: null, browser: null, os: null });
  });

  it.each([null, undefined, "desktop", 42, [], [{ deviceType: "mobile" }]])(
    "gives nothing for a body that is not an object (%p)",
    (raw) => {
      expect(sanitizeClientEnvironment(raw)).toEqual({
        deviceType: null,
        browser: null,
        os: null,
      });
    },
  );

  it("ignores unknown keys instead of copying them", () => {
    const result = sanitizeClientEnvironment({
      deviceType: "mobile",
      userAgent: "secret",
    });
    expect(result).toEqual({ deviceType: "mobile", browser: null, os: null });
    expect(result).not.toHaveProperty("userAgent");
  });
});
