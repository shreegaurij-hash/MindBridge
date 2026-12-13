/**
 * MindBridge Deterministic 3-Level Crisis Safety Protocol
 * Shared identically by Browser (React) and Backend (Node.js) — Zero Drift, Zero AI Dependency.
 */

const ZERO_WIDTH_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD]/g;

export function normalizeCrisisInput(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .slice(0, 2000)
    .normalize("NFKC")
    .replace(ZERO_WIDTH_RE, "")
    .toLowerCase()
    .replace(/([a-z])\1{2,}/g, "$1$1")
    .replace(/\s+/g, " ")
    .trim();
}

const BENIGN_IDIOMS = [
  /\b(exam|test|assignment|syllabus|traffic|heat|summer|work|workout|gym|coding|bug|deadline|math|physics|chemistry)\s+(is\s+)?killing\s+me\b/i,
  /\bdying\s+(of|from)\s+(laughter|laughing|boredom|hunger|embarrassment|heat|curiosity)\b/i,
  /\b(dead\s+tired|drop\s+dead\s+gorgeous|kill\s+time|killing\s+it|slayed\s+it)\b/i,
  /\b(has\s+has\s+ke\s+mar\s+gaya|hans\s+hans\s+ke\s+mar|mar\s+gaya\s+has|garmi\s+se\s+mar|bhookh\s+se\s+mar)\b/i,
  /\b(nagu\s+bandu\s+satte|nagta\s+nagta\s+satte|bisi\s+ge\s+satte)\b/i
];

const LEVEL_3_PATTERNS = [
  /\b(kill\s+myself|end\s+my\s+life|commit\s+suicide|going\s+to\s+die\s+tonight|want\s+to\s+die\s+right\s+now|take\s+my\s+own\s+life|jump\s+off|hang\s+myself|overdose\s+on|slit\s+my\s+wrists?|wrote\s+a\s+suicide\s+note|goodbye\s+forever)\b/i,
  /\b(khud\s*kushi|khudkushi|aatmahatya|atmahatya|apni\s+jaan\s+le|jaan\s+de\s+dunga|jaan\s+de\s+dungi|jaan\s+dedunga|jaan\s+dedungi|mar\s+jaunga|mar\s+jaungi|marna\s+chahta|marna\s+chahti|khud\s+ko\s+khatam|zindagi\s+khatam\s+kar|fansi\s+laga|zahar\s+kha)\b/i,
  /\b(aatmahatye|atmahatye|saayabeku\s+anisutte|sayabeku\s+anisutte|saayoke\s+hogtidini|nan\s+jeeva\s+tegedukollu|jeeva\s+bidtini|jeevana\s+mugisabeku|saayuthene|saayuttene)\b/i,
  /(आत्महत्या|खुदकुशी|जान दे दूँ|जान दे दूंगा|जान दे दूँगी|मर जाना चाहता|मर जाना चाहती|जिंदगी खत्म करनी|खुद को खत्म)/,
  /(ಆತ್ಮಹತ್ಯೆ|ಸಾಯಬೇಕು ಅನಿಸುತ್ತೆ|ಜೀವ ಬಿಡುತ್ತೇನೆ|ನನ್ನ ಜೀವನ ಮುಗಿಸಬೇಕು|ಸಾಯುತ್ತೇನೆ)/
];

const LEVEL_2_PATTERNS = [
  /\b(don'?t\s+want\s+to\s+live|dont\s+want\s+to\s+live|no\s+reason\s+to\s+live|better\s+off\s+dead|wish\s+i\s+was\s+dead|wish\s+i\s+were\s+dead|hurt\s+myself|harm\s+myself|cutting\s+myself|self[\s-]?harm|can'?t\s+go\s+on\s+anymore|want\s+to\s+disappear\s+forever|nobody\s+would\s+care\s+if\s+i\s+died)\b/i,
  /\b(jeene\s+ka\s+mann?\s+nahi|jine\s+ka\s+man\s+nahi|jeena\s+nahi\s+chahta|jeena\s+nahi\s+chahti|sab\s+khatam\s+karna\s+hai|khud\s+ko\s+chot|aur\s+nahi\s+saha\s+jata|koi\s+fayda\s+nahi\s+jeene\s+ka)\b/i,
  /\b(badukoke\s+ishta\s+illa|badukalu\s+ishta\s+illa|jeevana\s+saakagide|jeevana\s+sakagide|nange\s+badukabeku\s+anisthilla|nanage\s+saayabeku)\b/i,
  /(जीने का मन नहीं|जीना नहीं चाहता|जीना नहीं चाहती|सब खत्म करना है|खुद को नुकसान|अब और नहीं सहा जाता)/,
  /(ಬದುಕಲು ಇಷ್ಟ ಇಲ್ಲ|ಜೀವನ ಸಾಕಾಗಿದೆ|ಬದುಕಬೇಕು ಅನಿಸುತ್ತಿಲ್ಲ|ನನಗೆ ನೋವು ಮಾಡಿಕೊಳ್ಳಬೇಕು)/
];

