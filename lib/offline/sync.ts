import { offlineDb } from "./db";

export async function syncPendingAttempts() {
  if (typeof navigator !== "undefined" && !navigator.onLine) return { synced: 0, remaining: await offlineDb.pendingAttempts.count() };
  const queued = await offlineDb.pendingAttempts.orderBy("createdAt").limit(50).toArray();
  if (queued.length === 0) return { synced: 0, remaining: 0 };

  const response = await fetch("/api/attempts/batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ attempts: queued }),
  });
  if (!response.ok) throw new Error("Attempt sync failed. Your answers remain saved on this device.");
  const payload: { results: { clientAttemptId: string; synced: boolean }[] } = await response.json();
  const completed = payload.results.filter((item) => item.synced).map((item) => item.clientAttemptId);
  await offlineDb.pendingAttempts.bulkDelete(completed);
  return { synced: completed.length, remaining: await offlineDb.pendingAttempts.count() };
}
