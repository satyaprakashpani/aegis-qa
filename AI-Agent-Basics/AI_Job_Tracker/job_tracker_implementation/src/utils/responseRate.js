const RESPONSE_STATUSES = new Set(["Interview", "Offer", "Rejected"]);

export function calculateResponseRate(jobs) {
  const submittedCount = jobs.filter((job) => job.status !== "Wishlist").length;
  const responseCount = jobs.filter((job) => RESPONSE_STATUSES.has(job.status)).length;
  return submittedCount ? Math.round((responseCount / submittedCount) * 100) : 0;
}
