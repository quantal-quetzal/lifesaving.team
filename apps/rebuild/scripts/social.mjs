export function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function previewPath(image) {
  return "/rebuild-assets/" + image + "-v2.png";
}

export function socialHead({ title, description, path, image, alt }) {
  const origin = "https://www.lifesaving.team";
  const values = {
    "og:type": "website",
    "og:locale": "de_DE",
    "og:site_name": "lifesaving.team",
    "og:url": origin + path,
    "og:title": title,
    "og:description": description,
    "og:image": origin + previewPath(image),
    "og:image:type": "image/png",
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": alt,
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": origin + previewPath(image),
    "twitter:image:alt": alt,
    description,
  };
  return [
    `<title>${escapeHtml(title)} · lifesaving.team</title>`,
    `<link rel="canonical" href="${escapeHtml(origin + path)}">`,
    ...Object.entries(values).map(
      ([key, value]) =>
        `<meta ${key.startsWith("og:") ? "property" : "name"}="${key}" content="${escapeHtml(value)}">`,
    ),
  ].join("\n    ");
}
