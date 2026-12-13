/**
 * Bilingual Parent Bridge Card Compiler & Hardened Zero-Server #bridge= Hash Codec
 * Security: strict enum allowlist, <= 1024 char cap, Object.create(null), zero raw HTML.
 */

export const ALLOWED_LANGS = new Set(["hi", "kn"]);
export const ALLOWED_TONES = new Set(["exam-science", "direct-counselor"]);
export const ALLOWED_CHIPS = new Set([
  "mock-blankout",
  "sleep-loss",
  "need-listener-not-lecture",
  "want-telemanas-checkin"
]);

export const BRIDGE_CHIP_LABELS = {
  "mock-blankout": "Stress is blocking exam recall",
  "sleep-loss": "Broken sleep for over a week",
  "need-listener-not-lecture": "Need a calm listener, not a lecture",
  "want-telemanas-checkin": "Want to try a free 14416 Tele-MANAS call"
};

const CHIP_COPY = {
  "mock-blankout": {
    en: "Sustained stress is blocking my exam recall even when I study.",
    hi: "लगातार तनाव के कारण पढ़ने के बाद भी परीक्षा में याद आना अटक रहा है।",
    kn: "ಸತತ ಒತ್ತಡದಿಂದಾಗಿ ಓದಿದ್ದರೂ ಪರೀಕ್ಷೆಯಲ್ಲಿ ನೆನಪಾಗುವುದು ತಡೆಯಾಗುತ್ತಿದೆ."
  },
  "sleep-loss": {
    en: "My sleep has been broken for over a week, which is exhausting my body.",
    hi: "पिछले एक हफ्ते से मेरी नींद ठीक से नहीं आ रही है, जिससे शरीर थक रहा है।",
    kn: "ಕಳೆದ ಒಂದು ವಾರದಿಂದ ನನ್ನ ನಿದ್ರೆ ಸರಿಯಾಗಿ ಆಗುತ್ತಿಲ್ಲ, ಇದರಿಂದ ದೇಹ ಬಳಲುತ್ತಿದೆ."
  },
  "need-listener-not-lecture": {
    en: "I am sharing this because I trust you—I need a calm listener tonight, not advice or scolding.",
    hi: "मैं यह इसलिए साझा कर रहा/रही हूँ क्योंकि मुझे आप पर भरोसा है—आज मुझे डांट नहीं, बस शांत साथ चाहिए।",
    kn: "ನಿಮ್ಮ ಮೇಲಿನ ನಂಬಿಕೆಯಿಂದ ಇದನ್ನು ಹಂಚಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ—ಇಂದು ನನಗೆ ಬೈಗುಳವಲ್ಲ, ಶಾಂತವಾಗಿ ಕೇಳುವವರ ಅಗತ್ಯವಿದೆ."
  },
  "want-telemanas-checkin": {
    en: "I would like to try a free, confidential 14416 Tele-MANAS (MoHFW/NIMHANS) counselor check-in.",
    hi: "मैं भारत सरकार की निःशुल्क और गोपनीय 14416 टेली-मानस (NIMHANS) सेवा से बात करना चाहता/चाहती हूँ।",
    kn: "ನಾನು ಭಾರತ ಸರ್ಕಾರದ ಉಚಿತ ಮತ್ತು ಗೌಪ್ಯ 14416 ಟೆಲಿ-ಮನಸ್ (NIMHANS) ಸಮಾಲೋಚಕರೊಂದಿಗೆ ಮಾತನಾಡಲು ಬಯಸುತ್ತೇನೆ."
  }
};

const TONE_HEADERS = {
  "exam-science": {
    en: "Focus, Sleep & Exam Recovery Note (Backed by CBSE & NIMHANS Guidance)",
    hi: "एकाग्रता, नींद और परीक्षा तनाव पर एक शांत संदेश (CBSE और NIMHANS मार्गदर्शन)",
    kn: "ಏಕಾಗ್ರತೆ, ನಿದ್ರೆ ಮತ್ತು ಪರೀಕ್ಷಾ ಒತ್ತಡದ ಕುರಿತು ಶಾಂತ ಸಂದೇಶ (CBSE & NIMHANS ಮಾರ್ಗದರ್ಶನ)"
  },
  "direct-counselor": {
    en: "I Need Your Support to Speak With a Counselor",
    hi: "काउंसलर से बात करने के लिए मुझे आपके सहयोग की जरूरत है",
    kn: "ಸಮಾಲೋಚಕರೊಂದಿಗೆ ಮಾತನಾಡಲು ನನಗೆ ನಿಮ್ಮ ಬೆಂಬಲ ಬೇಕು"
  }
};

