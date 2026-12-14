// Apoyo de las E2E del listado "Mis enlaces" (VS-003, lote 2, paso P-3). El único lugar de estas ayudas.
// Contrato: plan VS-003 §5.6 (datos y sesiones en las E2E), §5.2 (GET /api/links) y §5.4 (comportamiento del listado).
// Regla principal (§5.6): las cantidades exactas (0, 1, 3, 10, 11, 21) viven SOLO en una base en memoria, una por
// archivo, creada en un beforeAll. Con `context.route` para la ruta /api/links, el navegador habla con los manejadores
// REALES (listLinksHandler y createLinkHandler) sobre esa base en memoria; la sesión es real (la abre
// createTestSession en la base de las E2E) y su huella se guarda también en la base en memoria.
// PROHIBIDO aquí y en cualquier E2E: vaciar, borrar o cambiar filas de `links` en la base real (la de `e2eDb()`).
// Este archivo solo toca la base en memoria.
// L-042: el token de la sesión no se muestra en ningún mensaje.
import type { BrowserContext, Route } from "@playwright/test";
import { links, sessions } from "@/db/schema";
import { createTestDb } from "@/db/test-db";
import { createLinkHandler } from "@/server/links/create-link-handler";
import { listLinksHandler } from "@/server/links/list-links-handler";
import { expectedHash } from "./access-support";
import { DAY_MS, SESSION_COOKIE } from "./session-support";

type TestDb = Awaited<ReturnType<typeof createTestDb>>["db"];

/** Un enlace inventado para guardar en la base en memoria. Lo que no se dice, se completa. */
export type SeedSpec = {
  description?: string;
  longUrl?: string;
  createdAt?: Date;
  /** Por defecto, activo. `false` = inhabilitado (C-006: todavía no se puede inhabilitar desde la app). */
  isActive?: boolean;
  /** 6 caracteres de a-z, A-Z y 0-9 (A-001, A-002). Por defecto, uno inventado y único. */
  shortCode?: string;
};

export type SeededLink = {
  shortCode: string;
  longUrl: string;
  description: string;
  createdAt: Date;
  isActive: boolean;
};

/** Cómo responden los GET del listado: con la base en memoria, con un 500 real, o con la petición cortada. */
export type FailMode = "server" | "network";

export type ListControls = {
  /** Retiene cada GET del listado (también los que lleguen después) hasta que se llame a `release`. */
  hold: () => { release: () => void };
  /** Desde ahora, cada GET del listado falla: "server" = 500 del manejador real con una base cerrada (L-039). */
  fail: (mode: FailMode) => void;
  /** Vuelve a responder con la base en memoria. */
  recover: () => void;
  /** Dirección (ruta y búsqueda) de cada GET que llegó a la ruta, en orden. */
  gets: string[];
};

export type ConnectOptions = {
  /** `false` = no guardar la huella de la sesión en la base en memoria: el listado responde 401 (LIST-4). */
  registerSession?: boolean;
};

export type ListSupport = {
  /** Vacía la base en memoria (enlaces y sesiones). Solo la base en memoria. */
  reset: () => Promise<void>;
  seed: (specs: SeedSpec[]) => Promise<SeededLink[]>;
  /** Pone la ruta /api/links del contexto a hablar con la base en memoria. Llamar antes de abrir el panel. */
  connect: (context: BrowserContext, options?: ConnectOptions) => Promise<ListControls>;
  close: () => Promise<void>;
};

const BASE_DATE = new Date("2026-12-01T12:00:00.000Z");
const MINUTE_MS = 60_000;
const SEVEN_DAYS_MS = 7 * DAY_MS;

function hashSecret(): string {
  const secret = process.env.AUTH_HASH_SECRET;
  if (!secret) throw new Error("Falta AUTH_HASH_SECRET (plan VS-002 §2.3).");
  return secret;
}

/**
 * Crea las bases en memoria del archivo (una abierta y una cerrada a propósito, para el 500). Se llama dentro de un
 * beforeAll y con un límite de tiempo amplio: el primer arranque de PGlite tarda (L-059, L-064, L-069).
 */
