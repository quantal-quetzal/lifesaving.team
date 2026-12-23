import { useEffect, useState } from "react";
import { useAuthToken } from "@convex-dev/auth/react";

type PrivateFileRequest =
  | { kind: "athlete-photo"; athleteId: string; storageId: string }
  | { kind: "health-declaration"; declarationId: string; storageId: string };

type Result = { key: string; url: string | null };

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

  useEffect(() => {
    if (!kind || !recordId || !key || !authToken) return;
    let active = true;
    let objectUrl: string | undefined;
    const convexUrl = import.meta.env.VITE_CONVEX_URL;
    const siteUrl = convexUrl.replace(/\.convex\.cloud\/?$/, ".convex.site").replace(/\/$/, "");
    const url = new URL(`${siteUrl}/private-file`);
    url.searchParams.set("kind", kind);
    url.searchParams.set(kind === "athlete-photo" ? "athleteId" : "declarationId", recordId);

    void fetch(url, { headers: { Authorization: `Bearer ${authToken}` } })
      .then(async (response) => {
        if (!response.ok) throw new Error("Private file request failed");
        const nextObjectUrl = URL.createObjectURL(await response.blob());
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
  }, [authToken, key, kind, recordId]);

  if (!request || !key) return { status: "missing" as const, url: null };
  if (!authToken) return { status: "unavailable" as const, url: null };
  if (!result || result.key !== key) return { status: "loading" as const, url: null };
  return result.url
    ? { status: "ready" as const, url: result.url }
    : { status: "unavailable" as const, url: null };
}
