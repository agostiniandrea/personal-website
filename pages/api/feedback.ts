import type { NextApiRequest, NextApiResponse } from "next";

import { createClient } from "@supabase/supabase-js";

import {
  FEEDBACK_CONTENT_REJECTED_CODE,
  FEEDBACK_EMAIL_MAX_LENGTH,
  FEEDBACK_MESSAGE_MAX_LENGTH,
  FEEDBACK_MESSAGE_MIN_LENGTH,
  FEEDBACK_NAME_MAX_LENGTH,
  FEEDBACK_URL_MAX_LENGTH,
} from "@constants";
import { sanitizeAttribution } from "@lib/utils/attribution";
import {
  classifyEnvironment,
  ClientEnvironment,
  sanitizeClientEnvironment,
} from "@lib/utils/clientEnvironment";
import { moderateFeedback } from "@lib/utils/feedbackModeration";
import { isValidProlificId, ProlificSession } from "@lib/utils/prolific";

const ALLOWED_CATEGORIES = [
  "UX",
  "Accessibility",
  "Performance",
  "Design",
  "Content",
  "Bug",
  "General thoughts",
] as const;

const COOLDOWN_HOURS = 24;

/* Study submissions are de-duplicated by Prolific submission rather than by
   IP, which on its own would let forged parameters insert without limit. This
   cap restores a ceiling while staying far above any real cohort sharing one
   NAT, so it can never be what blocks a participant. */
const STUDY_SUBMISSIONS_PER_IP = 10;

/* `code` is only set when the form needs to tell failures apart. Today that is
   one: a submission the content rules refuse. It names no rule and no term. */
type Response = { success: true } | { error: string; code?: string };

/* Cloudflare's runtime identifies itself through navigator.userAgent, which a
   visitor cannot set. It is the only safe way to know a header was written by
   Cloudflare rather than by the client. */
function isCloudflareWorker(): boolean {
  return (
    typeof navigator !== "undefined" &&
    navigator.userAgent === "Cloudflare-Workers"
  );
}

/* The IP drives the one-per-24h cooldown, so it must come from a header the
   platform writes and the client cannot. On Vercel that is x-forwarded-for,
   which Vercel overwrites. Cloudflare appends to a client-supplied
   x-forwarded-for, so there its first entry is forgeable, and the trusted
   header is cf-connecting-ip instead. The reverse also holds: off Cloudflare,
   cf-connecting-ip is just another client header and is never read. */
function getIp(req: NextApiRequest): string {
  if (isCloudflareWorker()) {
    const connecting = req.headers["cf-connecting-ip"];
    return typeof connecting === "string" && connecting.trim()
      ? connecting.trim()
      : "unknown";
  }

  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  return req.socket?.remoteAddress ?? "unknown";
}

/* A recruited study participant sends the ids the study link carried. Read
   defensively: this is a public endpoint, so anything shaped wrong is dropped
   rather than trusted, and a submission without a valid pid stays an ordinary
   community one. */
function readProlificSession(body: unknown): ProlificSession | null {
  const raw = (body as { prolific?: Partial<ProlificSession> } | null)?.prolific;
  if (!raw || !isValidProlificId(raw.prolificPid)) return null;
  return {
    prolificPid: raw.prolificPid,
    ...(isValidProlificId(raw.studyId) && { studyId: raw.studyId }),
    ...(isValidProlificId(raw.sessionId) && { sessionId: raw.sessionId }),
  };
}

/* Device type, browser and operating system, as three coarse labels. The
   browser classifies itself at submission (it can tell an iPad from a Mac,
   which the request headers cannot) and each label it sends is kept only if it
   is on the allowlist. Whatever is missing or invalid is read from the request
   headers instead, with the same classifier, and stays null if even that has
   nothing to go on. The raw user agent is never stored. */
