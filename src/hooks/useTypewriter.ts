"use client";

import * as React from "react";

export function useTypewriter(text: string, enabled: boolean, cps = 55) {
  const [out, setOut] = React.useState(enabled ? "" : text);

  React.useEffect(() => {
    if (!enabled) {
      setOut(text);
      return;
    }
    setOut("");
    let i = 0;
    const stepMs = Math.max(8, Math.floor(1000 / cps));
    const t = window.setInterval(() => {
      i += 1;
      setOut(text.slice(0, i));
      if (i >= text.length) window.clearInterval(t);
    }, stepMs);
    return () => window.clearInterval(t);
  }, [text, enabled, cps]);

  return out;
}

