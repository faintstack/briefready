import { useEffect, useRef, useState } from "react";

export function useCheck() {
  const pending = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => () => pending.current?.abort(), []);
  async function check<T>(
    url: string,
    body: unknown,
    accept: (value: T) => void,
    offline?: () => void,
  ) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (response.status >= 500 && offline) {
        offline();
        return;
      }
      const data = await response.json();
      if (!response.ok) setNotice(data.error || "Check failed. Try again.");
      else accept(data);
    } catch {
      if (controller.signal.aborted)
        setNotice("Check cancelled. Nothing changed.");
      else if (offline) offline();
      else setNotice("Could not finish the check. Your brief is unchanged.");
    } finally {
      pending.current = null;
      setBusy(false);
    }
  }
  return {
    busy,
    notice,
    setNotice,
    check,
    cancel: () => pending.current?.abort(),
  };
}
