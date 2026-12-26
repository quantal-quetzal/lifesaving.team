import assert from "node:assert/strict";
import { test } from "node:test";
import { renderMail } from "../convex/mailTemplate.ts";
import { readFileSync } from "node:fs";

test("Installed magic link lifetime matches the mail", () => {
  const source = readFileSync(
    new URL(
      import.meta.resolve("@convex-dev/auth/methods/email-magic-link/server"),
    ),
    "utf8",
  );
  assert.match(source, /SIGN_IN_TTL_MS = 60 \* 60 \* 1000/);
});
for (const [subject, expiry] of [
  ["Your sign-in link", "eine Stunde"],
  ["Reset your password", "zehn Minuten"],
]) {
  test(subject, () => {
    const url = "https://example.org/login?code=abc&test=1";
    const mail = renderMail(
      subject,
      "Open this link:\n\n" + url + "\n\nInstructions",
    );
    assert.ok(mail.text.includes(url));
    assert.ok(
      mail.html.includes(
        'href="https://example.org/login?code=abc&amp;test=1"',
      ),
    );
    assert.ok(mail.html.includes(expiry));
    assert.ok(mail.text.includes(expiry));
    assert.throws(() => renderMail(subject, "no link"));
  });
}
test("Document mails escape names and preserve plain text", () => {
  const mail = renderMail("Dokumente <script>", "<img>\nText");
  assert.ok(!mail.html.includes("<script>") && !mail.html.includes("<img>"));
  assert.equal(mail.text, "<img>\nText");
});
