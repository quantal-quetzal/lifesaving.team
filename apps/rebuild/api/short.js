import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
import { escapeHtml, socialHead } from "../scripts/social.mjs";

export default async function shortLink(req, res) {
  const code = req.query.code;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cache-Control", "private, no-store");
  if (typeof code !== "string" || !/^[a-f0-9]{12}$/.test(code))
    return res.status(404).end("Kurzlink nicht gefunden.");
  let destination;
  try {
    const client = new ConvexHttpClient(process.env.VITE_CONVEX_URL);
    const target = await client.query(api.shortLinks.resolve, { code });
    if (!target) return res.status(404).end("Kurzlink nicht gefunden.");
    destination = new URL(target);
    if (!["https:", "http:"].includes(destination.protocol))
      return res.status(404).end("Kurzlink nicht gefunden.");
  } catch {
    return res.status(503).end("Kurzlink momentan nicht erreichbar.");
  }
  const host = destination.host;
  const head = socialHead({
    title: "Weiter zu " + host,
    description: "Kurzlink von lifesaving.team",
    path: "/s/" + code,
    image: "link-preview",
    alt: "Kurzlink von lifesaving.team",
  });
  res.status(200).end(`<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${head}
</head><body>
<a id="destination" href="${escapeHtml(destination.href)}" rel="noreferrer">Weiter zu ${escapeHtml(host)}</a>
<script>location.replace(document.getElementById("destination").href)</script>
</body></html>`);
}
