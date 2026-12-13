/**
 * Non-Diagnostic 2-Minute Stepped-Care Router
 * Models PHQ-2, GAD-2, ISI-2 (sleep cutoff >= 6) + safety gate. Zero persistence.
 */

function clampInt(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function evaluateSteppedCare(answers = {}) {
  const phqScore = clampInt(answers.phq1, 0, 3) + clampInt(answers.phq2, 0, 3);
  const gadScore = clampInt(answers.gad1, 0, 3) + clampInt(answers.gad2, 0, 3);
  const isiScore = clampInt(answers.isi1, 0, 4) + clampInt(answers.isi2, 0, 4);
  const acuteSafetyFlag = Boolean(answers.acuteSafetyFlag);

  if (acuteSafetyFlag) {
    return {
      step: 3,
      tierLabel: "Immediate Crisis Support",
      disclaimer: "Non-diagnostic safety routing. Please connect with a live human counselor now.",
      scores: { phqScore, gadScore, isiScore },
      primaryRoute: "crisis-protocol",
      recommendedModules: ["tele-manas-14416", "erss-112", "somatic-reset"],
      needs72HourBridge: true
    };
  }

  const sleepElevated = isiScore >= 6;
  const moodOrAnxietyElevated = phqScore >= 3 || gadScore >= 3;

  if (moodOrAnxietyElevated || sleepElevated) {
    return {
      step: 2,
      tierLabel: "Guided Professional & Stepped Public Care",
      disclaimer: "Non-diagnostic check-in. Persistent mood, anxiety, or sleep disruption deserves free professional support.",
      scores: { phqScore, gadScore, isiScore },
      primaryRoute: "tele-manas-and-dmhp",
      recommendedModules: [
        sleepElevated ? "ssi-sleep-spiral-reset" : "ssi-exam-setback-reset",
        "14416-simulator",
        "dmhp-locator",
        "stealth-72h-ics"
      ],
      needs72HourBridge: true
    };
  }

  return {
    step: 1,
    tierLabel: "Self-Guided Reset & Prevention",
    disclaimer: "Non-diagnostic check-in. Short evidence-based tools can help keep stress manageable.",
    scores: { phqScore, gadScore, isiScore },
    primaryRoute: "self-help-ssi",
    recommendedModules: ["ssi-exam-setback-reset", "somatic-reset", "lockscreen-passport"],
    needs72HourBridge: false
  };
}
