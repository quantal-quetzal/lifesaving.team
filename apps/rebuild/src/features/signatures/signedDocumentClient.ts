export type SignedDocumentType =
  | "START_AUTHORIZATION"
  | "HEALTH_SELF_DECLARATION";

export async function fetchSignedDocumentBlob(
  authToken: string,
  packetId: string,
  type: SignedDocumentType,
): Promise<Blob> {
  const siteUrl = import.meta.env.VITE_CONVEX_SITE_URL;
  if (!siteUrl) throw new Error("Convex site URL is not configured.");

  const url = new URL("/signed-document", siteUrl);
  url.searchParams.set("packetId", packetId);
  url.searchParams.set("type", type);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${authToken}` },
  });
  if (!response.ok) throw new Error("Signed document request failed.");
  return response.blob();
}
