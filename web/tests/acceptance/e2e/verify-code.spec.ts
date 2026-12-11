// Ruta de entrar con el código contra el servidor real (VS-002, lote 7, paso P-7): TC-100, encabezados y respuestas.
// Contrato: plan VS-002 §3 P-7, §5.4 (POST /api/login/verify), §5.5, §5.6, §5.8; F-004 CA-41.
// De TC-100, la pantalla del código y el panel son de P-8 y la respuesta de bloqueo es de P-9: aquí no van.
// Antes de cada prueba se vacían las tablas de acceso (plan §5.8). Nunca corre contra BASE_URL ni llama a Resend.
// L-042: el token de la cookie no se muestra en ningún mensaje.
import { expect, test, type APIRequestContext, type APIResponse } from "@playwright/test";
import {
  authorizedEmail,
  expectedHash,
  listOutbox,
  newOutboxFiles,
  readAccessCodes,
  readOutboxMail,
  resetAccessTables,
  withDb,
} from "./access-support";
import { SECURITY_HEADERS } from "./request-code-checks";

const ROUTE = "/api/login/verify";

test.skip(!!process.env.BASE_URL, "Necesita la base y la carpeta de correos de pruebas (plan §5.8).");
test.beforeEach(async () => {
  await resetAccessTables();
});

async function readSessionRows() {
  return withDb(async (db) => {
    const result = await db.query("SELECT token_hash, created_at, expires_at FROM sessions");
    return result.rows as { token_hash: string; created_at: Date; expires_at: Date }[];
  });
}

/** Pide un código por la ruta real y lo lee del correo de pruebas (plan §5.7). */
async function askForCode(request: APIRequestContext): Promise<string> {
  const before = await listOutbox();
  const response = await request.post("/api/login/code", { data: { email: authorizedEmail() } });
  expect(response.status(), "preparación: el pedido del código se acepta").toBe(200);
  const files = await newOutboxFiles(before);
  expect(files, "preparación: 1 correo nuevo").toHaveLength(1);
  const code = /\n([0-9]{6})\n/.exec((await readOutboxMail(files[0])).text)?.[1];
  expect(code !== undefined, "preparación: el correo trae un código de 6 dígitos").toBe(true);
  return code!;
}

/** Estado, 4 encabezados de D-026, no-store y JSON (plan §5.4). */
async function expectRouteResponse(response: APIResponse, status: number, body: unknown): Promise<void> {
  expect(response.status(), `POST ${ROUTE} responde ${status} (plan §5.4)`).toBe(status);
  const headers = response.headers();
  expect(
    Object.fromEntries(Object.keys(SECURITY_HEADERS).map((name) => [name, headers[name]])),
    "los 4 encabezados de D-026",
  ).toEqual(SECURITY_HEADERS);
  expect(headers["cache-control"], "Cache-Control: no-store (plan §5.4)").toBe("no-store");
  expect(headers["content-type"] ?? "", "respuesta JSON").toMatch(/^application\/json/);
  expect(await response.json(), "cuerpo exacto (plan §5.4)").toEqual(body);
}

const setCookies = (response: APIResponse) =>
  response.headersArray().filter((header) => header.name.toLowerCase() === "set-cookie");

test("TC-100 — sesión abierta: 200 SIGNED_IN, los 4 encabezados, la cookie de sesión y 1 sesión guardada", async ({
  request,
}) => {
  const code = await askForCode(request);
  const response = await request.post(ROUTE, { data: { code } });
  await expectRouteResponse(response, 200, { status: "SIGNED_IN" });
  const cookies = setCookies(response);
  expect(cookies.length, "exactamente un Set-Cookie").toBe(1);
  const token = /^shortapp_session=([^;]*)/.exec(cookies[0].value)?.[1] ?? "";
  expect(/^[A-Za-z0-9_-]{43}$/.test(token), "token de 43 caracteres base64url").toBe(true);
  // En http://localhost no lleva Secure (plan §5.6).
  expect(cookies[0].value.replace(token, "<token>"), "cookie exacta (plan §5.1, §5.4)").toBe(
    "shortapp_session=<token>; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax",
  );
  const rows = await readSessionRows();
  expect(
    rows.map((row) => ({
      hashOfCookie: row.token_hash === expectedHash(token),
      lifetimeMs: row.expires_at.getTime() - row.created_at.getTime(),
    })),
    "1 sesión: la huella del token de la cookie, 7 días (plan §5.5, §5.6)",
  ).toEqual([{ hashOfCookie: true, lifetimeMs: 604_800_000 }]);
  const codes = await readAccessCodes();
  expect(
    codes.map((row) => ({ used: row.used_at !== null, voided: row.voided_at })),
    "el código queda usado",
  ).toEqual([{ used: true, voided: null }]);
});

const rejections: { name: string; error: string; data: (code: string) => { type: string; body: string } }[] = [
  {
    name: "código no válido",
    error: "INVALID_CODE",
    // Otro código de 6 dígitos: el pendiente más 1, con vuelta a 000000.
    data: (code) => ({
      type: "application/json",
      body: JSON.stringify({ code: String((Number(code) + 1) % 1_000_000).padStart(6, "0") }),
    }),
  },
  {
    name: "forma inválida",
    error: "INVALID_CODE_FORMAT",
    data: (code) => ({ type: "application/json", body: JSON.stringify({ code: code.slice(0, 5) }) }),
  },
  {
    name: "tipo de contenido rechazado",
    error: "INVALID_BODY",
    data: (code) => ({ type: "text/plain", body: JSON.stringify({ code }) }),
  },
];

for (const rejection of rejections) {
  test(`TC-100 — ${rejection.name}: 400 ${rejection.error} con los 4 encabezados, sin cookie, sin sesión y sin usar el código`, async ({
    request,
  }) => {
    const code = await askForCode(request);
    const before = await readAccessCodes();
    const { type, body } = rejection.data(code);
    // El cuerpo va como bytes para que Playwright no lo convierta.
    const response = await request.post(ROUTE, { headers: { "content-type": type }, data: Buffer.from(body) });
    await expectRouteResponse(response, 400, { error: rejection.error });
    expect(setCookies(response).length, "sin Set-Cookie").toBe(0);
    expect(await readSessionRows(), "0 sesiones").toEqual([]);
    expect(await readAccessCodes(), "el código no cambia: sigue pendiente").toEqual(before);
  });
}
