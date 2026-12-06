import { openDB } from "idb";

const DATABASE_NAME = "jobpilot";
const DATABASE_VERSION = 2;
const STORE_NAME = "jobs";
const RESUME_STORE_NAME = "resumes";

const databasePromise = openDB(DATABASE_NAME, DATABASE_VERSION, {
  upgrade(database) {
    if (!database.objectStoreNames.contains(STORE_NAME)) {
      database.createObjectStore(STORE_NAME, { keyPath: "id" });
    }
    if (!database.objectStoreNames.contains(RESUME_STORE_NAME)) {
      database.createObjectStore(RESUME_STORE_NAME, { keyPath: "name" });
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

export async function getResumes() {
  return (await databasePromise).getAll(RESUME_STORE_NAME);
}

export async function saveResume(resume) {
  return (await databasePromise).put(RESUME_STORE_NAME, resume);
}

export async function saveJobsAndResumes(jobs, resumes) {
  const database = await databasePromise;
  const transaction = database.transaction(
    [STORE_NAME, RESUME_STORE_NAME],
    "readwrite",
  );
  const jobsStore = transaction.objectStore(STORE_NAME);
  const resumesStore = transaction.objectStore(RESUME_STORE_NAME);
  await Promise.all([
    ...jobs.map((job) => jobsStore.put(job)),
    ...resumes.map((resume) => resumesStore.put(resume)),
    transaction.done,
  ]);
}

export async function deleteJob(id) {
  return (await databasePromise).delete(STORE_NAME, id);
}

export async function clearJobs() {
  return (await databasePromise).clear(STORE_NAME);
}
