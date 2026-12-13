#!/usr/bin/env node
/**
 * Quarterly Helpline & DMHP Data Integrity Audit Script
 * Usage:
 *   node scripts/verifyHelplines.mjs          # offline schema + URI + staleness audit
 *   node scripts/verifyHelplines.mjs --live   # also performs HEAD/GET liveness checks on sourceUrls
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isSafeHttpUrl, isSafeTelUri } from "../src/engines/securityGuards.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const helplines = JSON.parse(fs.readFileSync(path.join(rootDir, "src/data/helplines.engine.json"), "utf8"));
const dmhp = JSON.parse(fs.readFileSync(path.join(rootDir, "src/data/dmhpClinics.json"), "utf8"));

const liveMode = process.argv.includes("--live");
const MAX_STALE_DAYS = 120;
const now = Date.now();
const errors = [];
const warnings = [];

for (const h of helplines) {
  if (!h.id || !h.name) errors.push(`Missing id/name in helpline entry: ${JSON.stringify(h)}`);
  if (!isSafeTelUri(h.phone)) errors.push(`Unsafe phone URI on ${h.id}: ${h.phone}`);
  if (h.alternatePhone && !isSafeTelUri(h.alternatePhone)) {
    errors.push(`Unsafe alternatePhone URI on ${h.id}: ${h.alternatePhone}`);
  }
  if (!isSafeHttpUrl(h.sourceUrl)) errors.push(`Unsafe sourceUrl on ${h.id}: ${h.sourceUrl}`);
  if (!h.starterScript?.en || !h.starterScript?.hi || !h.starterScript?.kn) {
    errors.push(`Missing EN/HI/KN starterScript on ${h.id}`);
  }
  const verifiedMs = Date.parse(h.lastVerified);
  if (Number.isNaN(verifiedMs)) {
    errors.push(`Invalid lastVerified date on ${h.id}`);
  } else {
    const ageDays = (now - verifiedMs) / (1000 * 60 * 60 * 24);
    if (ageDays > MAX_STALE_DAYS) {
      warnings.push(`Helpline ${h.id} lastVerified is ${Math.round(ageDays)} days old (> ${MAX_STALE_DAYS}d).`);
    }
  }
}

for (const portal of dmhp.nationalPortals) {
  if (!isSafeHttpUrl(portal.url)) errors.push(`Unsafe portal URL on ${portal.id}: ${portal.url}`);
}
for (const clinic of dmhp.clinics) {
  if (!isSafeTelUri(clinic.phone)) errors.push(`Unsafe clinic phone on ${clinic.id}: ${clinic.phone}`);
  if (!isSafeHttpUrl(clinic.sourceUrl)) errors.push(`Unsafe clinic sourceUrl on ${clinic.id}`);
}

if (liveMode) {
  const urls = Array.from(new Set([
    ...helplines.map((h) => h.sourceUrl),
    ...dmhp.nationalPortals.map((p) => p.url)
  ]));
  for (const url of urls) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, { method: "HEAD", redirect: "follow", signal: controller.signal });
      clearTimeout(t);
      if (res.status >= 400 && res.status !== 405) {
        warnings.push(`Live URL returned HTTP ${res.status}: ${url}`);
      }
    } catch (err) {
      warnings.push(`Live URL unreachable (${err.name}): ${url}`);
    }
  }
}

if (warnings.length) {
  console.warn("Warnings:");
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length) {
  console.error("Helpline Audit FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`Helpline & DMHP audit PASSED (${helplines.length} helplines, ${dmhp.clinics.length} clinics).`);
