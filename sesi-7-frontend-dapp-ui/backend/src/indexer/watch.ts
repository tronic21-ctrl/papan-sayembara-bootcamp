// indexer/watch.ts = pantau event baru real-time (manual getLogs polling)
// Diganti dari client.watchEvent (filter-based) karena RPC fallback/load-balanced
// bikin filter "hilang" di antara request → Too Many Requests. Pola getLogs manual
// ini sama seperti yang sudah dipakai backfill.ts, terbukti stabil.

import { client } from "../lib/chain";
import { knownEscrows } from "../lib/db";
import { getEscrowLogs, getFactoryLogs, handleBountyCreated, handleEscrowLog, sleep } from "./handlers";

const POLL_MS = 20000; // jeda antar-poll, aman untuk RPC gratis

export const watch = () => {
  console.log("👀 polling jalan tiap %dms", POLL_MS);

  let cursor: bigint | null = null;

  const tick = async () => {
    try {
      const latest = await client.getBlockNumber();
      if (cursor === null) {
        cursor = latest; // mulai dari block sekarang, riwayat lama sudah ditangani backfill
        return;
      }
      if (latest <= cursor) return;

      const from = cursor + 1n;
      const to = latest;

      (await getFactoryLogs(from, to)).forEach(handleBountyCreated);

      const escrows = knownEscrows();
      if (escrows.length) {
        (await getEscrowLogs(escrows, from, to)).forEach(handleEscrowLog);
      }

      cursor = to;
    } catch (e) {
      console.error("⚠️ watch poll gagal:", e);
    }
  };

  (async () => {
    while (true) {
      await tick();
      await sleep(POLL_MS);
    }
  })();
};