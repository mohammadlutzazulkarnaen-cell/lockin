import { useEffect } from "react";

/** Keeps the screen awake while a session is running, when the browser supports it. */
export function useWakeLock(active) {
  useEffect(() => {
    if (!active) return;

    let sentinel = null;
    let cancelled = false;

    const acquire = async () => {
      if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (cancelled) {
          lock.release().catch(() => {});
          return;
        }
        sentinel = lock;
        lock.addEventListener("release", () => {
          if (sentinel === lock) sentinel = null;
        });
      } catch {
        /* not supported or denied by the browser */
      }
    };

    acquire();

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && !sentinel) acquire();
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibility);
      if (sentinel) sentinel.release().catch(() => {});
      sentinel = null;
    };
  }, [active]);
}
