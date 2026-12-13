# MindBridge Upgrade Overlay Guide (Zero Style / UI Overwrites)

This overlay pack intentionally excludes `index.html`, `package.json`, `vite.config.js`, `src/main.jsx`, `src/components/`, and all CSS so you can extract it into your existing MindBridge repository without touching your original design or styles.

## Integration Notes (This Repository)

Two overlay files would have overwritten existing MindBridge app files, so they were landed under new names to keep the current UI and Echo backend working:

| Overlay file | Landed as | Why |
|---|---|---|
| `src/data/helplines.json` | `src/data/helplines.engine.json` | The existing `src/data/helplines.json` feeds the live Directory UI (different i18n schema); overwriting it would break `DirectoryPage`. |
| `server/index.js` | `server/hardenedServer.js` | The existing `server/index.js` is the Echo backend used by `src/api/echoClient.js`, `npm run server`, and the current test suite. |

Everything else lands at its documented path. Wiring added:

- `npm run server:hardened` — start the new zero-PII server (default port `8787`, existing Echo server stays on `3001`).
- `npm test` — runs both the existing suite and the new `tests/securityAndSafety.test.js`.
- `npm run audit:helplines` — schema/URI/staleness audit used by `.github/workflows/verify.yml`.

## 1. Extract Safely Into Your Existing Repo Root
Extract the contents of `mindbridge-upgrade-overlay/` into your project root. It adds only new upgrade modules:
- `src/engines/` — 13 zero-dependency functional engines
- `src/data/` — verified Indian helplines, DMHP clinics, 15-min SSI modules, and audio manifest
- `src/pwa/registerPwa.js` + `public/manifest.webmanifest` + `public/icons/`
- `server/` — hardened zero-PII Node.js API server, Gemini/OpenAI live adapter, and `k >= 25` Supabase schema
- `tests/securityAndSafety.test.js` + `scripts/verifyHelplines.mjs` + `.github/workflows/` + `docs/`

## 2. Wire Into Your Original UI (Keep Your Existing Styles)
Import whichever upgrades you want directly inside your existing React components:

```js
import {
  evaluateCrisisProtocol,       // EN/HI/KN/Hinglish/Kanglish 3-level deterministic safety gate
  evaluateSteppedCare,          // Non-diagnostic PHQ-2 + GAD-2 + ISI-2 (>=6) stepped-care router
  isHelplineOpenNow,            // Live IST schedule badge
  pickFailoverHelpline,         // Dead-air & Silent-Room backup selector
  attachDeadAirWatcher,         // Detects rapid return after dialing
  generateStealthFollowUpIcs,   // RFC 5545 stealth 72-hr calendar reminder
  compileBridgeCard,            // EN -> HI / KN Parent Bridge card compiler
  encodeBridgeHash,             // Zero-server #bridge= URL hash encoder
  decodeBridgeHash,             // Hardened #bridge= decoder (anti-prototype-pollution)
  evaluateWingmanScenario,      // 2 AM Wingman bystander triage + Hinglish/Kanglish replies
  canStartPracticeSimulator,    // Locks out practice mode during acute L3 crisis
  getSimulatorTurn,             // 30-sec 14416 practice call turns (EN/HI/KN)
  createEntrainmentState,       // Zero-word somatic thumb-hold bio-entrainment
  recordBreathSample,
  renderSafetyPassportPng,      // 1080x1920 lock-screen safety card canvas renderer
  renderStealthCampusPosterSvg, // Zero-dependency ISO/IEC 18004 QR campus poster SVG
  playRegionalClip,             // Offline audio player with graceful speechSynthesis fallback
  sendAnonymousPulse,           // Zero-PII ?hub= campus pulse reporter
  sendSsiMicroDelta,            // Anonymous 1-5 SSI delta reporter
  triggerQuickExit              // Esc x2 quick-exit helper
} from "./engines/index.js";
```

## 3. Enable Offline PWA & Backend (Optional)
1. Add `<link rel="manifest" href="/manifest.webmanifest" />` and `<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />` to your existing `index.html`.
2. Call `registerMindBridgePwa()` once in your existing `src/main.jsx` (imported from `./pwa/registerPwa.js`).
3. Merge `mindBridgePwaPlugin` from `vite.pwa.snippet.js` into your existing `vite.config.js` plugins array (requires `npm i -D vite-plugin-pwa workbox-window` on Node >= 20.19.0).
4. Run verification immediately (zero extra dependencies required):
   ```bash
   node --test tests/securityAndSafety.test.js
   node scripts/verifyHelplines.mjs
   node server/index.js
   ```
