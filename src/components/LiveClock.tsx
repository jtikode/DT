"use client";

import { useSyncExternalStore } from "react";

// getSnapshot must return a cached, stable value between ticks — recomputing
// Date.now() on every call (rather than only when the interval actually
// fires) trips React's "getSnapshot should be cached" loop-detection.
let cachedNowMs = Date.now();

function subscribe(callback: () => void) {
  const interval = setInterval(() => {
    cachedNowMs = Date.now();
    callback();
  }, 1000);
  return () => clearInterval(interval);
}

function getSnapshot() {
  return cachedNowMs;
}

// Server has no notion of "now" for this display-only clock — render a
// placeholder until the client mounts and takes over via the subscription.
function getServerSnapshot() {
  return null;
}

// Display-only — never submitted with the form. The actual entry timestamp
// is always assigned server-side via Prisma's @default(now()), so there is
// no way to tamper with it via this clock.
export function LiveClock() {
  const nowMs = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (nowMs === null) return <p className="text-sm text-slate-500">&nbsp;</p>;

  const now = new Date(nowMs);
  return (
    <p className="text-sm text-slate-500">
      {now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      {" · "}
      {now.toLocaleTimeString()}
    </p>
  );
}
