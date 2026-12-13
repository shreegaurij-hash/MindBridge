/**
 * MindBridge Security, URI & Privacy Guards
 * Zero dependencies; safe for both Browser and Node.js runtimes.
 */

export const ALLOWED_DELTA_MODULES = new Set([
  "exam-setback-reset",
  "sleep-spiral-reset",
  "somatic-reset",
  "grounding-54321"
]);

export function isSafeTelUri(phone) {
  if (typeof phone !== "string") return false;
  const cleaned = phone.trim();
  if (!/^\+?[0-9][0-9\s-]{2,19}$/.test(cleaned)) return false;
  const digits = cleaned.replace(/[^0-9]/g, "");
  return digits.length >= 3 && digits.length <= 15;
}

export function buildSafeTelHref(phone) {
  if (!isSafeTelUri(phone)) return null;
  return `tel:${phone.trim().replace(/[^\d+]/g, "")}`;
}

export function isSafeHttpUrl(url) {
  if (typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeHubSlug(raw, fallback = "public") {
  if (typeof raw !== "string") return fallback;
  const slug = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return /^[a-z0-9_-]{2,32}$/.test(slug) ? slug : fallback;
}

export function escapeXml(raw) {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function sanitizeIcsText(input, maxLen = 180) {
  if (typeof input !== "string") return "";
  return input
    // eslint-disable-next-line no-control-regex -- intentionally strips CR/LF and control chars from ICS text
    .replace(/[\r\n\0\x00-\x1F\x7F]+/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .trim()
    .slice(0, maxLen);
}

export function sanitizePrePostDelta(payload) {
  if (!payload || typeof payload !== "object") return null;
  if (!ALLOWED_DELTA_MODULES.has(payload.moduleId)) return null;
  const before = Number(payload.before);
  const after = Number(payload.after);
  if (!Number.isInteger(before) || before < 1 || before > 5) return null;
  if (!Number.isInteger(after) || after < 1 || after > 5) return null;
  return {
    moduleId: payload.moduleId,
    before,
    after,
    delta: after - before
  };
}

export function auditZeroBrowserStorage(
  storageObj = globalThis.localStorage,
  sessionObj = globalThis.sessionStorage
) {
  const violations = [];
  const sensitiveKeyRe = /(journal|reflection|chat|echo|crisis|symptom|phq|gad|isi|note|transcript)/i;
  for (const [label, store] of [
    ["localStorage", storageObj],
    ["sessionStorage", sessionObj]
  ]) {
    if (!store || typeof store.length !== "number") continue;
    for (let i = 0; i < store.length; i += 1) {
      const key = store.key(i);
      if (key && sensitiveKeyRe.test(key)) {
        violations.push(`${label}:${key}`);
      }
    }
  }
  return { clean: violations.length === 0, violations };
}

export function triggerQuickExit(decoyUrl = "https://www.google.com/search?q=weather+today") {
  try {
    globalThis.sessionStorage?.clear();
  } catch {
    // Restricted storage mode: ignore cleanly
  }
  if (typeof globalThis.window !== "undefined" && isSafeHttpUrl(decoyUrl)) {
    globalThis.window.location.replace(decoyUrl);
  }
}
