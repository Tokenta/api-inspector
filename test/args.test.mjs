import test from "node:test";
import assert from "node:assert/strict";

import { flagBool, flagNumber, flagString, parseArgs } from "../dist/util/args.js";

test("parses the verify command and mixed flag forms", () => {
  const result = parseArgs([
    "node",
    "api-inspector",
    "verify",
    "--provider",
    "custom",
    "--base-url=https://gateway.example.com/v1",
    "--claimed",
    "gpt-4o",
    "--json",
    "audit-label",
  ]);

  assert.equal(result.command, "verify");
  assert.deepEqual(result.flags, {
    provider: "custom",
    "base-url": "https://gateway.example.com/v1",
    claimed: "gpt-4o",
    json: true,
  });
  assert.deepEqual(result.positionals, ["audit-label"]);
});

test("normalizes help and version shorthands", () => {
  const result = parseArgs(["node", "api-inspector", "-h", "-v"]);

  assert.equal(result.command, null);
  assert.equal(flagBool(result.flags, "help"), true);
  assert.equal(flagBool(result.flags, "version"), true);
});

test("reads string, boolean, and numeric flag values", () => {
  const result = parseArgs([
    "node",
    "api-inspector",
    "verify",
    "--provider",
    "openai",
    "--quick=true",
    "--latency-samples",
    "7",
  ]);

  assert.equal(flagString(result.flags, "provider"), "openai");
  assert.equal(flagBool(result.flags, "quick"), true);
  assert.equal(flagNumber(result.flags, "latency-samples"), 7);
  assert.equal(flagString(result.flags, "missing"), undefined);
});

test("rejects non-numeric values through the numeric accessor", () => {
  const result = parseArgs([
    "node",
    "api-inspector",
    "verify",
    "--timeout",
    "not-a-number",
  ]);

  assert.equal(flagNumber(result.flags, "timeout"), undefined);
});
