export const shortCodeLength = 12;

export function normalizeUrl(input: string) {
  if (input.length > 4096 || !/^https?:\/\//i.test(input.trim())) return null;
  try {
    const url = new URL(input.trim());
    if (url.username || url.password || url.href.length > 4096) return null;
    return url.href;
  } catch {
    return null;
  }
}
