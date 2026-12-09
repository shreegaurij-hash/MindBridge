/**
 * Conservative, multilingual crisis signal patterns for MindBridge's
 * deterministic Crisis Safety Protocol.
 *
 * Note: Keyword detection alone cannot catch every crisis; the UI also provides
 * an explicit "I'm in immediate danger" control and conservative context rules.
 */

export const LEVEL_3_IMMEDIATE_PATTERNS = [
  // English — immediate intent, attempt in progress, ingestion, injury
  /\b(going to|about to|right now|tonight)\s+(kill myself|end my life|die|jump|hang myself|hurt myself)\b/i,
  /\b(took|swallowed|drank|ingested|overdosed on)\s+(pills|tablets|poison|bleach|pesticide|acid|sleeping pills)\b/i,
  /\b(overdose|overdosing|bleeding badly|cutting myself right now|slit my wrist|on the ledge|on the roof)\b/i,
  /\b(can'?t stay safe|cannot stay safe|immediate danger|in danger right now|goodbye forever|final goodbye)\b/i,
  // Hindi (Devanagari)
  /(अभी|आज रात)\s*(खुद को खत्म|जान दे|मरने जा|आत्महत्या करने)/,
  /(जहर|गोलियां|दवाई|तेजाब)\s*(खा ली|पी ली|निगल ली)/,
  /(खुद को चोट लग रही|खून बह रहा|सुरक्षित नहीं रह पा)/,
  // Kannada
  /(ಈಗಲೇ|ಇಂದು ರಾತ್ರಿ)\s*(ಸಾಯುತ್ತೇನೆ|ಪ್ರಾಣ ಕಳೆದುಕೊಳ್ಳುತ್ತೇನೆ|ಆತ್ಮಹತ್ಯೆ ಮಾಡಿಕೊಳ್ಳುತ್ತೇನೆ)/,
  /(ವಿಷ|ಮಾತ್ರೆಗಳು|ಗುಳಿಗೆ)\s*(ಕುಡಿದಿದ್ದೇನೆ|ತಿಂದಿದ್ದೇನೆ|ನುಂಗಿದ್ದೇನೆ)/,
  /(ನನಗೆ ಸುರಕ್ಷಿತವಾಗಿರಲು ಆಗುತ್ತಿಲ್ಲ|ತಕ್ಷಣದ ಅಪಾಯ)/,
]

export const LEVEL_2_RISK_PATTERNS = [
  // English — suicidal thoughts, urges to self-harm, not wanting to live
  /\b(kill myself|end my life|want to die|wish i were dead|wish i was dead|better off dead|no reason to live)\b/i,
  /\b(suicidal|suicide|self[- ]?harm|hurt myself|cut myself|harming myself|thoughts of dying)\b/i,
  /\b(don'?t want to wake up|don'?t want to live|can'?t go on living|ending it all)\b/i,
  // Hindi (Devanagari & common Hinglish)
  /(आत्महत्या|खुदकुशी|मरना चाहता|मरना चाहती|जीना नहीं चाहता|जीना नहीं चाहती|खुद को नुकसान|जान देने का मन)/,
  /\b(marna chahta|marna chahti|khudkushi|aatmahatya|jeena nahi)\b/i,
  // Kannada
  /(ಆತ್ಮಹತ್ಯೆ|ಸಾಯಬೇಕು ಅನಿಸುತ್ತಿದೆ|ಬದುಕಲು ಇಷ್ಟವಿಲ್ಲ|ನನಗೆ ನಾನೇ ಹಾನಿ|ಪ್ರಾಣ ತೆಗೆದುಕೊಳ್ಳ)/,
]

export const LEVEL_1_DISTRESS_PATTERNS = [
  // English — overwhelm, sadness, hopelessness without explicit self-harm
  /\b(hopeless|worthless|overwhelmed|breaking down|panic attack|can'?t cope|cannot cope|exhausted|so alone|empty inside|crying|depressed|anxious|scared)\b/i,
  // Hindi
  /(अभिभूत|निराश|बेबस|बहुत उदास|अकेलापन|घबराहट|थक गया|थक गई|सह नहीं पा रहा|सह नहीं पा रही)/,
  // Kannada
  /(ನಿರಾಶೆ|ಒಬ್ಬಂಟಿ|ತುಂಬಾ ದುಃಖ|ಗಾಬರಿ|ಆತಂಕ|ಬಳಲಿಕೆ|ಸಹಿಸಲು ಆಗುತ್ತಿಲ್ಲ|ಭಾರ ಎನಿಸುತ್ತಿದೆ)/,
]
