import assert from "node:assert/strict";
import test from "node:test";
import { extractJobDetails } from "./jdDetails.js";

test("extracts Indian and US salary ranges and labeled locations", () => {
  assert.deepEqual(
    extractJobDetails(
      "Compensation: ₹25-30 LPA\nLocation: Bengaluru, India\nAlso $150-180K",
    ),
    { salary: "₹25-30 LPA", location: "Bengaluru, India" },
  );
  assert.deepEqual(
    extractJobDetails("Salary: $150-180K\nBased in: Seattle, WA"),
    { salary: "$150-180K", location: "Seattle, WA" },
  );
});
