/**
 * Zero-PII Client Pulse & Micro-Delta Reporter
 */
import { sanitizeHubSlug, sanitizePrePostDelta } from "./securityGuards.js";

export function readCurrentHubSlug(searchStr = globalThis.window?.location?.search || "") {
  try {
    const params = new URLSearchParams(searchStr);
    return sanitizeHubSlug(params.get("hub") || "public", "public");
  } catch {
    return "public";
  }
}

export async function sendAnonymousPulse({
  eventType,
  resourceId = "general",
  hubSlug = readCurrentHubSlug(),
  endpoint = "/api/pulse"
} = {}) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { sent: false, reason: "offline" };
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType, resourceId, hubSlug: sanitizeHubSlug(hubSlug) })
    });
    return { sent: res.ok, status: res.status };
  } catch {
    return { sent: false, reason: "network_unavailable" };
  }
}

export async function sendSsiMicroDelta({ moduleId, before, after, endpoint = "/api/delta" } = {}) {
  const clean = sanitizePrePostDelta({ moduleId, before, after });
  if (!clean) return { sent: false, reason: "invalid_payload" };
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { sent: false, reason: "offline" };
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clean)
    });
    return { sent: res.ok, status: res.status, delta: clean.delta };
  } catch {
    return { sent: false, reason: "network_unavailable" };
  }
}
