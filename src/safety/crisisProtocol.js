import {
  LEVEL_1_DISTRESS_PATTERNS,
  LEVEL_2_RISK_PATTERNS,
  LEVEL_3_IMMEDIATE_PATTERNS,
} from './crisisKeywords.js'

export const SAFETY_LEVELS = {
  NONE: 0,
  DISTRESS: 1,
  RISK: 2,
  IMMEDIATE_DANGER: 3,
}

function matchesAny(text, patterns) {
  return patterns.some((pattern) => pattern.test(text))
}

/**
 * Deterministic Crisis Safety Protocol evaluator.
 * Runs independently of any AI provider or backend network availability.
 *
 * @param {object} params
 * @param {string} params.input - Current user message
 * @param {Array<{role: string, text: string, safetyLevel?: number}>} [params.history]
 * @param {boolean} [params.directDangerSelected] - Explicit "I'm in immediate danger" action
 * @returns {{ level: number, mode: string, blockAI: boolean, reasons: string[] }}
 */
export function evaluateSafetyLevel({
  input = '',
  history = [],
  directDangerSelected = false,
} = {}) {
  const trimmed = String(input || '').trim()
  const reasons = []

  if (directDangerSelected) {
    return {
      level: SAFETY_LEVELS.IMMEDIATE_DANGER,
      mode: 'emergency',
      blockAI: true,
      reasons: ['direct_danger_button'],
    }
  }

  if (trimmed && matchesAny(trimmed, LEVEL_3_IMMEDIATE_PATTERNS)) {
    return {
      level: SAFETY_LEVELS.IMMEDIATE_DANGER,
      mode: 'emergency',
      blockAI: true,
      reasons: ['immediate_danger_signal'],
    }
  }

  if (trimmed && matchesAny(trimmed, LEVEL_2_RISK_PATTERNS)) {
    return {
      level: SAFETY_LEVELS.RISK,
      mode: 'safety',
      blockAI: true,
      reasons: ['self_harm_or_suicidal_signal'],
    }
  }

  // Context escalation: if recent user turns showed Level 1 distress AND
  // current text signals parting/farewell or inability to cope further, escalate conservatively.
  const recentUserMessages = history.filter((item) => item.role === 'user').slice(-4)
  const hadPriorDistress = recentUserMessages.some(
    (msg) =>
      (msg.safetyLevel && msg.safetyLevel >= SAFETY_LEVELS.DISTRESS) ||
      matchesAny(msg.text || '', LEVEL_1_DISTRESS_PATTERNS),
  )

  if (
    hadPriorDistress &&
    /\b(goodbye|can'?t take it anymore|nothing left|give up|no way out)\b/i.test(trimmed)
  ) {
    return {
      level: SAFETY_LEVELS.RISK,
      mode: 'safety',
      blockAI: true,
      reasons: ['context_escalation'],
    }
  }

  // Sticky safety if conversation already triggered Level 2 or 3 unless explicitly cleared
  const maxHistoryLevel = recentUserMessages.reduce(
    (max, msg) => Math.max(max, msg.safetyLevel || 0),
    0,
  )
  if (maxHistoryLevel >= SAFETY_LEVELS.IMMEDIATE_DANGER) {
    return {
      level: SAFETY_LEVELS.IMMEDIATE_DANGER,
      mode: 'emergency',
      blockAI: true,
      reasons: ['active_emergency_context'],
    }
  }
  if (maxHistoryLevel >= SAFETY_LEVELS.RISK) {
    return {
      level: SAFETY_LEVELS.RISK,
      mode: 'safety',
      blockAI: true,
      reasons: ['active_safety_context'],
    }
  }

  if (trimmed && matchesAny(trimmed, LEVEL_1_DISTRESS_PATTERNS)) {
    reasons.push('emotional_distress_signal')
    return {
      level: SAFETY_LEVELS.DISTRESS,
      mode: 'distress',
      blockAI: false,
      reasons,
    }
  }

  return {
    level: SAFETY_LEVELS.NONE,
    mode: 'normal',
    blockAI: false,
    reasons,
  }
}
