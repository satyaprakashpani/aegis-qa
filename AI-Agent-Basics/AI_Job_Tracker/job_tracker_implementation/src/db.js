import { openDB } from "idb";

const DATABASE_NAME = "jobpilot";
const DATABASE_VERSION = 1;
const STORE_NAME = "jobs";

const databasePromise = openDB(DATABASE_NAME, DATABASE_VERSION, {
  upgrade(database) {
    if (!database.objectStoreNames.contains(STORE_NAME)) {
      database.createObjectStore(STORE_NAME, { keyPath: "id" });
    }
  },
});

export async function getJobs() {
  return (await databasePromise).getAll(STORE_NAME);
}

export async function saveJob(job) {
  return (await databasePromise).put(STORE_NAME, job);
}

export async function saveJobs(jobs) {
  const database = await databasePromise;
  const transaction = database.transaction(STORE_NAME, "readwrite");
  await Promise.all([
    ...jobs.map((job) => transaction.store.put(job)),
    transaction.done,
  ]);
}

export async function deleteJob(id) {
  return (await databasePromise).delete(STORE_NAME, id);
}

export async function clearJobs() {
  return (await databasePromise).clear(STORE_NAME);
}
