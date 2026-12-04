export const SOURCE_OPTIONS = [
  "LinkedIn",
  "Naukri",
  "Indeed",
  "Wellfound",
  "Instahyre",
  "Company site",
  "Referral",
  "Recruiter email",
  "Other",
];

const HOST_SOURCES = [
  [/linkedin\.com$/i, "LinkedIn"],
  [/naukri\.com$/i, "Naukri"],
  [/indeed\.[a-z.]+$/i, "Indeed"],
  [/wellfound\.com$/i, "Wellfound"],
  [/instahyre\.com$/i, "Instahyre"],
];

export function detectSource(value) {
  if (typeof value !== "string" || !/^https?:\/\//i.test(value.trim())) {
    return null;
  }

  try {
    const hostname = new URL(value.trim()).hostname.replace(/^www\./i, "");
    return HOST_SOURCES.find(([pattern]) => pattern.test(hostname))?.[1] ?? "Other";
  } catch {
    return null;
  }
}
