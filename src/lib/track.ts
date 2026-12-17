// Client helper — kirim event analytics first-party (tanpa cookie).
export type TrackKind = "pageview" | "outbound" | "terminal" | "search";

export function track(kind: TrackKind, key: string) {
  if (typeof window === "undefined") return;
  try {
    const body = JSON.stringify({ kind, key: key.slice(0, 200) });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/track", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true });
    }
  } catch {
    /* analytics tidak boleh mengganggu UX */
  }
}
