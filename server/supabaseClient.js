/**
 * Minimal Zero-Dependency Supabase REST Adapter (Service Role Server-Only)
 * Persists ONLY k-anonymous aggregates (pulses and 1–5 SSI deltas). Zero PII.
 */

export function createSupabaseStore(env = process.env) {
  const url = env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const enabled = Boolean(url && serviceKey);

  const headers = enabled
    ? {
        "Content-Type": "application/json",
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Prefer: "return=minimal"
      }
    : null;

  async function recordPulse({ hubSlug, eventType, resourceId, bucket4h }) {
    if (!enabled) return { persisted: false };
    try {
      const res = await fetch(`${url}/rest/v1/rpc/increment_campus_pulse`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          p_hub_slug: hubSlug,
          p_event_type: eventType,
          p_resource_id: resourceId,
          p_bucket_4h: bucket4h
        })
      });
      return { persisted: res.ok };
    } catch {
      return { persisted: false };
    }
  }

  async function recordSsiDelta({ moduleId, before, after }) {
    if (!enabled) return { persisted: false };
    try {
      const res = await fetch(`${url}/rest/v1/ssi_micro_deltas`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          module_id: moduleId,
          before_score: before,
          after_score: after
        })
      });
      return { persisted: res.ok };
    } catch {
      return { persisted: false };
    }
  }

  async function fetchRadarK25() {
    if (!enabled) return null;
    try {
      const res = await fetch(`${url}/rest/v1/campus_stress_radar_k25?select=*`, {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`
        }
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  return { enabled, recordPulse, recordSsiDelta, fetchRadarK25 };
}
