-- Feedback client environment: device type, browser, operating system
-- ---------------------------------------------------------------------------
-- Records what a visitor was using when they sent feedback, so a comment about
-- layout, speed or a bug can be read against the device behind it.
--
-- Three nullable text columns, three coarse labels each, nothing else (the raw
-- user agent and the screen size are deliberately never stored):
--   device_type : desktop | mobile | tablet
--   browser     : Chrome | Safari | Firefox | Edge | other
--   os          : macOS | Windows | iOS | Android | Linux | other
--
-- Metadata only, like the attribution columns: they never touch `source`, the
-- counters or the tree awards. They are null for every row that already exists
-- (those can be filled in by hand, for instance for Prolific participants) and
-- for any submission whose browser gave nothing to classify. The API writes
-- only the labels above; the constraint is the database-side backstop. A null
-- passes a CHECK, so unknown stays valid.
--
-- Example: how many pieces of feedback came from a phone.
--   select count(*) from public.feedback where device_type = 'mobile';
-- Example: filling a historical row by hand.
--   update public.feedback
--   set device_type = 'desktop', browser = 'Chrome', os = 'Windows'
--   where prolific_pid = '<the participant id>';
--
-- The service role already has table-level INSERT and SELECT on public.feedback,
-- so the new columns are covered without a new grant. (A manual UPDATE from the
-- SQL editor runs as the database owner and needs none either.)
--
-- Idempotent: re-running adds no column twice and leaves the constraint in its
-- intended final state. Run it ONCE in the Supabase SQL editor (DDL cannot be
-- issued through the REST service key) BEFORE deploying the code that writes
-- these columns: an insert naming a missing column fails, and so would the
-- admin list that selects them.
-- ---------------------------------------------------------------------------

begin;

-- 1. Columns ----------------------------------------------------------------
alter table public.feedback
  add column if not exists device_type text;

alter table public.feedback
  add column if not exists browser text;

alter table public.feedback
  add column if not exists os text;

-- 2. Allowed labels ---------------------------------------------------------
--    Guarded on existence so re-runs don't error (same style as 20261008).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'feedback_client_environment_check'
      and conrelid = 'public.feedback'::regclass
  ) then
    alter table public.feedback
      add constraint feedback_client_environment_check
      check (
        device_type in ('desktop', 'mobile', 'tablet') and
        browser     in ('Chrome', 'Safari', 'Firefox', 'Edge', 'other') and
        os          in ('macOS', 'Windows', 'iOS', 'Android', 'Linux', 'other')
      );
  end if;
end $$;

commit;
