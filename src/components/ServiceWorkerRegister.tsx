"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Installability/offline caching is a progressive enhancement — if
      // registration fails (unsupported browser, blocked, etc.) the app
      // still works fully online.
    });
  }, []);

  return null;
}
