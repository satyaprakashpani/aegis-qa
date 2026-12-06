import assert from "node:assert/strict";
import test from "node:test";
import { calculateResponseRate } from "./responseRate.js";

test("does not count Follow-up as a response", () => {
  const jobs = [
    { status: "Wishlist" },
    { status: "Applied" },
    { status: "Applied" },
    { status: "Applied" },
    { status: "Follow-up" },
    { status: "Interview" },
    { status: "Interview" },
    { status: "Offer" },
    { status: "Rejected" },
  ];

  assert.equal(calculateResponseRate(jobs), 50);
});

test("returns zero when no applications were submitted", () => {
  assert.equal(calculateResponseRate([{ status: "Wishlist" }]), 0);
});
