export function extractSalary(text) {
  const input = String(text ?? "");
  const inr = input.match(
    /(?:₹|INR\s*)(\s*([\d,.]+)\s*(?:-|–|to)\s*([\d,.]+)|\s*([\d,.]+))\s*(LPA|lakhs?(?:\s+per\s+annum)?)/i,
  );
  if (inr) {
    const values = [inr[2] ?? inr[4], inr[3]]
      .filter(Boolean)
      .map((value) => value.trim().replace(/,/g, ""));
    return `₹${values.join("-")} LPA`;
  }

  const usd = input.match(
    /\$\s*(?:(\d[\d,.]*)\s*(?:-|–|to)\s*(\d[\d,.]*)|(\d[\d,.]*))\s*(K|k)\b/,
  );
  if (usd) {
    const values = [usd[1] ?? usd[3], usd[2]]
      .filter(Boolean)
      .map((value) => value.replace(/,/g, ""));
    return `$${values.join("-")}K`;
  }
  return "";
}

export function extractLocation(text) {
  const match = String(text ?? "").match(
    /\b(?:location|based in|based at)\s*[:\-–]\s*([^\r\n;]+)/i,
  );
  return match?.[1]?.trim().replace(/[.,]\s*$/, "") ?? "";
}

export function extractJobDetails(text) {
  return {
    salary: extractSalary(text),
    location: extractLocation(text),
  };
}
