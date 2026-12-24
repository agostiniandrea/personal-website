import {
  Browser,
  DEVICE_TYPES,
  DeviceType,
  isDeviceType,
  OperatingSystem,
} from "@lib/utils/clientEnvironment";

/* Shared by the admin feedback API and the admin page: the values the
   database allows, so the two can never disagree about them. They mirror the
   check constraints in supabase/schema.sql. */

export { DEVICE_TYPES, isDeviceType };
export type { DeviceType };

export const FEEDBACK_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "implemented",
] as const;
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

export const FEEDBACK_SOURCES = [
  "community",
  "usability_study",
  "self_review",
  "research_assisted",
  "analytics",
] as const;
export type FeedbackSource = (typeof FEEDBACK_SOURCES)[number];

export const FEEDBACK_CATEGORIES = [
  "UX",
  "Accessibility",
  "Performance",
  "Design",
  "Content",
  "Bug",
  "General thoughts",
] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

/* A piece of feedback that is rewarded earns a pair of trees: one dedicated to
   the person who wrote it and one matched by the site owner. The pair is
   recorded in `trees_planted`, which the public Forest figures read. Only
   feedback that was taken on (accepted, or already implemented) can earn it,
   and once awarded it is not changed from the admin. */
export const TREES_PER_AWARD = 2;
export const TREE_ELIGIBLE_STATUSES: readonly FeedbackStatus[] = [
  "accepted",
  "implemented",
];
export const canEarnTrees = (status: FeedbackStatus): boolean =>
  TREE_ELIGIBLE_STATUSES.includes(status);

export const ADMIN_PAGE_SIZE = 20;

/* Columns the admin list reads. Deliberately not `*`: the visitor's IP and the
   Prolific identifiers stay in the database and never reach the browser. */
export const ADMIN_FEEDBACK_COLUMNS =
  "id,category,message,name,email,linkedin,github,website,public_acknowledgment,status,source,trees_planted,attribution_source,attribution_campaign,device_type,browser,os,created_at";

export interface AdminFeedbackRow {
  id: string;
  category: FeedbackCategory;
  message: string;
  name: string | null;
  email: string | null;
  linkedin: string | null;
  github: string | null;
  website: string | null;
  public_acknowledgment: boolean;
  status: FeedbackStatus;
  source: FeedbackSource;
  trees_planted: number;
  attribution_source: string | null;
  attribution_campaign: string | null;
  /* What the visitor was using. Null for feedback sent before these were
     recorded, and when nothing could be classified. */
  device_type: DeviceType | null;
  browser: Browser | null;
  os: OperatingSystem | null;
  created_at: string;
}

export interface AdminFeedbackList {
  items: AdminFeedbackRow[];
  total: number;
  page: number;
  pageSize: number;
  /* Whole-table totals per status, independent of the active filters, so the
     tabs always show how much is waiting. */
  counts: Record<FeedbackStatus, number>;
  /* Whole-table totals per device type, independent of the active filters,
     like `counts`. Feedback with no device recorded is in none of them. */
  devices: Record<DeviceType, number>;
}

export const isFeedbackStatus = (value: unknown): value is FeedbackStatus =>
  typeof value === "string" &&
  (FEEDBACK_STATUSES as readonly string[]).includes(value);

export const isFeedbackSource = (value: unknown): value is FeedbackSource =>
  typeof value === "string" &&
  (FEEDBACK_SOURCES as readonly string[]).includes(value);

export const isFeedbackCategory = (value: unknown): value is FeedbackCategory =>
  typeof value === "string" &&
  (FEEDBACK_CATEGORIES as readonly string[]).includes(value);

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* What the admin home shows: who is signed in, and one entry per section. */
export interface AdminSummary {
  email: string;
  feedback: { counts: Record<FeedbackStatus, number> };
  /* Null when the cached Tree-Nation row cannot be read: the rest of the
     summary still loads. */
  forest: AdminForestSummary | null;
}

export interface AdminForestSummary {
  /* The last total synced from Tree-Nation (cached in forest_sync, never a
     live call from the admin). */
  treeCount: number;
  monthCount: number | null;
  syncedAt: string | null;
  /* Trees dedicated to feedback, and how many pieces of feedback earned them. */
  dedicatedTrees: number;
  contributions: number;
}

/* The admin sections, in navigation order. Adding a section is one entry here
   plus its page under pages/admin/. */
export const ADMIN_SECTIONS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/feedback", label: "Feedback" },
] as const;
