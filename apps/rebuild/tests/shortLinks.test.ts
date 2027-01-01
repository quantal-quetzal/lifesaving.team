import assert from "node:assert/strict";
import test from "node:test";
import { convexTest } from "convex-test";
import schema from "../convex/schema";
import { api } from "../convex/_generated/api";

test("anonymous short links validate, reuse and resolve destinations", async () => {
  const t = convexTest(schema, {
    "./_generated/api.js": () => import("../convex/_generated/api"),
    "./shortLinks.ts": () => import("../convex/shortLinks"),
  });
  const url = "https://example.org/path?q=1#test";
  const code = await t.mutation(api.shortLinks.create, { url });
  assert.equal(await t.mutation(api.shortLinks.create, { url }), code);
  assert.equal(await t.query(api.shortLinks.resolve, { code }), url);
  assert.equal(
    await t.query(api.shortLinks.resolve, { code: "missing" }),
    null,
  );
  for (const invalid of [
    "javascript:alert(1)",
    "https://user:pass@example.org",
    "file:///test",
  ]) {
    await assert.rejects(t.mutation(api.shortLinks.create, { url: invalid }));
  }
});
