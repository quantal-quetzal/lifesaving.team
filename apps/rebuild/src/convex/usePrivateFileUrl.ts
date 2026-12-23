import { useEffect, useState } from "react";
import { useAuthToken } from "@convex-dev/auth/react";

export type PrivateFileRequest =
  | { kind: "athlete-photo"; athleteId: string; storageId: string }
  | { kind: "health-declaration"; declarationId: string; storageId: string };

type Result = { key: string; url: string | null };

export async function fetchPrivateFileBlob(authToken: string, request: PrivateFileRequest) {
  const siteUrl = import.meta.env.VITE_CONVEX_SITE_URL;
  const url = new URL(`${siteUrl}/private-file`);
  url.searchParams.set("kind", request.kind);
  if (request.kind === "athlete-photo") url.searchParams.set("athleteId", request.athleteId);
  else url.searchParams.set("declarationId", request.declarationId);
  const response = await fetch(url, { headers: { Authorization: `Bearer ${authToken}` } });
  if (!response.ok) throw new Error("Private file request failed");
  return response.blob();
}

export function usePrivateFileUrl(request: PrivateFileRequest | null) {
  const authToken = useAuthToken();
  const [result, setResult] = useState<Result>();
  const key = request
    ? request.kind === "athlete-photo"
      ? `photo:${request.athleteId}:${request.storageId}`
      : `declaration:${request.declarationId}:${request.storageId}`
    : null;
  const kind = request?.kind;
  const recordId = request?.kind === "athlete-photo"
    ? request.athleteId
    : request?.declarationId;
  const storageId = request?.storageId;

  useEffect(() => {
    if (!kind || !recordId || !storageId || !key || !authToken) return;
    let active = true;
    let objectUrl: string | undefined;
    const fileRequest: PrivateFileRequest = kind === "athlete-photo"
      ? { kind, athleteId: recordId, storageId }
      : { kind, declarationId: recordId, storageId };
    void fetchPrivateFileBlob(authToken, fileRequest)
      .then((blob) => {
        const nextObjectUrl = URL.createObjectURL(blob);
        if (!active) {
          URL.revokeObjectURL(nextObjectUrl);
          return;
        }
        objectUrl = nextObjectUrl;
        setResult({ key, url: objectUrl });
      })
      .catch(() => {
        if (active) setResult({ key, url: null });
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [authToken, key, kind, recordId, storageId]);

  if (!request || !key) return { status: "missing" as const, url: null };
  if (!authToken) return { status: "unavailable" as const, url: null };
  if (!result || result.key !== key) return { status: "loading" as const, url: null };
  return result.url
    ? { status: "ready" as const, url: result.url }
    : { status: "unavailable" as const, url: null };
}
