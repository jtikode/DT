export interface PendingEntry {
  clientId: string;
  queuedAt: number;
  clinicId: string;
  doctorId: string;
  patientName: string;
  phone?: string;
  paymentType: "CASH" | "GPAY" | "CREDIT";
  procedures: string[];
  amount: number;
  remark?: string;
  lastError?: string;
}

const STORAGE_KEY = "medpilot:pending-entries";

type Listener = () => void;
const listeners = new Set<Listener>();

// getSnapshot must return the same reference between calls unless the data
// actually changed (mirrors the LiveClock pattern) — recreating the array
// from localStorage on every read would trip React's "getSnapshot should be
// cached" loop-detection in useSyncExternalStore.
let cachedEntries: PendingEntry[] = readFromStorage();

function readFromStorage(): PendingEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PendingEntry[]) : [];
  } catch {
    return [];
  }
}

function persist(entries: PendingEntry[]) {
  cachedEntries = entries;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Storage unavailable (private browsing, quota exceeded) — the queue
      // still works for this page session via the in-memory cache; it just
      // won't survive a reload.
    }
  }
  listeners.forEach((listener) => listener());
}

export function subscribePendingEntries(callback: Listener) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function getPendingEntriesSnapshot(): PendingEntry[] {
  return cachedEntries;
}

export function getPendingEntriesServerSnapshot(): PendingEntry[] {
  return [];
}

export function queueEntry(entry: Omit<PendingEntry, "clientId" | "queuedAt">): PendingEntry {
  const pending: PendingEntry = { ...entry, clientId: crypto.randomUUID(), queuedAt: Date.now() };
  persist([...cachedEntries, pending]);
  return pending;
}

export function removePendingEntry(clientId: string) {
  persist(cachedEntries.filter((e) => e.clientId !== clientId));
}

export function markPendingEntryError(clientId: string, error: string) {
  persist(cachedEntries.map((e) => (e.clientId === clientId ? { ...e, lastError: error } : e)));
}
