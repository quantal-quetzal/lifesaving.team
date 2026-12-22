import assert from "node:assert/strict";
import test from "node:test";
import { importPlanning } from "../src/client/coach/importPlanning";

test("imports a Convex export without carrying over access credentials", () => {
  const data = [{ _id: "old-id", accessKey: "secret-read", ownerKey: "secret-owner", plan: { title: "Alt", kind: "Saisonplan" }, subplans: [] }];
  const result = importPlanning(data);
  assert.equal(result.length, 1);
  assert.equal(result[0]?.rootPlan.title, "Alt");
  assert.doesNotMatch(JSON.stringify(result), /secret-read|secret-owner|old-id/);
});

test("rejects malformed or oversized imports without returning a partial result", () => {
  assert.throws(() => importPlanning([{ kind: "Saisonplan", title: "OK" }, null]));
  assert.throws(() => importPlanning({ something: "else" }));
  assert.throws(() => importPlanning(Array.from({ length: 101 }, () => ({ kind: "Saisonplan", title: "A" }))));
});
