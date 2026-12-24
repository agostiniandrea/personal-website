/* ---------------------------------------------------------------------------
 * Client environment: device type, browser and operating system
 *
 * Saved with each piece of feedback so a comment about layout, speed or a bug
 * can be read against what the visitor was using. Three coarse labels and
 * nothing else: the raw user agent, the screen size and the browser version are
 * never stored, because they identify a browser far more precisely than the
 * question needs.
 *
 * The same pure function runs in two places. In the browser, at the moment of
 * submission, it sees things the request headers cannot: an iPad in "desktop
 * mode" sends a Macintosh user agent and is only recognisable by its touch
 * points. On the server it is the fallback, fed from the request headers, for
 * a field the browser did not send or sent wrong (see pages/api/feedback.ts).
 *
 * Every value that reaches the server is untrusted public input. The server
 * accepts only the labels listed here, field by field; anything else becomes
 * null, never a stored guess.
 * ------------------------------------------------------------------------- */

export const DEVICE_TYPES = ["desktop", "mobile", "tablet"] as const;
export type DeviceType = (typeof DEVICE_TYPES)[number];

export const BROWSERS = [
  "Chrome",
  "Safari",
  "Firefox",
  "Edge",
  "other",
] as const;
export type Browser = (typeof BROWSERS)[number];

export const OPERATING_SYSTEMS = [
  "macOS",
  "Windows",
  "iOS",
  "Android",
  "Linux",
  "other",
] as const;
export type OperatingSystem = (typeof OPERATING_SYSTEMS)[number];

/** What is stored with a feedback row. Each label is null when unknown. */
export interface ClientEnvironment {
  deviceType: DeviceType | null;
  browser: Browser | null;
  os: OperatingSystem | null;
}

export interface EnvironmentSignals {
  userAgent?: string | null;
  /** `navigator.maxTouchPoints`: what tells an iPad from a Mac. */
  maxTouchPoints?: number | null;
  /** `navigator.userAgentData.mobile` or the `Sec-CH-UA-Mobile` header. */
  uaMobile?: boolean | null;
  /** `navigator.userAgentData.platform` or the `Sec-CH-UA-Platform` header. */
  uaPlatform?: string | null;
}

/* A cheap ceiling before any regex runs: a megabyte-long user agent costs
   nothing to refuse. Real ones are a few hundred characters. */
const RAW_CEILING = 1000;

const isOneOf = <T extends string>(
  list: readonly T[],
  value: unknown,
): value is T => typeof value === "string" && list.includes(value as T);

export const isDeviceType = (value: unknown): value is DeviceType =>
  isOneOf(DEVICE_TYPES, value);
export const isBrowser = (value: unknown): value is Browser =>
  isOneOf(BROWSERS, value);
export const isOperatingSystem = (value: unknown): value is OperatingSystem =>
  isOneOf(OPERATING_SYSTEMS, value);

/* The platform hint is the most reliable word for the OS when the browser
   gives one (it also sees through "request desktop site" on a phone), so it
   wins over the user agent for the systems it names. */
function osFromPlatformHint(platform: string): OperatingSystem | null {
  const hint = platform.replace(/"/g, "").trim().toLowerCase();
  if (hint === "macos") return "macOS";
  if (hint === "windows") return "Windows";
  if (hint === "android") return "Android";
  if (hint === "ios") return "iOS";
  if (hint === "linux") return "Linux";
  return null;
}

function detectOs(
  ua: string,
  isIpadOs: boolean,
  platform: string | null | undefined,
): OperatingSystem {
  const hinted = platform ? osFromPlatformHint(platform) : null;
  if (hinted) return hinted;
  /* Order matters: an Android user agent also says "Linux", and an iPhone's
     says "like Mac OS X". */
  if (/iPhone|iPad|iPod/.test(ua) || isIpadOs) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/Windows/.test(ua)) return "Windows";
  if (/Macintosh|Mac OS X/.test(ua)) return "macOS";
  if (/CrOS/.test(ua)) return "other";
  if (/Linux|X11/.test(ua)) return "Linux";
  return "other";
}

function detectBrowser(ua: string): Browser {
  /* Edge first: its user agent also says Chrome and Safari. */
  if (/Edg(e|A|iOS)?\//.test(ua)) return "Edge";
  /* Browsers that are none of the four, and would otherwise read as Chrome or
     Safari. Brave, Arc and Vivaldi hide their name, so they stay Chrome. */
  if (
    /OPR\/|Opera|OPiOS|SamsungBrowser|UCBrowser|DuckDuckGo|YaBrowser/.test(ua)
  ) {
    return "other";
  }
  if (/Firefox\/|FxiOS\//.test(ua)) return "Firefox";
  /* Chrome on iOS says CriOS. */
  if (/Chrome\/|Chromium\/|CriOS\//.test(ua)) return "Chrome";
  /* Safari proper carries both tokens; an in-app web view has neither. */
  if (/Safari\//.test(ua) && /Version\//.test(ua)) return "Safari";
  return "other";
}

/**
 * Classifies a visitor from the signals a browser gives. Returns null when
 * there is no user agent to read at all, rather than guessing "desktop".
 */
export function classifyEnvironment(
  signals: EnvironmentSignals,
): ClientEnvironment | null {
  const ua = signals.userAgent;
  if (typeof ua !== "string" || ua.length === 0 || ua.length > RAW_CEILING) {
    return null;
  }

  /* An iPad in desktop mode (the default since iPadOS 13) sends a Macintosh
     user agent. A real Mac has no touch screen, so touch points give it away. */
  const isIpadOs = /Macintosh/.test(ua) && (signals.maxTouchPoints ?? 0) > 1;
  const os = detectOs(ua, isIpadOs, signals.uaPlatform);

  let deviceType: DeviceType = "desktop";
  if (/iPad/.test(ua) || isIpadOs) {
    deviceType = "tablet";
  } else if (/iPhone|iPod/.test(ua) || signals.uaMobile === true) {
    deviceType = "mobile";
  } else if (os === "Android") {
    /* Android phones say "Mobile"; Android tablets do not. */
    deviceType = /Mobile/.test(ua) ? "mobile" : "tablet";
  }

  return { deviceType, browser: detectBrowser(ua), os };
}

interface NavigatorWithHints extends Navigator {
  userAgentData?: { mobile?: boolean; platform?: string };
}

/** Reads the visitor's own browser. Null outside a browser. */
export function detectClientEnvironment(): ClientEnvironment | null {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as NavigatorWithHints;
  return classifyEnvironment({
    userAgent: nav.userAgent,
    maxTouchPoints: nav.maxTouchPoints,
    uaMobile: nav.userAgentData?.mobile ?? null,
    uaPlatform: nav.userAgentData?.platform ?? null,
  });
}

/**
 * Keeps each of the three labels that is on the allowlist and nulls the rest.
 * Takes `unknown` because it reads the request body, which the visitor writes.
 * Unknown keys are ignored, never copied.
 */
export function sanitizeClientEnvironment(raw: unknown): ClientEnvironment {
  const input =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  return {
    deviceType: isDeviceType(input.deviceType) ? input.deviceType : null,
    browser: isBrowser(input.browser) ? input.browser : null,
    os: isOperatingSystem(input.os) ? input.os : null,
  };
}
