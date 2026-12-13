/**
 * MindBridge Hardened Zero-PII API Server (Node.js 20+ Native HTTP — Zero Dependencies)
 *
 * Security Hardening:
 * - Strict CORS allowlist (ALLOWED_ORIGIN) — fails closed in production
 * - Strict Security Headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy)
 * - In-memory sliding-window rate limiting + 16 KB body cap
 * - Server-side deterministic Crisis Protocol (shared src/engines/crisisProtocol.js) — hard-blocks AI on L2/L3
 * - k-anonymous Campus Stress Radar (strictly enforces k >= 25 suppression)
 * - Zero IP, User-Agent, or user message text persistence
 */
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateCrisisProtocol } from "../src/engines/crisisProtocol.js";
import { getIstClock } from "../src/engines/helplineEngine.js";
import { sanitizeHubSlug, sanitizePrePostDelta } from "../src/engines/securityGuards.js";
import { generateSafeEchoReply } from "./aiAdapter.js";
import { createSupabaseStore } from "./supabaseClient.js";

const PORT = Number(process.env.PORT || 8787);
const NODE_ENV = process.env.NODE_ENV || "development";
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const K_ANON_THRESHOLD = 25;
const MAX_BODY_BYTES = 16 * 1024;
const ALLOWED_PULSE_EVENTS = new Set([
  "ssi_completed",
  "helpline_connected",
  "helpline_no_answer",
  "somatic_used",
  "simulator_completed"
]);

const store = createSupabaseStore(process.env);
const memoryRadar = new Map();
const memoryDeltas = [];
const rateBuckets = new Map();

function isRateLimited(bucketKey, limit = 60, windowMs = 60_000) {
  const now = Date.now();
  const entry = rateBuckets.get(bucketKey);
  if (!entry || now - entry.start > windowMs) {
    rateBuckets.set(bucketKey, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

function setSecurityHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'"
  );
  if (NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("payload_too_large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("invalid_json"));
      }
    });
    req.on("error", () => reject(new Error("read_error")));
  });
}

export async function handleRequest(req, res) {
  setSecurityHeaders(req, res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqOrigin = req.headers.origin;
  if (NODE_ENV === "production" && reqOrigin && !ALLOWED_ORIGINS.includes(reqOrigin)) {
    return sendJson(res, 403, { error: "origin_not_allowed" });
  }

  const rateKey = `${req.socket?.remoteAddress || "anon"}:${req.url?.split("?")[0] || "/"}`;
  if (isRateLimited(rateKey)) {
    return sendJson(res, 429, { error: "rate_limit_exceeded" });
  }

  const urlPath = (req.url || "/").split("?")[0];

  if (req.method === "GET" && urlPath === "/api/health") {
    return sendJson(res, 200, {
      ok: true,
      service: "mindbridge-api",
      kAnonThreshold: K_ANON_THRESHOLD,
      supabaseEnabled: store.enabled,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY)
    });
  }

  if (req.method === "POST" && urlPath === "/api/echo") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, err.message === "payload_too_large" ? 413 : 400, { error: err.message });
    }

    const message = typeof body?.message === "string" ? body.message.slice(0, 2000) : "";
    if (!message.trim()) {
      return sendJson(res, 400, { error: "empty_message" });
    }

    const crisis = evaluateCrisisProtocol(message);
    if (crisis.hardBlockAI) {
      return sendJson(res, 200, {
        hardBlockedAI: true,
        crisisLevel: crisis.level,
        recommendedHelplines: crisis.recommendedHelplines,
        actions: crisis.actions,
        reply:
          crisis.level === 3
            ? "Immediate human support is available right now: Call 112 (Emergency) or 14416 (Tele-MANAS 24x7)."
            : "You don't have to carry this alone. Call 14416 (Tele-MANAS 24x7) or message Vandrevala WhatsApp (+91 9999 666 555)."
      });
    }

    const aiOut = await generateSafeEchoReply({ message, crisisEval: crisis });
    return sendJson(res, 200, {
      hardBlockedAI: false,
      crisisLevel: crisis.level,
      provider: aiOut.provider,
      reply: aiOut.reply
    });
  }

  if (req.method === "POST" && urlPath === "/api/pulse") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, err.message === "payload_too_large" ? 413 : 400, { error: err.message });
    }

    const eventType = String(body?.eventType || "");
    if (!ALLOWED_PULSE_EVENTS.has(eventType)) {
      return sendJson(res, 400, { error: "invalid_event_type" });
    }
    const hubSlug = sanitizeHubSlug(body?.hubSlug || "public", "public");
    const resourceId = sanitizeHubSlug(body?.resourceId || "general", "general");
    const { bucket4h } = getIstClock();
    const key = `${hubSlug}|${eventType}|${bucket4h}`;

    memoryRadar.set(key, (memoryRadar.get(key) || 0) + 1);
    await store.recordPulse({ hubSlug, eventType, resourceId, bucket4h });

    return sendJson(res, 202, { accepted: true, hubSlug, bucket4h });
  }

  if (req.method === "POST" && urlPath === "/api/delta") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, err.message === "payload_too_large" ? 413 : 400, { error: err.message });
    }

    const clean = sanitizePrePostDelta(body);
    if (!clean) {
      return sendJson(res, 400, { error: "invalid_delta_payload" });
    }
    memoryDeltas.push({ moduleId: clean.moduleId, delta: clean.delta });
    await store.recordSsiDelta(clean);

    return sendJson(res, 202, { accepted: true, moduleId: clean.moduleId, delta: clean.delta });
  }

  if (req.method === "GET" && urlPath === "/api/radar") {
    const dbRows = await store.fetchRadarK25();
    if (Array.isArray(dbRows)) {
      return sendJson(res, 200, {
        kThreshold: K_ANON_THRESHOLD,
        source: "supabase",
        buckets: dbRows.filter((r) => Number(r.total_events) >= K_ANON_THRESHOLD)
      });
    }

    const buckets = [];
    for (const [key, count] of memoryRadar.entries()) {
      if (count >= K_ANON_THRESHOLD) {
        const [hubSlug, eventType, bucket4h] = key.split("|");
        buckets.push({ hubSlug, eventType, bucket4h: Number(bucket4h), totalEvents: count });
      }
    }
    return sendJson(res, 200, { kThreshold: K_ANON_THRESHOLD, source: "memory", buckets });
  }

  return sendJson(res, 404, { error: "not_found" });
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const server = http.createServer((req, res) => {
    handleRequest(req, res).catch(() => {
      if (!res.headersSent) sendJson(res, 500, { error: "internal_error" });
    });
  });
  server.listen(PORT, () => {
    console.log(`[mindbridge-api] listening on :${PORT} (env=${NODE_ENV}, k>=${K_ANON_THRESHOLD})`);
  });
}
