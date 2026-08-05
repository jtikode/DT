"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  subscribePendingEntries,
  getPendingEntriesSnapshot,
  getPendingEntriesServerSnapshot,
} from "@/lib/offlineQueue";
import { subscribeOnlineStatus, getOnlineStatusSnapshot, getOnlineStatusServerSnapshot } from "@/lib/onlineStatus";
import { syncPendingEntries } from "@/lib/syncPendingEntries";

export function PendingSyncBanner() {
  const router = useRouter();
  const pending = useSyncExternalStore(
    subscribePendingEntries,
    getPendingEntriesSnapshot,
    getPendingEntriesServerSnapshot,
  );
  const online = useSyncExternalStore(subscribeOnlineStatus, getOnlineStatusSnapshot, getOnlineStatusServerSnapshot);
  const [syncing, setSyncing] = useState(false);

  const runSync = useCallback(async () => {
    setSyncing(true);
    try {
      const { synced } = await syncPendingEntries();
      // Newly-synced entries won't show in "Recent Entries" (server-rendered)
      // until the RSC tree refreshes — a plain fetch-based sync doesn't
      // trigger that automatically the way a Server Action would.
      if (synced > 0) router.refresh();
    } finally {
      setSyncing(false);
    }
  }, [router]);

  // Auto-retry whenever connectivity returns (or on first mount) while
  // entries are still queued — an imperative network call, not something
  // derivable at render time, so this belongs in an effect. Deferred via
  // queueMicrotask so the resulting setSyncing(true) isn't called
  // synchronously from the effect body itself.
  useEffect(() => {
    if (online && pending.length > 0 && !syncing) {
      queueMicrotask(() => {
        runSync();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, pending.length]);

  if (!online) {
    return (
      <div className="border-b border-amber-300 bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-800">
        You&apos;re offline — entries you submit will be saved on this device and synced automatically once you&apos;re
        back online.
        {pending.length > 0 && ` (${pending.length} waiting)`}
      </div>
    );
  }

  if (pending.length > 0) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3 border-b border-teal-200 bg-teal-50 px-4 py-2 text-center text-sm font-semibold text-teal-800">
        <span>
          {pending.length} {pending.length === 1 ? "entry" : "entries"} pending sync
        </span>
        <button type="button" onClick={runSync} disabled={syncing} className="underline disabled:opacity-50">
          {syncing ? "Syncing..." : "Sync now"}
        </button>
      </div>
    );
  }

  return null;
}
