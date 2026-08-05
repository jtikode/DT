import { getPendingEntriesSnapshot, removePendingEntry, markPendingEntryError } from "@/lib/offlineQueue";

/** Replays every locally-queued entry against the server, in submission order. */
export async function syncPendingEntries(): Promise<{ synced: number; remaining: number }> {
  const entries = getPendingEntriesSnapshot();
  let synced = 0;

  for (const entry of entries) {
    try {
      const res = await fetch("/api/entries/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        removePendingEntry(entry.clientId);
        synced++;
      } else {
        markPendingEntryError(entry.clientId, data?.error ?? "Could not sync this entry.");
      }
    } catch {
      // Still offline (or the connection dropped mid-sync) — the rest of
      // the queue would fail the same way, so stop here. The next 'online'
      // event or manual retry picks up where this left off.
      break;
    }
  }

  return { synced, remaining: getPendingEntriesSnapshot().length };
}
