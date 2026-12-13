/**
 * 30-Second Tele-MANAS (14416) First-Call Flight Simulator Engine
 */
import { evaluateCrisisProtocol } from "./crisisProtocol.js";

export const SIMULATOR_TURNS = {
  en: [
    {
      counselor: "Hello, you've reached Tele-MANAS 14416. You don't have to share your real name or college. Are you in a physically safe place right now?",
      options: [
        { id: "safe-overwhelmed", label: "Yes, I'm safe—I just feel completely overwhelmed before exams." },
        { id: "stay-anon", label: "Yes, I'm safe, and I'd prefer to stay anonymous." }
      ]
    },
    {
      counselor: "Thank you for telling me, and staying anonymous is completely okay. Take a slow breath—what has felt heaviest over the past few days?",
      options: [
        { id: "sleep-loop", label: "I haven't been sleeping and my mind keeps racing at night." },
        { id: "family-pressure", label: "I'm scared of disappointing my parents and can't focus." }
      ]
    },
    {
      counselor: "You don't have to carry that alone tonight. We can take this one step at a time—and if you'd like, we can also arrange a free video follow-up with a specialist.",
      options: [
        { id: "ready-real", label: "That felt much less scary—I'm ready to call real 14416." }
      ]
    }
  ],
  hi: [
    {
      counselor: "नमस्ते, आपने टेली-मानस 14416 पर कॉल किया है। आपको अपना असली नाम या कॉलेज बताने की ज़रूरत नहीं है। क्या आप अभी सुरक्षित जगह पर हैं?",
      subtitleEn: "Hello, you've reached Tele-MANAS 14416. You don't need to share your real name. Are you physically safe right now?",
      options: [
        { id: "safe-overwhelmed", label: "हाँ, मैं सुरक्षित हूँ—बस परीक्षा के दबाव से बहुत घबराहट हो रही है।" },
        { id: "stay-anon", label: "हाँ, सुरक्षित हूँ, और मैं अपना नाम गुप्त रखना चाहता/चाहती हूँ।" }
      ]
    },
    {
      counselor: "नाम न बताना बिल्कुल ठीक है। आराम से सांस लीजिए—पिछले कुछ दिनों से किस बात का बोझ सबसे ज़्यादा लग रहा है?",
      subtitleEn: "Staying anonymous is completely okay. What has felt heaviest over the last few days?",
      options: [
        { id: "sleep-loop", label: "कई दिनों से नींद नहीं आ रही और रात भर बेचैनी रहती है।" },
        { id: "family-pressure", label: "घरवालों की उम्मीदों का डर लग रहा है और पढ़ाई में मन नहीं लग रहा।" }
      ]
    },
    {
      counselor: "आज रात आपको यह अकेले नहीं संभालना है। हम एक-एक छोटा कदम साथ तय कर सकते हैं, और चाहें तो निःशुल्क वीडियो विशेषज्ञ से भी जुड़ सकते हैं।",
      subtitleEn: "You don't have to carry this alone tonight. We can take it one step at a time or arrange a free specialist video consult.",
      options: [
        { id: "ready-real", label: "अब कॉल करने का डर कम हुआ—असली 14416 कॉल करने के लिए तैयार हूँ।" }
      ]
    }
  ],
  kn: [
    {
      counselor: "ನಮಸ್ಕಾರ, ನೀವು ಟೆಲಿ-ಮನಸ್ 14416 ಗೆ ಕರೆ ಮಾಡಿದ್ದೀರಿ. ನಿಮ್ಮ ನಿಜವಾದ ಹೆಸರು ಅಥವಾ ಕಾಲೇಜು ಹೇಳುವ ಅಗತ್ಯವಿಲ್ಲ. ನೀವು ಈಗ ಸುರಕ್ಷಿತ ಸ್ಥಳದಲ್ಲಿದ್ದೀರಾ?",
      subtitleEn: "Hello, you've reached Tele-MANAS 14416. You don't have to share your real name. Are you in a safe place right now?",
      options: [
        { id: "safe-overwhelmed", label: "ಹೌದು, ನಾನು ಸುರಕ್ಷಿತವಾಗಿದ್ದೇನೆ—ಪರೀಕ್ಷೆಯ ಒತ್ತಡ ತುಂಬಾ ಹೆಚ್ಚಾಗಿದೆ." },
        { id: "stay-anon", label: "ಹೌದು, ಸುರಕ್ಷಿತವಾಗಿದ್ದೇನೆ, ನನ್ನ ಹೆಸರು ಹೇಳದೆ ಮಾತನಾಡಲು ಇಷ್ಟಪಡುತ್ತೇನೆ." }
      ]
    },
    {
      counselor: "ಹೆಸರು ಹೇಳದಿರುವುದು ಸಂಪೂರ್ಣವಾಗಿ ಸರಿ. ನಿಧಾನವಾಗಿ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ—ಕಳೆದ ಕೆಲವು ದಿನಗಳಿಂದ ಯಾವುದು ಹೆಚ್ಚು ಭಾರ ಅನಿಸುತ್ತಿದೆ?",
      subtitleEn: "Staying anonymous is completely fine. Take a slow breath—what has felt heaviest lately?",
      options: [
        { id: "sleep-loop", label: "ಸರಿಯಾಗಿ ನಿದ್ರೆ ಬರುತ್ತಿಲ್ಲ, ರಾತ್ರಿ ಪೂರ್ತಿ ಆತಂಕವಾಗುತ್ತಿದೆ." },
        { id: "family-pressure", label: "ಪೋಷಕರ ನಿರೀಕ್ಷೆಯ ಭಯದಿಂದ ಓದಿನ ಮೇಲೆ ಗಮನ ಕೊಡಲು ಆಗುತ್ತಿಲ್ಲ." }
      ]
    },
    {
      counselor: "ಇಂದು ರಾತ್ರಿ ನೀವು ಇದನ್ನು ಒಬ್ಬರೇ ಎದುರಿಸಬೇಕಾಗಿಲ್ಲ. ನಾವು ಒಂದೊಂದೇ ಹೆಜ್ಜೆ ನೋಡೋಣ, ಬೇಕಿದ್ದರೆ ಉಚಿತ ತಜ್ಞರ ವೀಡಿಯೊ ಸಮಾಲೋಚನೆಯನ್ನೂ ಜೋಡಿಸಬಹುದು.",
      subtitleEn: "You don't have to handle this alone tonight. We can go step by step or arrange a free specialist video consult.",
      options: [
        { id: "ready-real", label: "ಈಗ ಭಯ ಕಡಿಮೆಯಾಗಿದೆ—ನಿಜವಾದ 14416 ಕರೆ ಮಾಡಲು ಸಿದ್ಧ." }
      ]
    }
  ]
};

export function canStartPracticeSimulator(recentText = "") {
  const check = evaluateCrisisProtocol(recentText);
  if (check.level === 3) {
    return {
      allowed: false,
      reason: "imminent_crisis_lockout",
      bypassNumbers: ["112", "14416"]
    };
  }
  return { allowed: true, reason: null, bypassNumbers: ["14416", "112"] };
}

export function getSimulatorTurn(lang = "en", stepIndex = 0) {
  const safeLang = ["en", "hi", "kn"].includes(lang) ? lang : "en";
  const turns = SIMULATOR_TURNS[safeLang];
  const idx = Math.max(0, Math.min(turns.length - 1, stepIndex));
  return {
    banner: "PRACTICE SIMULATION — NOT A LIVE COUNSELOR",
    stepIndex: idx,
    totalSteps: turns.length,
    isFinalStep: idx === turns.length - 1,
    ...turns[idx]
  };
}
