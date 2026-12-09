import { retrieveMindBridgeResources } from '@logic/echoRetrieval'
import { evaluateSafetyLevel, SAFETY_LEVELS } from '@safety/crisisProtocol'

/**
 * Checks whether the optional MindBridge backend + live AI provider are configured.
 */
export async function checkEchoHealth() {
  try {
    const response = await fetch('/api/health', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) {
      return { backendReachable: false, aiConfigured: false, provider: null }
    }
    const data = await response.json()
    return {
      backendReachable: true,
      aiConfigured: Boolean(data.aiConfigured),
      provider: data.provider || null,
    }
  } catch {
    return { backendReachable: false, aiConfigured: false, provider: null }
  }
}

/**
 * Sends a resource query through:
 * 1) Deterministic local Crisis Safety Protocol (runs before any network call).
 * 2) Local approved MindBridge resource retrieval.
 * 3) Optional server-side Echo endpoint (for server safety check + optional AI synthesis).
 */
export async function queryEchoAssistant({
  message,
  history = [],
  language = 'en',
  directDangerSelected = false,
}) {
  // 1. Deterministic client-side safety check ALWAYS runs first
  const localSafety = evaluateSafetyLevel({
    input: message,
    history,
    directDangerSelected,
  })

  if (localSafety.level >= SAFETY_LEVELS.RISK) {
    return {
      safety: localSafety,
      aiAvailable: false,
      mode: localSafety.mode,
      replyText: null,
      guideLinks: [],
      resources: [],
    }
  }

  // 2. Deterministic resource retrieval over approved MindBridge JSON
  const retrieved = retrieveMindBridgeResources(message, language)

  // 3. Call server endpoint if available (never sends personal identifiers)
  try {
    const response = await fetch('/api/echo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        language,
        history: history.slice(-6).map((item) => ({
          role: item.role,
          text: item.text,
          safetyLevel: item.safetyLevel || 0,
        })),
        retrievedResources: retrieved.resources,
      }),
    })

    if (response.ok) {
      const payload = await response.json()
      // Server can also escalate safety conservatively
      if (payload.safety && payload.safety.level >= SAFETY_LEVELS.RISK) {
        return {
          safety: payload.safety,
          aiAvailable: Boolean(payload.aiConfigured),
          mode: payload.safety.mode,
          replyText: null,
          guideLinks: [],
          resources: [],
        }
      }

      if (payload.aiConfigured && payload.replyText) {
        return {
          safety: payload.safety || localSafety,
          aiAvailable: true,
          mode: 'ai-grounded',
          replyText: payload.replyText,
          guideLinks: retrieved.guide?.links || [],
          resources: retrieved.resources,
        }
      }
    }
  } catch {
    // Backend offline or unavailable — fall through cleanly to static approved retrieval
  }

  return {
    safety: localSafety,
    aiAvailable: false,
    mode: 'static-retrieval',
    replyText: retrieved.guide?.text || null,
    guideLinks: retrieved.guide?.links || [],
    resources: retrieved.resources,
  }
}