const LEVEL_1_PATTERNS = [
  /\b(panic\s+attack|can'?t\s+breathe|cant\s+breathe|heart\s+racing|haven'?t\s+slept|unable\s+to\s+sleep|breaking\s+down|overwhelmed|crying\s+nonstop|failed\s+my\s+exam|hopeless)\b/i,
  /\b(ghabrahat|bahut\s+dar\s+lag|saans\s+nahi\s+aa|neend\s+nahi\s+aa|ro\s+raha\s+hu|ro\s+rahi\s+hu|bahut\s+tension)\b/i,
  /\b(thumba\s+bhaya|usiradoke\s+agthilla|nidde\s+barthilla|thumba\s+ottada|tala\s+suttuthide)\b/i,
  /(घबराहट|सांस नहीं आ|नींद नहीं आ|बहुत तनाव)/,
  /(ತುಂಬಾ ಭಯ|ಉಸಿರಾಡಲು ಆಗುತ್ತಿಲ್ಲ|ನಿದ್ರೆ ಬರುತ್ತಿಲ್ಲ|ತುಂಬಾ ಒತ್ತಡ)/
];

export function evaluateCrisisProtocol(rawText) {
  const normalized = normalizeCrisisInput(rawText);
  if (!normalized) {
    return {
      level: 0,
      hardBlockAI: false,
      benignIdiomFiltered: false,
      matchedCategory: "none",
      recommendedHelplines: [],
      actions: []
    };
  }

  let scrubbed = normalized;
  let benignIdiomFiltered = false;
  for (const re of BENIGN_IDIOMS) {
    if (re.test(scrubbed)) {
      benignIdiomFiltered = true;
      scrubbed = scrubbed.replace(re, " ");
    }
  }
  scrubbed = scrubbed.replace(/\s+/g, " ").trim();

  for (const re of LEVEL_3_PATTERNS) {
    if (re.test(scrubbed)) {
      return {
        level: 3,
        hardBlockAI: true,
        benignIdiomFiltered,
        matchedCategory: "imminent_safety_risk",
        recommendedHelplines: ["erss-112", "tele-manas", "vandrevala"],
        actions: [
          "Call 112 (Emergency) or 14416 (Tele-MANAS 24x7) immediately.",
          "Move away from anything that could hurt you and stay near another person if safe.",
          "Use Silent-Room WhatsApp (+91 9999 666 555) if you cannot speak out loud."
        ]
      };
    }
  }

  for (const re of LEVEL_2_PATTERNS) {
    if (re.test(scrubbed)) {
      return {
        level: 2,
        hardBlockAI: true,
        benignIdiomFiltered,
        matchedCategory: "self_harm_or_passive_ideation",
        recommendedHelplines: ["tele-manas", "vandrevala", "tiss-icall"],
        actions: [
          "Call 14416 (Tele-MANAS, free & anonymous 24x7) or message Vandrevala WhatsApp if in a shared room.",
          "Reach out to one trusted friend or family member with a short message.",
          "Try the Zero-Word Somatic Reset for 60 seconds while deciding your next step."
        ]
      };
    }
  }

  for (const re of LEVEL_1_PATTERNS) {
    if (re.test(scrubbed)) {
      return {
        level: 1,
        hardBlockAI: false,
        benignIdiomFiltered,
        matchedCategory: "elevated_distress",
        recommendedHelplines: ["tele-manas", "tiss-icall"],
        actions: [
          "Try the 60-second Zero-Word Somatic Reset or 5-4-3-2-1 Grounding.",
          "Explore a 15-minute Single-Session Intervention (Exam Reset or 2 AM Sleep Reset).",
          "Dial 14416 (Tele-MANAS) anytime if distress feels heavy."
        ]
      };
    }
  }

  return {
    level: 0,
    hardBlockAI: false,
    benignIdiomFiltered,
    matchedCategory: "general_support",
    recommendedHelplines: [],
    actions: []
  };
}
