import { evaluateSafetyLevel, SAFETY_LEVELS } from '../src/safety/crisisProtocol.js'

const GROUNDING_INSTRUCTION = `You are Echo, an automated mental health resource guide for MindBridge (India).
Strict rules:
1. You are NOT a therapist, counsellor, doctor, or emergency dispatcher. Never diagnose or prescribe treatment.
2. Answer ONLY using the approved MindBridge resource excerpts provided below.
3. Never invent helpline numbers, organisations, operating hours, URLs, or medical statistics.
4. Keep the tone calm, compassionate, clear, and concise.
5. Respond in the requested language (en = English, hi = Hindi, kn = Kannada).
6. Remind users that verified human help is available via Tele-MANAS (14416) or 112 for emergencies when relevant.`

export function getEchoConfigStatus() {
  const provider = (process.env.ECHO_PROVIDER || '').toLowerCase()
  const apiKey = process.env.ECHO_API_KEY || ''
  const model = process.env.ECHO_MODEL || ''
  const aiConfigured = Boolean(apiKey && (provider === 'gemini' || provider === 'openai'))
  return {
    aiConfigured,
    provider: aiConfigured ? provider : null,
    model: aiConfigured ? model || null : null,
  }
}

async function callGemini({ prompt, apiKey, model }) {
  const targetModel = model || 'gemini-3.5-flash-lite'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    targetModel,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 350 },
    }),
  })

  if (!response.ok) {
    let errorStatus = null
    let errorMessage = null
    try {
      const errBody = await response.json()
      errorStatus = errBody?.error?.status || null
      errorMessage = errBody?.error?.message || null
    } catch {
      // Ignore non-JSON error responses
    }
    const err = new Error(`Gemini API responded with ${response.status}`)
    err.httpStatus = response.status
    err.errorStatus = errorStatus
    err.errorMessage = errorMessage
    throw err
  }

  const data = await response.json()
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null
}

async function callOpenAI({ prompt, apiKey, model }) {
  const targetModel = model || 'gpt-4o-mini'
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: targetModel,
      temperature: 0.2,
      max_tokens: 350,
      messages: [
        { role: 'system', content: GROUNDING_INSTRUCTION },
        { role: 'user', content: prompt },
      ],
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenAI API responded with ${response.status}`)
  }

  const data = await response.json()
  return data?.choices?.[0]?.message?.content?.trim() || null
}

export async function processEchoRequest({
  message = '',
  language = 'en',
  history = [],
  retrievedResources = [],
  directDangerSelected = false,
}) {
  // Always run deterministic Crisis Safety Protocol BEFORE any AI call
  const safety = evaluateSafetyLevel({
    input: message,
    history,
    directDangerSelected,
  })

  const config = getEchoConfigStatus()

  // Never allow AI generation in Level 2 or Level 3 Crisis Modes
  if (safety.level >= SAFETY_LEVELS.RISK || safety.blockAI) {
    return {
      safety,
      aiConfigured: config.aiConfigured,
      replyText: null,
    }
  }

  if (!config.aiConfigured) {
    return {
      safety,
      aiConfigured: false,
      replyText: null,
    }
  }

  const contextBlock =
    retrievedResources.length > 0
      ? retrievedResources
          .map(
            (res, index) =>
              `[${index + 1}] (${res.type}) ${res.title}: ${res.summary} [Source: ${res.sourceLabel}]`,
          )
          .join('\n')
      : 'No direct resource matches found in the approved library.'

  const prompt = `${GROUNDING_INSTRUCTION}\n\nRequested language: ${language}\nApproved MindBridge resources:\n${contextBlock}\n\nUser question: ${message}`

  try {
    const apiKey = process.env.ECHO_API_KEY
    const replyText =
      config.provider === 'gemini'
        ? await callGemini({ prompt, apiKey, model: config.model })
        : await callOpenAI({ prompt, apiKey, model: config.model })

    return {
      safety,
      aiConfigured: true,
      replyText,
    }
  } catch (err) {
    if (err && typeof err.httpStatus === 'number') {
      console.error('[Echo] Gemini API error:', {
        httpStatus: err.httpStatus,
        errorStatus: err.errorStatus ?? null,
        errorMessage: err.errorMessage ?? null,
      })
    } else {
      console.error('[Echo] Network/request error:', {
        code: err?.code ?? null,
        causeCode: err?.cause?.code ?? null,
      })
    }
    return {
      safety,
      aiConfigured: false,
      replyText: null,
    }
  }
}
