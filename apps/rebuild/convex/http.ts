import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { components, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

const http = httpRouter();

function corsHeaders(request: Request) {
  const origin = request.headers.get("Origin") ?? "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization",
    "Access-Control-Max-Age": "600",
    "Vary": "Origin",
  };
}

http.route({
  path: "/private-file",
  method: "OPTIONS",
  handler: httpAction(async (_ctx, request) => new Response(null, { status: 204, headers: corsHeaders(request) })),
});

http.route({
  path: "/private-file",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const headers = corsHeaders(request);
    const identity = await ctx.auth.getUserIdentity();
    const session = identity
      ? await ctx.runQuery(components.auth.public.getSession, { sessionId: identity.subject })
      : null;
    const userId = session?.userId as Id<"users"> | undefined;
    if (!userId) return new Response("Unauthorized", { status: 401, headers });

    const url = new URL(request.url);
    const kind = url.searchParams.get("kind");
    const athleteId = url.searchParams.get("athleteId");
    const declarationId = url.searchParams.get("declarationId");
    if ((kind !== "athlete-photo" && kind !== "health-declaration") ||
        (kind === "athlete-photo" && (!athleteId || declarationId)) ||
        (kind === "health-declaration" && (!declarationId || athleteId))) {
      return new Response("Not found", { status: 404, headers });
    }

    const file = await ctx.runQuery(internal.files.resolveAuthorizedFile, {
      userId,
      kind,
      ...(athleteId ? { athleteId: athleteId as Id<"athletes"> } : {}),
      ...(declarationId ? { declarationId: declarationId as Id<"healthDeclarations"> } : {}),
    });
    if (!file) return new Response("Not found", { status: 404, headers });
    const blob = await ctx.storage.get(file.storageId);
    if (!blob) return new Response("Not found", { status: 404, headers });

    return new Response(blob, {
      status: 200,
      headers: {
        ...headers,
        "Content-Type": file.mimeType,
        "Content-Disposition": kind === "athlete-photo" ? "inline" : `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }),
});

export default http;
