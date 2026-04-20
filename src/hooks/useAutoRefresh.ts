import { useEffect } from "react";

export function useAutoRefresh(callback: () => void, enabled = true, ms = 5 * 60 * 1000) {
  useEffect(() => {
    if (!enabled) return;

    const handle = setInterval(callback, ms);
    return () => clearInterval(handle);
  }, [callback, enabled, ms]);
}
