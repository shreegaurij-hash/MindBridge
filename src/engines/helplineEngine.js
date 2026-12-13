/**
 * IST-Aware Helpline Status, Dead-Air Failover Selector, and Stealth RFC 5545 .ics Generator
 */
import { sanitizeIcsText, buildSafeTelHref } from "./securityGuards.js";

export function getIstClock(date = new Date()) {
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
  const ist = new Date(utcMs + 5.5 * 3600000);
  return {
    day: ist.getDay(),
    hour: ist.getHours(),
    minute: ist.getMinutes(),
    bucket4h: Math.floor(ist.getHours() / 4) * 4
  };
}

export function isHelplineOpenNow(helpline, date = new Date()) {
  if (!helpline || !helpline.hours) return true;
  if (helpline.hours.type === "24x7") return true;
  const { day, hour } = getIstClock(date);
  const days = Array.isArray(helpline.hours.days) ? helpline.hours.days : [0, 1, 2, 3, 4, 5, 6];
  if (!days.includes(day)) return false;
  return hour >= helpline.hours.startHour && hour < helpline.hours.endHour;
}

export function pickFailoverHelpline(
  helplines,
  { failedId, silentRoom = false, language = null, now = new Date() } = {}
) {
  const candidates = helplines.filter((h) => h.id !== failedId);
  const scored = candidates.map((h) => {
    let score = 0;
    const open = isHelplineOpenNow(h, now);
    if (open) score += 50;
    if (h.statutory) score += 15;
    score += Math.max(0, 10 - (h.priority || 5));
    if (silentRoom) {
      const channels = h.channels || [];
      const hasAsyncText = channels.some((c) => ["whatsapp", "email"].includes(c));
      const hasSms = channels.includes("sms");
      // Silent Room means the user cannot speak: prefer real text channels over SMS.
      score += hasAsyncText ? 60 : hasSms ? 20 : -40;
    }
    if (
      language &&
      (h.languages || []).some((l) => l.toLowerCase().includes(language.toLowerCase()))
    ) {
      score += 20;
    }
    return { helpline: h, open, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.helpline || null;
}

export function attachDeadAirWatcher({ onReturn, minSeconds = 10, maxSeconds = 180 }) {
  if (typeof document === "undefined") {
    return { markDialStart: () => {}, detach: () => {} };
  }
  let dialStartedAt = null;

  const markDialStart = (helplineId) => {
    dialStartedAt = { helplineId, ts: Date.now() };
  };

  const handleVisibility = () => {
    if (document.visibilityState !== "visible" || !dialStartedAt) return;
    const elapsedSec = (Date.now() - dialStartedAt.ts) / 1000;
    const info = dialStartedAt;
    dialStartedAt = null;
    if (elapsedSec >= minSeconds && elapsedSec <= maxSeconds) {
      onReturn?.({ helplineId: info.helplineId, elapsedSec: Math.round(elapsedSec) });
    }
  };

  document.addEventListener("visibilitychange", handleVisibility);
  return {
    markDialStart,
    detach: () => document.removeEventListener("visibilitychange", handleVisibility)
  };
}

export function generateStealthFollowUpIcs({
  coverTitle = "Syllabus Review & Notes",
  hoursFromNow = 48,
  helplineNumber = "14416",
  nextStepNote = "Check-in call or clinic follow-up",
  now = new Date()
} = {}) {
  const safeHours = Math.max(1, Math.min(336, Number(hoursFromNow) || 48));
  const start = new Date(now.getTime() + safeHours * 3600000);
  const end = new Date(start.getTime() + 30 * 60000);

  const fmtUtc = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  const safeSummary = sanitizeIcsText(coverTitle, 80) || "Personal Reminder";
  const safePhone = buildSafeTelHref(helplineNumber)
    ? sanitizeIcsText(helplineNumber, 24)
    : "14416";
  const safeNote = sanitizeIcsText(nextStepNote, 240);
  const uid = `mb-${start.getTime()}@mindbridge.local`;

  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//MindBridge//Stealth Care Bridge//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${fmtUtc(now)}`,
      `DTSTART:${fmtUtc(start)}`,
      `DTEND:${fmtUtc(end)}`,
      `SUMMARY:${safeSummary}`,
      `DESCRIPTION:${safeNote} | Number: ${safePhone}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${safeSummary}`,
      "TRIGGER:-PT15M",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n") + "\r\n"
  );
}
