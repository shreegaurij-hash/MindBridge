/**
 * Offline-First Regional Audio Player Engine (Atmiyata / WHO DWM Audio-First Model)
 */

export async function playRegionalClip({ clip, lang = "en", onCaption, onEnd } = {}) {
  const safeLang = ["en", "hi", "kn"].includes(lang) ? lang : "en";
  const caption = clip?.fallbackCaption?.[safeLang] || clip?.fallbackCaption?.en || "";
  onCaption?.(caption);

  const src = clip?.files?.[safeLang];
  if (typeof Audio !== "undefined" && src) {
    try {
      const audio = new Audio(src);
      audio.preload = "auto";
      await audio.play();
      audio.onended = () => onEnd?.({ source: "recorded-audio" });
      return {
        source: "recorded-audio",
        stop: () => {
          audio.pause();
          audio.currentTime = 0;
        }
      };
    } catch {
      // Fall through to speechSynthesis
    }
  }

  if (typeof window !== "undefined" && "speechSynthesis" in window && caption) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(caption);
      utter.lang = safeLang === "hi" ? "hi-IN" : safeLang === "kn" ? "kn-IN" : "en-IN";
      utter.rate = 0.92;
      utter.onend = () => onEnd?.({ source: "speech-synthesis" });
      window.speechSynthesis.speak(utter);
      return {
        source: "speech-synthesis",
        stop: () => window.speechSynthesis.cancel()
      };
    } catch {
      // Fall back to visual caption only
    }
  }

  onEnd?.({ source: "caption-only" });
  return { source: "caption-only", stop: () => {} };
}