function readEnvironment(
  req: NextApiRequest,
  body: unknown,
): ClientEnvironment {
  const sent = sanitizeClientEnvironment(
    (body as { environment?: unknown } | null)?.environment,
  );
  if (sent.deviceType && sent.browser && sent.os) return sent;

  const header = (name: string): string | null => {
    const value = req.headers[name];
    return typeof value === "string" ? value : null;
  };
  const mobileHint = header("sec-ch-ua-mobile");
  const fromHeaders = classifyEnvironment({
    userAgent: header("user-agent"),
    uaMobile: mobileHint === "?1" ? true : mobileHint === "?0" ? false : null,
    uaPlatform: header("sec-ch-ua-platform"),
  });

  return {
    deviceType: sent.deviceType ?? fromHeaders?.deviceType ?? null,
    browser: sent.browser ?? fromHeaders?.browser ?? null,
    os: sent.os ?? fromHeaders?.os ?? null,
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Response>,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const {
    category,
    message,
    name,
    email,
    linkedin,
    github,
    website,
    publicAcknowledgment,
    _hp,
  } = req.body ?? {};

  // Honeypot — bots fill hidden fields, humans don't
  if (_hp) {
    return res.status(200).json({ success: true });
  }

  if (!category || !ALLOWED_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Invalid or missing category" });
  }

  if (
    !message ||
    typeof message !== "string" ||
    message.trim().length < FEEDBACK_MESSAGE_MIN_LENGTH
  ) {
    return res.status(400).json({ error: "Message is too short" });
  }

  if (message.trim().length > FEEDBACK_MESSAGE_MAX_LENGTH) {
    return res.status(400).json({ error: "Message is too long" });
  }

  if (
    name !== undefined &&
    name !== null &&
    name !== "" &&
    (typeof name !== "string" || name.length > FEEDBACK_NAME_MAX_LENGTH)
  ) {
    return res.status(400).json({ error: "Invalid name" });
  }

  if (email !== undefined && email !== null && email !== "") {
    if (
      typeof email !== "string" ||
      email.length > FEEDBACK_EMAIL_MAX_LENGTH ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({ error: "Invalid email" });
    }
  }

  if (linkedin !== undefined && linkedin !== null && linkedin !== "") {
    if (
      typeof linkedin !== "string" ||
      linkedin.length > FEEDBACK_URL_MAX_LENGTH ||
      !/^https?:\/\/(www\.)?linkedin\.com\//.test(linkedin)
    ) {
      return res.status(400).json({ error: "Invalid LinkedIn URL" });
    }
  }

  if (github !== undefined && github !== null && github !== "") {
    if (
      typeof github !== "string" ||
      github.length > FEEDBACK_URL_MAX_LENGTH ||
      !/^https?:\/\/(www\.)?github\.com\//.test(github)
    ) {
      return res.status(400).json({ error: "Invalid GitHub URL" });
    }
  }

  if (website !== undefined && website !== null && website !== "") {
    try {
      if (
        typeof website !== "string" ||
        website.length > FEEDBACK_URL_MAX_LENGTH
      ) {
        throw new Error();
      }
      const url = new URL(website);
      if (url.protocol !== "http:" && url.protocol !== "https:")
        throw new Error();
    } catch {
      return res.status(400).json({ error: "Invalid website URL" });
    }
  }

  /* Content rules run after every shape check above and before anything that
     costs a database call: an abusive request creates no client, spends no
     cooldown, writes no row and triggers no revalidation. Study participants
     go through the same rules, so this precedes the Prolific branch.

     The policy is strict: profanity, vulgar language, insults, slurs, threats
     and link spam are refused, aimed at anybody or not, and nothing is ever
     accepted with a warning. The answer is deliberately the same for every
     rule and says nothing about which one matched. The response carries none
     of the text, and the log carries only a coarse category code: never the
     message, the name or the matched term. */
  const verdict = moderateFeedback({ message, name });
  if (verdict.action === "block") {
    console.warn(`Feedback refused by content rules: ${verdict.reason}`);
    return res.status(400).json({
      error: "This message can't be accepted.",
      code: FEEDBACK_CONTENT_REJECTED_CODE,
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error("Supabase env vars not configured");
    return res.status(500).json({ error: "Server misconfiguration" });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const ip = getIp(req);
  const prolific = readProlificSession(req.body);
  const environment = readEnvironment(req, req.body);
  /* Campaign metadata, nothing more: it is re-validated here because the body
     is public input, it never feeds `source` or any counter, and a study
     participant never carries one — a paid, recruited submission must not
     show up in a campaign report whatever their URL contained. */
  const attribution = prolific
    ? null
    : sanitizeAttribution(
        (req.body as { attribution?: unknown } | null)?.attribution,
      );
  const since = new Date(
    Date.now() - COOLDOWN_HOURS * 60 * 60 * 1000,
  ).toISOString();

  if (prolific) {
    /* Study participants are de-duplicated by their Prolific submission, not
       by IP: they are strangers to one another and can easily share an exit
       address (carrier NAT, VPN, campus gateway), and the cooldown below would
       reject the second one with no way through — a dead end mid-study. */
    let dedupe = supabase
      .from("feedback")
      .select("id", { count: "exact", head: true });

    if (prolific.sessionId) {
      dedupe = dedupe.eq("prolific_session_id", prolific.sessionId);
    } else {
      /* No submission id in the link: one per participant per study, so a
         later study can still recruit the same people. */
      dedupe = dedupe.eq("prolific_pid", prolific.prolificPid);
      if (prolific.studyId) {
        dedupe = dedupe.eq("prolific_study_id", prolific.studyId);
      }
    }

    const [{ count }, { count: fromThisIp }] = await Promise.all([
      dedupe,
      supabase
        .from("feedback")
        .select("id", { count: "exact", head: true })
        .eq("ip", ip)
        .gte("created_at", since),
    ]);

    if (count && count > 0) {
      return res.status(429).json({
        error: "This submission has already been recorded. Thank you!",
      });
    }

    if (fromThisIp && fromThisIp >= STUDY_SUBMISSIONS_PER_IP) {
      return res.status(429).json({
        error: "Too many submissions from this connection. Please email me.",
      });
    }
  } else {
    // IP cooldown — 1 submission per IP per 24h
    const { count } = await supabase
      .from("feedback")
      .select("id", { count: "exact", head: true })
      .eq("ip", ip)
      .gte("created_at", since);

    if (count && count > 0) {
      return res.status(429).json({
        error: "You've already submitted feedback recently. Thank you!",
      });
    }
  }

  const { error } = await supabase.from("feedback").insert({
    category,
    message: message.trim(),
    name: name?.trim() || null,
    email: email?.trim() || null,
    linkedin: linkedin?.trim() || null,
    github: github?.trim() || null,
    website: website?.trim() || null,
    public_acknowledgment: publicAcknowledgment === true,
    /* An unsolicited submission through the public form is, by definition,
       real community feedback. A recruited participant's is not — it was paid
       for and asked for — so it gets its own source, stays out of the public
       Forest counters (see lib/utils/forestStats.ts) and grows no trees.
       Internal insights are seeded separately and never pass through here. */
    source: prolific ? "usability_study" : "community",
    prolific_pid: prolific?.prolificPid ?? null,
    prolific_study_id: prolific?.studyId ?? null,
    prolific_session_id: prolific?.sessionId ?? null,
    attribution_source: attribution?.source ?? null,
    attribution_medium: attribution?.medium ?? null,
    attribution_campaign: attribution?.campaign ?? null,
    attribution_content: attribution?.content ?? null,
    attribution_term: attribution?.term ?? null,
    /* Metadata for reading the feedback, for every submission including a
       study participant's: it never decides `source` or any counter. */
    device_type: environment.deviceType,
    browser: environment.browser,
    os: environment.os,
    ip,
  });

  if (error) {
    console.error("Supabase insert error:", error.message);
    return res.status(500).json({ error: "Failed to save feedback" });
  }

  /* Study submissions move none of the published figures, so there is nothing
     to rebuild for them — and a whole cohort submitting would otherwise
     re-run every page's data fetching for no visible change. */
  if (!prolific) {
    const revalidationResults = await Promise.allSettled([
      res.revalidate("/"),
      res.revalidate("/it"),
    ]);
    revalidationResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Forest statistics revalidation failed:", result.reason);
      }
    });
  }

  return res.status(200).json({ success: true });
}
