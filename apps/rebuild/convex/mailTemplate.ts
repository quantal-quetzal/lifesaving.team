function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderMail(subject: string, text: string) {
  let action = "",
    url = "";
  if (subject === "Your sign-in link" || subject === "Reset your password") {
    const login = subject === "Your sign-in link";
    url =
      text.split(/\r?\n/).find((line) => /^https?:\/\/\S+$/.test(line)) ?? "";
    if (!url || !new URL(url).searchParams.has("code"))
      throw new Error("Missing authentication URL");
    subject = login ? "Dein Anmeldelink" : "Dein Passwort für lifesaving.team";
    action = login ? "Anmelden" : "Passwort setzen";
    text = login
      ? "Melde dich bei lifesaving.team an. Dein Link ist eine Stunde gültig."
      : "Lege dein Passwort für lifesaving.team fest. Dein Link ist zehn Minuten gültig.";
    text += " Öffne ihn in dem Browser, in dem du ihn angefordert hast.";
  } else if (subject === "Your password was changed") {
    subject = "Dein Passwort wurde geändert";
    text =
      "Dein Passwort für lifesaving.team wurde geändert. Falls du das nicht selbst warst, setze es sofort über die Anmeldung zurück und kontaktiere den Support.";
  }
  const footer =
    "Du hast diesen Link nicht angefordert? Dann ignoriere diese E-Mail.";
  const html = `<!doctype html><html lang="de"><body style="margin:0;background:#f7f5ee;color:#171815;font:16px/1.55 Arial,sans-serif;padding:32px 12px">
 <div style="max-width:480px;margin:auto;background:white;border:1px solid #dedfd6;border-radius:16px;padding:26px">
 <strong style="font-size:18px"><span style="background:#d7f45a;padding:4px 8px;border-radius:6px">≈</span> lifesaving<span style="color:#f15b43">.</span>team</strong>
 <h1 style="font-size:24px;line-height:1.2;margin-top:30px">${escapeHtml(subject)}</h1>
 <p>${escapeHtml(text).replaceAll("\n", "<br>")}</p>
 ${
   url
     ? `<p style="margin:24px 0"><a style="display:inline-block;background:#d7f45a;color:#171815;border:2px solid #171815;border-radius:8px;padding:12px 24px;text-decoration:none;font-weight:bold" href="${escapeHtml(url)}">${action} →</a></p>
 <p style="font-size:13px;color:#55574e">Alternativ diesen Link kopieren<br><a style="word-break:break-all;color:#3159dc" href="${escapeHtml(url)}">${escapeHtml(url)}</a></p><p style="font-size:13px;color:#55574e">${footer}</p>`
     : ""
 }
 </div></body></html>`;
  return { subject, html, text: url ? [text, url, footer].join("\n\n") : text };
}
