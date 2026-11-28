interface TotalableEntry {
  paymentType: string;
  amount: unknown;
  creditSettledAt: Date | null;
}

/**
 * Totals for a filtered set of entries. Corrections are negative rows, so a
 * plain sum nets them out. Credit is never part of "collected" (same rule as
 * every dashboard) and is split into still-pending and already-received.
 * Summed in paise so decimals can't drift.
 */
export function summarizeEntries(entries: TotalableEntry[]) {
  let cash = 0;
  let gpay = 0;
  let creditPending = 0;
  let creditReceived = 0;

  for (const entry of entries) {
    const paise = Math.round(Number(entry.amount) * 100);
    if (entry.paymentType === "CASH") cash += paise;
    else if (entry.paymentType === "GPAY") gpay += paise;
    else if (entry.paymentType === "CREDIT") {
      if (entry.creditSettledAt) creditReceived += paise;
      else creditPending += paise;
    }
  }

  return {
    cash: cash / 100,
    gpay: gpay / 100,
    collected: (cash + gpay) / 100,
    creditPending: creditPending / 100,
    creditReceived: creditReceived / 100,
  };
}
