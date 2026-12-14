/** Stable anonymous id for multiplayer identity across reconnects / strategies. */
const KEY = "xishan-player-uid";

export function getPlayerUid(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = window.localStorage.getItem(KEY);
    if (existing && existing.length >= 8) return existing;
    const uid =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID().replace(/-/g, "").slice(0, 16)
        : `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(KEY, uid);
    return uid;
  } catch {
    return `u${Date.now().toString(36)}`;
  }
}
