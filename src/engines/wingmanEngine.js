/**
 * 2 AM Wingman Bystander Co-Pilot & Family Caregiver Track Engine
 */
import { evaluateCrisisProtocol } from "./crisisProtocol.js";

const GUARDRAILS_DO_NOT_SAY = [
  "Do NOT guilt-trip ('Think about how much your parents spent on coaching/college').",
  "Do NOT dismiss ('Others have it worse' or 'Just sleep it off').",
  "Do NOT promise absolute secrecy if physical safety is at risk."
];

export function evaluateWingmanScenario({ situationChip = "venting", pastedMessage = "" } = {}) {
  const textEval = pastedMessage ? evaluateCrisisProtocol(pastedMessage) : { level: 0 };

  let tier = "heavy_venting";
  if (situationChip === "locked-room" || situationChip === "imminent-text" || textEval.level === 3) {
    tier = "imminent_danger";
  } else if (situationChip === "hopeless-text" || textEval.level === 2) {
    tier = "passive_hopelessness";
  }

  if (tier === "imminent_danger") {
    return {
      tier,
      hideCasualChatScripts: true,
      guardrails: GUARDRAILS_DO_NOT_SAY,
      immediateChecklist: [
        "Stay on the line or go physically to them (bring a friend/roommate—do not handle an acute emergency alone).",
        "Dial 112 (Emergency / Namma 112) or 14416 (Tele-MANAS) immediately on speakerphone.",
        "Alert a trusted nearby adult, hostel emergency contact, or family member right now."
      ],
      copyPasteReplies: {
        en: "I'm really glad you texted me. I'm staying right here with you—let's call 14416 together on speaker so neither of us has to figure this out alone.",
        hinglish: "Tu akela nahi hai, main abhi tere saath hoon. Chal hum dono milke 14416 pe speaker par call karte hain, bas 2 minute ruk.",
        kanglish: "Neenu obbane illa, naanu eega ninna jothe iddini. Baa ibbaru seri speaker nalli 14416 ge call madona."
      }
    };
  }

  if (tier === "passive_hopelessness") {
    return {
      tier,
      hideCasualChatScripts: false,
      guardrails: GUARDRAILS_DO_NOT_SAY,
      immediateChecklist: [
        "Acknowledge their pain directly without rushing to fix their exams/career.",
        "Ask gently: 'Are you physically safe in your room right now?'",
        "Offer a warm 3-way handoff: 'Want me to dial 14416 on speaker and say the first sentence for you?'"
      ],
      copyPasteReplies: {
        en: "That sounds unbearably heavy, and you don't have to carry it silently tonight. Are you safe right now? I can call 14416 with you on speaker if you want.",
        hinglish: "Yeh bahut heavy lag raha hai yaar, aur tujhe akele nahi jhelna hai. Tu abhi safe hai na? Chahe toh main 14416 call karke pehli line bol doon?",
        kanglish: "Idhu tumba kashta anistide antha gotthu. Neenu eega safe agidya? Bekadre naane 14416 ge call madi modala maathu helthini."
      }
    };
  }

  return {
    tier,
    hideCasualChatScripts: false,
    guardrails: GUARDRAILS_DO_NOT_SAY,
    immediateChecklist: [
      "Listen for 5 minutes without lecturing or comparing scores.",
      "Ask: 'Do you want to vent right now, or do you want help sorting out one small next step?'",
      "Share MindBridge's Zero-Word Somatic Reset or 14416 Simulator if they feel panicky."
    ],
    copyPasteReplies: {
      en: "I'm here and not judging you at all. Do you just want to vent for 10 minutes, or should we grab water and breathe together?",
      hinglish: "Main sun raha hoon, koi lecture nahi dunga. Bas vent karna hai ya thoda paani pi ke saath mein break lein?",
      kanglish: "Naanu kelthidini, yaava lecture illa. Sumne mathadbeka athva swalp neeru kudidu relax agona?"
    }
  };
}

export const CAREGIVER_TRACK = {
  redFlags: [
    "Sudden multi-week sleep disruption or waking exhausted every morning",
    "Withdrawing from meals, hobbies, or talking after mock tests / setbacks",
    "Physical complaints (headaches, stomach pain, chest tightness) with normal medical reports"
  ],
  scripts: {
    en: "I've noticed you've been carrying a lot of pressure and haven't been sleeping well. You're not in trouble—I care about your health more than any exam. Would you like to talk, or call 14416 privately?",
    hi: "मैंने देखा है कि तुम पर बहुत दबाव है और नींद भी ठीक से नहीं आ रही। मैं नाराज़ नहीं हूँ—मेरे लिए किसी भी परीक्षा से ज़्यादा तुम्हारी सेहत ज़रूरी है। क्या हम शांत बैठकर बात करें या 14416 पर सलाह लें?",
    kn: "ನೀನು ತುಂಬಾ ಒತ್ತಡದಲ್ಲಿದ್ದೀಯಾ ಮತ್ತು ಸರಿಯಾಗಿ ನಿದ್ರೆ ಮಾಡುತ್ತಿಲ್ಲ ಎಂದು ನನಗೆ ಗೊತ್ತಾಗುತ್ತಿದೆ. ನನಗೆ ಕೋಪವಿಲ್ಲ—ಯಾವುದೇ ಪರೀಕ್ಷೆಗಿಂತ ನಿನ್ನ ಆರೋಗ್ಯವೇ ಮುಖ್ಯ. ನಾವು ಶಾಂತವಾಗಿ ಮಾತನಾಡೋಣವೇ ಅಥವಾ 14416 ರ ಸಲಹೆ ಪಡೆಯೋಣವೇ?"
  }
};
