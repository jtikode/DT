type Listener = () => void;
const listeners = new Set<Listener>();

let cachedOnline = typeof navigator !== "undefined" ? navigator.onLine : true;

if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    cachedOnline = true;
    listeners.forEach((listener) => listener());
  });
  window.addEventListener("offline", () => {
    cachedOnline = false;
    listeners.forEach((listener) => listener());
  });
}

export function subscribeOnlineStatus(callback: Listener) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function getOnlineStatusSnapshot(): boolean {
  return cachedOnline;
}

export function getOnlineStatusServerSnapshot(): boolean {
  return true;
}
