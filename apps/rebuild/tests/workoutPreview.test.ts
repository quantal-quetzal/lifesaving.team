import test from "node:test";
import assert from "node:assert/strict";
import {
  checkTrainingText,
  renderTrainingText,
} from "../../../src/client/coach/markdown.ts";
test("Interpreter trennt Abgang und Pause und lässt Freitext sicher stehen", () => {
  const text =
    "4 × 50 m Kraul, BZ3, P. 15 s\n2 × 100 m Rücken, Abgang 120 s\n\n<script>alert(1)</script>";
  const result = checkTrainingText(text);
  assert.equal(result.total, 400);
  assert.equal(result.series[0].rest, "15 s");
  assert.equal(result.series[1].sendoff, "120 s");
  assert.equal(result.series[0].zone, "3");
  assert.ok(!renderTrainingText(text).includes("<script>"));
});