const PARENT_PLAYBOOK = {
  hi: [
    "अभी पूछने के लिए 1 शांत सवाल: 'आज तुम्हें सबसे ज्यादा किस बात से राहत मिलेगी—थोड़ा आराम या साथ बैठकर बात करना?'",
    "क्या न कहें: 'दूसरों को देखो' या 'सब दिमाग का वहम है' कहने से बच्चा चुप हो जाता है।",
    "माता-पिता के लिए भी निःशुल्क सलाह: आप स्वयं 14416 (Tele-MANAS) पर कॉल करके विशेषज्ञ से बात कर सकते हैं।"
  ],
  kn: [
    "ಈಗ ಕೇಳಬಹುದಾದ 1 ಶಾಂತ ಪ್ರಶ್ನೆ: 'ಇಂದು ನಿನಗೆ ಏನು ಮಾಡಿದರೆ ಸ್ವಲ್ಪ ಹಗುರ ಅನಿಸುತ್ತದೆ—ವಿಶ್ರಾಂತಿಯೇ ಅಥವಾ ಸುಮ್ಮನೆ ಜೊತೆಗೆ ಕುಳಿತು ಮಾತನಾಡುವುದೇ?'",
    "ಏನು ಹೇಳಬಾರದು: 'ಬೇರೆಯವರನ್ನು ನೋಡು' ಅಥವಾ 'ಇದೆಲ್ಲಾ ಸುಮ್ಮನೆ' ಎಂದರೆ ಮಕ್ಕಳು ಮಾತಾಡುವುದನ್ನು ನಿಲ್ಲಿಸುತ್ತಾರೆ.",
    "ಪೋಷಕರಿಗೂ ಉಚಿತ ಮಾರ್ಗದರ್ಶನ: ನೀವೂ 14416 (Tele-MANAS) ಗೆ ಕರೆ ಮಾಡಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಬಹುದು."
  ]
};

function encodeBase64Url(str) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "utf8").toString("base64url");
  }
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeBase64Url(token) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(token, "base64url").toString("utf8");
  }
  const padded = token.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function compileBridgeCard({ lang = "hi", tone = "exam-science", chips = [] } = {}) {
  const safeLang = ALLOWED_LANGS.has(lang) ? lang : "hi";
  const safeTone = ALLOWED_TONES.has(tone) ? tone : "exam-science";
  const safeChips = Array.from(
    new Set((Array.isArray(chips) ? chips : []).filter((c) => ALLOWED_CHIPS.has(c)))
  );
  if (safeChips.length === 0) safeChips.push("mock-blankout", "need-listener-not-lecture");

  return {
    lang: safeLang,
    tone: safeTone,
    chips: safeChips,
    headerLocal: TONE_HEADERS[safeTone][safeLang],
    headerEn: TONE_HEADERS[safeTone].en,
    lines: safeChips.map((c) => ({
      id: c,
      local: CHIP_COPY[c][safeLang],
      en: CHIP_COPY[c].en
    })),
    parentPlaybookLocal: PARENT_PLAYBOOK[safeLang]
  };
}

export function encodeBridgeHash({ lang = "hi", tone = "exam-science", chips = [] } = {}) {
  const compiled = compileBridgeCard({ lang, tone, chips });
  const compact = JSON.stringify({ l: compiled.lang, t: compiled.tone, c: compiled.chips });
  return `#bridge=${encodeBase64Url(compact)}`;
}

export function decodeBridgeHash(hashStr) {
  if (typeof hashStr !== "string") return { ok: false, error: "invalid_type" };
  if (!hashStr.startsWith("#bridge=")) return { ok: false, error: "missing_prefix" };
  if (hashStr.length > 1024) return { ok: false, error: "payload_too_large" };

  const token = hashStr.slice("#bridge=".length);
  if (!/^[A-Za-z0-9_-]{4,1000}$/.test(token)) {
    return { ok: false, error: "invalid_encoding" };
  }

  let parsed;
  try {
    parsed = JSON.parse(decodeBase64Url(token));
  } catch {
    return { ok: false, error: "malformed_json" };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "invalid_shape" };
  }

  for (const key of Object.keys(parsed)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") {
      return { ok: false, error: "prototype_pollution_blocked" };
    }
    if (!["l", "t", "c"].includes(key)) {
      return { ok: false, error: "unexpected_key" };
    }
  }

  if (!ALLOWED_LANGS.has(parsed.l) || !ALLOWED_TONES.has(parsed.t) || !Array.isArray(parsed.c)) {
    return { ok: false, error: "enum_validation_failed" };
  }

  const validChips = parsed.c.filter((c) => typeof c === "string" && ALLOWED_CHIPS.has(c));
  if (validChips.length === 0 || validChips.length !== parsed.c.length) {
    return { ok: false, error: "invalid_chip_enum" };
  }

  const safeObj = Object.create(null);
  safeObj.lang = parsed.l;
  safeObj.tone = parsed.t;
  safeObj.chips = validChips;

  return { ok: true, card: compileBridgeCard(safeObj) };
}
