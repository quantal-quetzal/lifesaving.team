import { readFile, writeFile } from "node:fs/promises";
import { socialHead } from "./social.mjs";

const html = await readFile("dist/index.html", "utf8");
const head = socialHead({
  title: "QR-Code erstellen",
  description:
    "Link eingeben, QR-Code mit oder ohne DLRG-Wortmarke gestalten und als PNG oder SVG speichern.",
  path: "/qr",
  image: "qr-preview",
  alt: "QR-Code erstellen und als PNG oder SVG speichern",
});
const page = html
  .replace(/<meta\s+name="description"[^>]*>/, "")
  .replace(/<title>[^<]*<\/title>/, head);
if (!page.includes('property="og:title"'))
  throw new Error("Missing QR metadata");
await writeFile("dist/qr.html", page);
