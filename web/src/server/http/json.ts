/** Respuesta JSON que ningún navegador ni intermediario guarda. */
export function jsonResponse(body: unknown, status: number, extraHeaders: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extraHeaders } });
}

/** Lee el cuerpo como JSON; si el Content-Type no es application/json o el cuerpo no es JSON, devuelve null. */
export async function readJsonBody(request: Request): Promise<{ body: unknown } | null> {
  const mediaType = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") return null;
  try {
    return { body: await request.json() };
  } catch {
    return null;
  }
}
