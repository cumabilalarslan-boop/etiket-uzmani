/**
 * Mobil cihazlarda hafif dokunsal geri bildirim (haptic feedback).
 * Desteklemeyen tarayıcılarda (örn. iOS Safari / masaüstü) sessizce yok sayılır.
 */
export function triggerHaptic(durationMs = 15): void {
  if (typeof navigator === "undefined") return;
  try {
    if (typeof navigator.vibrate === "function") {
      navigator.vibrate(durationMs);
    }
  } catch {
    // sessizce geç
  }
}
