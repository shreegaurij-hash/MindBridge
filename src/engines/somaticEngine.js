/**
 * Zero-Word Somatic Co-Regulator Bio-Entrainment Engine
 */

export function createEntrainmentState() {
  return {
    calibrationSamplesMs: [],
    calibrated: false,
    targetInhaleMs: 4000,
    targetExhaleMs: 4000,
    cyclesCompleted: 0
  };
}

export function recordBreathSample(state, inhaleMs) {
  const clamped = Math.max(1200, Math.min(7000, Number(inhaleMs) || 3000));
  const next = {
    ...state,
    calibrationSamplesMs: [...state.calibrationSamplesMs]
  };

  if (!next.calibrated) {
    next.calibrationSamplesMs.push(clamped);
    if (next.calibrationSamplesMs.length >= 2) {
      const avg = (next.calibrationSamplesMs[0] + next.calibrationSamplesMs[1]) / 2;
      next.calibrated = true;
      next.targetInhaleMs = Math.round(avg);
      next.targetExhaleMs = Math.round(avg);
    }
    return next;
  }

  next.cyclesCompleted += 1;
  next.targetInhaleMs = Math.round(next.targetInhaleMs + (4000 - next.targetInhaleMs) * 0.25);
  next.targetExhaleMs = Math.min(6500, next.targetExhaleMs + 500);
  return next;
}

export function triggerSafeHaptic(patternMs = 35) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(patternMs);
      return true;
    }
  } catch {
    // Restricted browser / iOS Safari safely no-ops
  }
  return false;
}
