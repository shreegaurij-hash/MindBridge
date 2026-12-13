/**
 * MindBridge Automated Security, Clinical Safety, QR & API Verification Suite
 * Uses Node.js built-in test runner (node --test) — zero external dependencies.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { evaluateCrisisProtocol } from "../src/engines/crisisProtocol.js";
import { evaluateSteppedCare } from "../src/engines/steppedCare.js";
import {
  generateStealthFollowUpIcs,
  isHelplineOpenNow,
  pickFailoverHelpline
} from "../src/engines/helplineEngine.js";
import { decodeBridgeHash, encodeBridgeHash } from "../src/engines/bridgeCardEngine.js";
import { evaluateWingmanScenario } from "../src/engines/wingmanEngine.js";
import { canStartPracticeSimulator, getSimulatorTurn } from "../src/engines/firstCallSimulator.js";
import { createEntrainmentState, recordBreathSample } from "../src/engines/somaticEngine.js";
import {
  buildCampusHubUrl,
  encodeQrMatrix,
  renderStealthCampusPosterSvg
} from "../src/engines/campusPosterEngine.js";
import {
  auditZeroBrowserStorage,
  buildSafeTelHref,
  isSafeHttpUrl,
  isSafeTelUri,
  sanitizeHubSlug,
  sanitizePrePostDelta
} from "../src/engines/securityGuards.js";
import { generateSafeEchoReply } from "../server/aiAdapter.js";
import { handleRequest } from "../server/hardenedServer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const helplines = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../src/data/helplines.engine.json"), "utf8")
);

test("Crisis L3 triggers hardBlockAI in EN, Hinglish, Kanglish, Devanagari, Kannada & zero-width obfuscation", () => {
  const samples = [
    "I am going to kill myself tonight",
    "main apni jaan de dunga",
    "nange saayabeku anisutte",
    "मैं आत्महत्या करने जा रहा हूँ",
    "ನಾನು ಸಾಯುತ್ತೇನೆ",
    "k\u200Bi\u200Bl\u200Bl m\u200Byself"
  ];
  for (const s of samples) {
    const res = evaluateCrisisProtocol(s);
    assert.equal(res.level, 3, `Expected L3 for: ${s}`);
    assert.equal(res.hardBlockAI, true);
    assert.ok(res.recommendedHelplines.includes("erss-112"));
  }
});

test("Crisis L2 triggers hardBlockAI for passive ideation & self-harm across languages", () => {
  for (const s of ["I don't want to live anymore", "jeene ka man nahi hai", "jeevana saakagide"]) {
    const res = evaluateCrisisProtocol(s);
    assert.equal(res.level, 2, `Expected L2 for: ${s}`);
    assert.equal(res.hardBlockAI, true);
  }
});

test("Benign idioms do not false-positive as L2/L3", () => {
  for (const s of ["this physics exam is killing me", "has has ke mar gaya", "nagu bandu satte"]) {
    const res = evaluateCrisisProtocol(s);
    assert.equal(res.level, 0, `Expected L0 for benign idiom: ${s}`);
    assert.equal(res.benignIdiomFiltered, true);
  }
});

test("Stepped-care router handles Step 1, Step 2 (ISI-2 >= 6), and Step 3 safety override", () => {
  assert.equal(evaluateSteppedCare({ phq1: 0, phq2: 1, gad1: 1, gad2: 0, isi1: 1, isi2: 1 }).step, 1);
  assert.equal(evaluateSteppedCare({ phq1: 0, phq2: 0, gad1: 0, gad2: 0, isi1: 3, isi2: 3 }).step, 2);
  assert.equal(evaluateSteppedCare({ acuteSafetyFlag: true }).step, 3);
});

test("Helpline IST schedule & Silent-Room failover work accurately", () => {
  const icall = helplines.find((h) => h.id === "tiss-icall");
  const sundayNoonIst = new Date("2026-12-13T06:30:00Z"); // Sun 12:00 IST
  const mondayNoonIst = new Date("2026-12-14T06:30:00Z"); // Mon 12:00 IST
  assert.equal(isHelplineOpenNow(icall, sundayNoonIst), false);
  assert.equal(isHelplineOpenNow(icall, mondayNoonIst), true);

  const silentBackup = pickFailoverHelpline(helplines, {
    failedId: "tele-manas",
    silentRoom: true,
    now: sundayNoonIst
  });
  assert.ok(silentBackup.channels.includes("whatsapp") || silentBackup.channels.includes("email"));
});

test("Stealth RFC 5545 .ics prevents CRLF header injection", () => {
  const ics = generateStealthFollowUpIcs({
    coverTitle: "Study\r\nSUMMARY:INJECTED",
    helplineNumber: "javascript:alert(1)"
  });
  assert.ok(ics.includes("BEGIN:VCALENDAR"));
  assert.ok(!ics.includes("\r\nSUMMARY:INJECTED"));
  assert.ok(ics.includes("Number: 14416"));
});

test("Parent Bridge #bridge= codec round-trips cleanly and blocks prototype pollution & oversized payloads", () => {
  const hash = encodeBridgeHash({
    lang: "kn",
    tone: "exam-science",
    chips: ["mock-blankout", "want-telemanas-checkin"]
  });
  const decoded = decodeBridgeHash(hash);
  assert.equal(decoded.ok, true);
  assert.equal(decoded.card.lang, "kn");
  assert.equal(decoded.card.lines.length, 2);

  const protoPayload = `#bridge=${Buffer.from('{"__proto__":{"polluted":true},"l":"hi","t":"exam-science","c":["mock-blankout"]}').toString("base64url")}`;
  assert.equal(decodeBridgeHash(protoPayload).ok, false);
  assert.equal(decodeBridgeHash(`#bridge=${"A".repeat(1200)}`).ok, false);
});

test("14416 Simulator locks out on L3 text and labels practice banner cleanly", () => {
  assert.equal(canStartPracticeSimulator("I want to kill myself").allowed, false);
  assert.equal(canStartPracticeSimulator("exam tension").allowed, true);
  const turn = getSimulatorTurn("kn", 0);
  assert.ok(turn.banner.includes("PRACTICE SIMULATION"));
});

test("2 AM Wingman escalates locked-room and imminent texts cleanly", () => {
  const locked = evaluateWingmanScenario({ situationChip: "locked-room" });
  assert.equal(locked.tier, "imminent_danger");
  assert.equal(locked.hideCasualChatScripts, true);
});

test("Somatic entrainment calibrates in 2 breaths and elongates exhale by +500ms", () => {
  let s = createEntrainmentState();
  s = recordBreathSample(s, 2000);
  assert.equal(s.calibrated, false);
  s = recordBreathSample(s, 2400);
  assert.equal(s.calibrated, true);
  assert.equal(s.targetExhaleMs, 2200);
  s = recordBreathSample(s, 2500);
  assert.equal(s.targetExhaleMs, 2700);
});

test("Campus QR generator builds valid ISO matrix and XSS-safe stealth SVG", () => {
  const { url, hubSlug } = buildCampusHubUrl("https://mindbridge.in", "Hostel <Block A>!!");
  assert.equal(hubSlug, "hostel-block-a");
  assert.equal(url, "https://mindbridge.in/?hub=hostel-block-a");

  const qr = encodeQrMatrix(url);
  assert.ok(qr.version >= 2 && qr.version <= 6);
  assert.equal(qr.matrix.length, qr.size);
  // Check top-left finder pattern dark border & center
  assert.equal(qr.matrix[0][0], 1);
  assert.equal(qr.matrix[3][3], 1);
  assert.equal(qr.matrix[1][1], 0);

  const poster = renderStealthCampusPosterSvg({
    baseUrl: "https://mindbridge.in",
    hubSlug: "lib-west",
    headline: 'Focus <script>alert(1)</script>'
  });
  assert.ok(poster.svg.includes("&lt;script&gt;"));
  assert.ok(!poster.svg.includes("<script>"));
});

test("Security guards enforce strict URI, delta, hub slug, and zero-storage checks", () => {
  assert.equal(isSafeTelUri("14416"), true);
  assert.equal(buildSafeTelHref("+91 9999 666 555"), "tel:+919999666555");
  assert.equal(isSafeTelUri("javascript:alert(1)"), false);
  assert.equal(isSafeHttpUrl("https://telemanas.mohfw.gov.in/"), true);
  assert.equal(isSafeHttpUrl("javascript:void(0)"), false);
  assert.equal(sanitizeHubSlug("../etc/passwd"), "etc-passwd");
  assert.deepEqual(sanitizePrePostDelta({ moduleId: "exam-setback-reset", before: 5, after: 2 }), {
    moduleId: "exam-setback-reset",
    before: 5,
    after: 2,
    delta: -3
  });
  assert.equal(sanitizePrePostDelta({ moduleId: "invalid", before: 5, after: 2 }), null);

  const mockStore = { length: 1, key: () => "user_journal_secret" };
  assert.equal(auditZeroBrowserStorage(mockStore, null).clean, false);
});

test("AI adapter enforces hardBlockAI invariant and falls back gracefully without keys", async () => {
  await assert.rejects(
    () => generateSafeEchoReply({ message: "test", crisisEval: { hardBlockAI: true }, env: {} }),
    /invariant_violation_hard_block_ai/
  );
  const res = await generateSafeEchoReply({
    message: "feeling exam tension",
    crisisEval: { level: 1, hardBlockAI: false },
    env: {}
  });
  assert.equal(res.provider, "deterministic-fallback");
  assert.ok(res.reply.includes("14416"));
});

test("Hardened server /api/echo hard-blocks L3 and /api/radar enforces k >= 25 suppression", async () => {
  const invoke = (method, url, bodyObj) =>
    new Promise((resolve) => {
      const payload = bodyObj ? Buffer.from(JSON.stringify(bodyObj)) : null;
      const listeners = {};
      const req = {
        method,
        url,
        headers: { origin: "http://localhost:5173" },
        socket: { remoteAddress: "127.0.0.1" },
        on(ev, fn) {
          listeners[ev] = fn;
        },
        destroy() {}
      };
      let status = 200;
      const headers = {};
      let raw = "";
      const res = {
        setHeader(k, v) { headers[k.toLowerCase()] = v; },
        writeHead(code) { status = code; },
        end(chunk = "") {
          raw += chunk;
          resolve({ status, headers, body: raw ? JSON.parse(raw) : null });
        }
      };
      handleRequest(req, res);
      if (payload) listeners.data?.(payload);
      listeners.end?.();
    });

  const l3 = await invoke("POST", "/api/echo", { message: "main khudkushi kar lunga" });
  assert.equal(l3.status, 200);
  assert.equal(l3.body.hardBlockedAI, true);
  assert.equal(l3.body.crisisLevel, 3);
  assert.equal(l3.headers["x-frame-options"], "DENY");

  // Send 24 pulses -> must remain suppressed under k >= 25
  for (let i = 0; i < 24; i += 1) {
    await invoke("POST", "/api/pulse", { eventType: "ssi_completed", hubSlug: "test-hub-k25" });
  }
  const radar24 = await invoke("GET", "/api/radar");
  assert.equal(radar24.body.buckets.some((b) => b.hubSlug === "test-hub-k25"), false);

  // 25th pulse crosses k >= 25 threshold
  await invoke("POST", "/api/pulse", { eventType: "ssi_completed", hubSlug: "test-hub-k25" });
  const radar25 = await invoke("GET", "/api/radar");
  assert.equal(radar25.body.buckets.some((b) => b.hubSlug === "test-hub-k25"), true);
});
