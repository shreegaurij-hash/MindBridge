/**
 * Server-Side Live AI Adapter (Gemini / OpenAI / Deterministic Offline Fallback)
 *
 * Security invariants:
 * 1. ONLY ever invoked after server/index.js confirms evaluateCrisisProtocol(msg).hardBlockAI === false.
 * 2. Secrets live strictly in server process.env — NEVER prefixed with VITE_.
 * 3. Hard 8-second AbortController timeout; falls back cleanly to deterministic Indian resource guidance.
 * 4. Zero logging of user message text.
 */

const SYSTEM_PROMPT = [
  "You are Echo, a calm, non-clinical Indian mental health resource navigator inside MindBridge.",
  "Never diagnose, prescribe medication, or pretend to be a licensed therapist or human friend.",
  "Keep replies concise (3–5 sentences), warm, and practical in the user's language (English, Hindi, Hinglish, Kannada, or Kanglish).",
  "Recommend verified MindBridge tools (15-min Exam Reset, 2 AM Sleep Reset, Zero-Word Somatic Reset, Parent Bridge Card) and free 24x7 Indian support (14416 Tele-MANAS)."
].join(" ");

export function buildDeterministicEchoFallback(crisisEval) {
  if (crisisEval?.level === 1) {
    return (
      "It sounds like you're carrying heavy stress right now. " +
      "Try 60 seconds of the Zero-Word Somatic Reset or a 15-minute Exam/Sleep Reset, " +
      "and remember you can call 14416 (Tele-MANAS, free & anonymous 24x7) anytime."
    );
  }
  return (
    "I can help point you to a 15-minute single-session reset, a bilingual Parent Bridge card, " +
    "the 30-second 14416 practice call simulator, or verified Indian helplines and free DMHP clinics."
  );
}

async function callGemini({ message, apiKey, model = "gemini-2.5-flash", timeoutMs = 8000 }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
        generationConfig: { maxOutputTokens: 240, temperature: 0.4 }
      }),
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`gemini_http_${res.status}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error("gemini_empty_reply");
    return { reply: text, provider: "gemini" };
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAi({ message, apiKey, model = "gpt-4o-mini", timeoutMs = 8000 }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        max_tokens: 240,
        temperature: 0.4,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message }
        ]
      }),
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`openai_http_${res.status}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("openai_empty_reply");
    return { reply: text, provider: "openai" };
  } finally {
    clearTimeout(timer);
  }
}

export async function generateSafeEchoReply({ message, crisisEval, env = process.env }) {
  if (crisisEval?.hardBlockAI) {
    throw new Error("invariant_violation_hard_block_ai");
  }

  const provider = (env.AI_PROVIDER || "").toLowerCase();
  const timeoutMs = Math.max(2000, Math.min(15000, Number(env.AI_TIMEOUT_MS) || 8000));

  try {
    if ((provider === "gemini" || (!provider && env.GEMINI_API_KEY)) && env.GEMINI_API_KEY) {
      return await callGemini({
        message,
        apiKey: env.GEMINI_API_KEY,
        model: env.GEMINI_MODEL || "gemini-2.5-flash",
        timeoutMs
      });
    }
    if ((provider === "openai" || (!provider && env.OPENAI_API_KEY)) && env.OPENAI_API_KEY) {
      return await callOpenAi({
        message,
        apiKey: env.OPENAI_API_KEY,
        model: env.OPENAI_MODEL || "gpt-4o-mini",
        timeoutMs
      });
    }
  } catch {
    // Graceful degradation on upstream timeout/error — never expose keys or raw traces
  }

  return {
    reply: buildDeterministicEchoFallback(crisisEval),
    provider: "deterministic-fallback"
  };
}
