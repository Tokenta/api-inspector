import test from "node:test";
import assert from "node:assert/strict";

import { computeTrustScore } from "../dist/scoring.js";

function check(id, status) {
  return { id, label: id, status };
}

test("awards a verified verdict when every evidence check passes", () => {
  const result = computeTrustScore({
    checks: [
      check("reachability", "pass"),
      check("auth", "pass"),
      check("fingerprint", "pass"),
      check("context", "pass"),
      check("latency", "pass"),
      check("rate-limit", "pass"),
    ],
    matchGrade: "exact",
    fingerprintConfidence: 100,
    fingerprintMismatch: false,
  });

  assert.deepEqual(result, { score: 100, verdict: "VERIFIED" });
});

test("applies the fingerprint mismatch penalty even when other checks pass", () => {
  const result = computeTrustScore({
    checks: [
      check("reachability", "pass"),
      check("auth", "pass"),
      check("fingerprint", "fail"),
      check("context", "pass"),
      check("latency", "pass"),
      check("rate-limit", "pass"),
    ],
    matchGrade: "exact",
    fingerprintConfidence: 100,
    fingerprintMismatch: true,
  });

  assert.deepEqual(result, { score: 65, verdict: "SUSPECT" });
});

test("keeps weak or unavailable evidence in the high-risk range", () => {
  const result = computeTrustScore({
    checks: [
      check("reachability", "pass"),
      check("auth", "pass"),
      check("fingerprint", "warn"),
      check("context", "warn"),
      check("latency", "warn"),
      check("rate-limit", "warn"),
    ],
    matchGrade: "absent",
  });

  assert.deepEqual(result, { score: 43, verdict: "HIGH_RISK" });
});

test("clamps a mismatch-only score at zero", () => {
  const result = computeTrustScore({
    checks: [check("fingerprint", "fail")],
    fingerprintMismatch: true,
  });

  assert.deepEqual(result, { score: 0, verdict: "HIGH_RISK" });
});
