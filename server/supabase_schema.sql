-- MindBridge Zero-PII Aggregate Telemetry Schema (Supabase / PostgreSQL)
-- Strict DPDP Privacy-by-Design: NO user IDs, NO IP addresses, NO message text, NO timestamps finer than 4-hour IST buckets.

CREATE TABLE IF NOT EXISTS public.campus_pulse_aggregates (
  hub_slug TEXT NOT NULL CHECK (hub_slug ~ '^[a-z0-9_-]{2,32}$'),
  event_type TEXT NOT NULL CHECK (event_type IN (
    'ssi_completed', 'helpline_connected', 'helpline_no_answer', 'somatic_used', 'simulator_completed'
  )),
  resource_id TEXT NOT NULL CHECK (resource_id ~ '^[a-z0-9_-]{2,32}$'),
  bucket_date DATE NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date,
  bucket_4h SMALLINT NOT NULL CHECK (bucket_4h IN (0, 4, 8, 12, 16, 20)),
  event_count INTEGER NOT NULL DEFAULT 0 CHECK (event_count >= 0),
  PRIMARY KEY (hub_slug, event_type, resource_id, bucket_date, bucket_4h)
);

CREATE TABLE IF NOT EXISTS public.ssi_micro_deltas (
  id BIGSERIAL PRIMARY KEY,
  module_id TEXT NOT NULL CHECK (module_id IN (
    'exam-setback-reset', 'sleep-spiral-reset', 'somatic-reset', 'grounding-54321'
  )),
  before_score SMALLINT NOT NULL CHECK (before_score BETWEEN 1 AND 5),
  after_score SMALLINT NOT NULL CHECK (after_score BETWEEN 1 AND 5),
  bucket_date DATE NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date
);

-- Atomic upsert RPC called exclusively by service_role backend
CREATE OR REPLACE FUNCTION public.increment_campus_pulse(
  p_hub_slug TEXT,
  p_event_type TEXT,
  p_resource_id TEXT,
  p_bucket_4h SMALLINT
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.campus_pulse_aggregates (hub_slug, event_type, resource_id, bucket_4h, event_count)
  VALUES (p_hub_slug, p_event_type, p_resource_id, p_bucket_4h, 1)
  ON CONFLICT (hub_slug, event_type, resource_id, bucket_date, bucket_4h)
  DO UPDATE SET event_count = public.campus_pulse_aggregates.event_count + 1;
END;
$$;

-- Hard k-anonymity view (k >= 25 suppression enforced at SQL layer)
CREATE OR REPLACE VIEW public.campus_stress_radar_k25 AS
SELECT
  hub_slug,
  event_type,
  bucket_date,
  bucket_4h,
  SUM(event_count) AS total_events
FROM public.campus_pulse_aggregates
GROUP BY hub_slug, event_type, bucket_date, bucket_4h
HAVING SUM(event_count) >= 25;

-- Row-Level Security: deny all direct anon/authenticated access
ALTER TABLE public.campus_pulse_aggregates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ssi_micro_deltas ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.campus_pulse_aggregates FROM anon, authenticated;
REVOKE ALL ON public.ssi_micro_deltas FROM anon, authenticated;
REVOKE ALL ON public.campus_stress_radar_k25 FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.increment_campus_pulse(TEXT, TEXT, TEXT, SMALLINT) FROM anon, authenticated;