export async function createListSupport(): Promise<ListSupport> {
  if (process.env.BASE_URL) throw new Error("Estas pruebas no corren contra BASE_URL (plan VS-003 §5.6).");
  const open = await createTestDb();
  const broken = await createTestDb();
  await broken.close();
  const db: TestDb = open.db;
  let counter = 0;

  async function seed(specs: SeedSpec[]): Promise<SeededLink[]> {
    const saved: SeededLink[] = [];
    for (const spec of specs) {
      counter += 1;
      const row: SeededLink = {
        shortCode: spec.shortCode ?? `Lk${String(counter).padStart(4, "0")}`,
        longUrl: spec.longUrl ?? `https://ejemplo.com/enlace/${counter}`,
        description: spec.description ?? `Enlace de prueba ${counter}`,
        createdAt: spec.createdAt ?? new Date(BASE_DATE.getTime() + counter * MINUTE_MS),
        isActive: spec.isActive ?? true,
      };
      await db.insert(links).values({
        shortCode: row.shortCode,
        longUrl: row.longUrl,
        normalizedUrl: row.longUrl.toLowerCase(),
        description: row.description,
        isActive: row.isActive,
        createdAt: row.createdAt,
        updatedAt: row.createdAt,
      });
      saved.push(row);
    }
    return saved;
  }

  async function reset(): Promise<void> {
    await db.delete(links);
    await db.delete(sessions);
  }

  async function connect(context: BrowserContext, options: ConnectOptions = {}): Promise<ListControls> {
    const registerSession = options.registerSession ?? true;
    const gets: string[] = [];
    const registered = new Map<string, Promise<void>>();
    let mode: "ok" | FailMode = "ok";
    let gate: Promise<void> | null = null;

    // §5.6 punto 3: el token se toma de la cookie al atender la primera petición y se guarda ahí su huella.
    function ensureSession(token: string): Promise<void> {
      let pending = registered.get(token);
      if (!pending) {
        const now = new Date();
        pending = db
          .insert(sessions)
          .values({ tokenHash: expectedHash(token), createdAt: now, expiresAt: new Date(now.getTime() + SEVEN_DAYS_MS) })
          .then(() => undefined);
        registered.set(token, pending);
      }
      return pending;
    }

    async function registerFrom(cookies: { name: string; value: string }[]): Promise<void> {
      const token = cookies.find((cookie) => cookie.name === SESSION_COOKIE)?.value;
      if (registerSession && token) await ensureSession(token);
    }

    // Los manejadores reales (§5.6 punto 4): el GET lista, el POST crea. Con el modo "server", el GET usa la base cerrada.
    function callHandler(url: string, method: string, postData: string | null, cookies: { name: string; value: string }[]) {
      const headers: Record<string, string> = {};
      if (cookies.length > 0) headers.Cookie = cookies.map((cookie) => `${cookie.name}=${cookie.value}`).join("; ");
      if (method === "GET") {
        const target = mode === "server" ? broken.db : db;
        return listLinksHandler(new Request(url, { method, headers }), { db: target, hashSecret: hashSecret() });
      }
      headers["Content-Type"] = "application/json";
      return createLinkHandler(new Request(url, { method, headers, body: postData ?? "" }), { db, hashSecret: hashSecret() });
    }

    async function answer(route: Route): Promise<void> {
      const request = route.request();
      const method = request.method();
      if (method !== "GET" && method !== "POST") return route.fallback();
      // §5.6 punto 4: el encabezado Cookie se arma con context.cookies() (el de route.request().headers() no lo trae).
      const cookies = await context.cookies(request.url());
      await registerFrom(cookies);
      if (method === "GET") {
        const url = new URL(request.url());
        gets.push(`${url.pathname}${url.search}`);
        if (gate) await gate;
        if (mode === "network") return route.abort("failed");
      }
      const response = await callHandler(request.url(), method, request.postData(), cookies);
      await route.fulfill({
        status: response.status,
        headers: {
          "content-type": response.headers.get("content-type") ?? "application/json",
          "cache-control": response.headers.get("cache-control") ?? "no-store",
        },
        body: await response.text(),
      });
    }

    await context.route(
      (url) => url.pathname === "/api/links",
      (route) =>
        answer(route).catch((error: unknown) => {
          // Si la página ya se cerró cuando llega la respuesta, no hay nadie a quien contestar: no es un fallo de la
          // prueba. Cualquier otro error (p. ej. falta AUTH_HASH_SECRET) sí se muestra.
          if (/closed|disposed|Target page|aborted/i.test(String(error))) return;
          throw error;
        }),
    );

    return {
      gets,
      hold() {
        let release: () => void = () => {};
        gate = new Promise<void>((resolve) => {
          release = resolve;
        });
        return {
          release: () => {
            gate = null;
            release();
          },
        };
      },
      fail(next) {
        mode = next;
      },
      recover() {
        mode = "ok";
      },
    };
  }

  return {
    reset,
    seed,
    connect,
    close: async () => {
      await open.close();
    },
  };
}
