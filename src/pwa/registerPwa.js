/**
 * Safe Service Worker Registration Wrapper
 * Never throws in dev, private-browsing, or non-PWA environments.
 */
export async function registerMindBridgePwa({ onOfflineReady, onNeedRefresh } = {}) {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return { registered: false, reason: "unsupported" };
  }
  try {
    const mod = await import("virtual:pwa-register");
    const updateSW = mod.registerSW({
      immediate: true,
      onOfflineReady() {
        onOfflineReady?.();
      },
      onNeedRefresh() {
        onNeedRefresh?.(updateSW);
      }
    });
    return { registered: true, updateSW };
  } catch {
    return { registered: false, reason: "virtual_module_not_active" };
  }
}
