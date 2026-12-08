/** A tiny tap of haptics on phones that support it (Android). Silently does nothing elsewhere. */
export function haptic(ms = 12): void {
  try {
    navigator.vibrate?.(ms)
  } catch {
    // Not supported; ignore.
  }
}

export function hapticSuccess(): void {
  try {
    navigator.vibrate?.([12, 40, 18])
  } catch {
    // Not supported; ignore.
  }
}
