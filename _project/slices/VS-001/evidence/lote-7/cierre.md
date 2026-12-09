# Lote 7 (P-8, P-9) — cierre

**Fecha:** 2026-12-08 · **Commits de código:** `b53ee39` → `02a8e87` · **CI:** `9a5f944` · **Previsualización:** https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app

## Verificación del Manager (carpeta de la slice)
- Rojo (etapa 7a, `9e451e2`): integración 22 en rojo por la razón del plan + 10 justificadas; E2E 9 en rojo + 31 en verde (30 del lote 6 y la del foco en Acortar). Referencia + daños: integración 6/6 (45 daños, 0 problemas); E2E 49/49 (36 daños). Invisibles y escapes `\u` en `web/tests/acceptance`: 0. Temporales borrados (búsqueda de restos: 0).
- Verde: `npm run lint` y `npm run typecheck` sin errores. `npm test`: 231/231 en 3 corridas seguidas (~6,8 s cada una). E2E del lote y afectadas: 78/78.
- Alcance: `normalize-long-url.ts`, `create-link.ts`, `create-link-handler.ts`, `ShortenForm.tsx`, `texts.ts`, `open-short-link-handler.ts`, `[shortCode]/route.ts` (plan §3 P-8, P-9). Ninguna prueba de aceptación tocada; `create-link.test.ts` (prueba del coder) ajustada en `test(P-8)` por el nuevo tipo de resultado.

## CI
- Corrida 48128867363 (commit `9a5f944`): verde. Unitarias 231/231 · E2E 78 en verde, 132 saltadas (28 + 104 capturas).

## Capturas (D-019)
- 104 en `capturas/lote-7/`, app compilada: 104/104. Nuevas: estado 10 de F-001 y estados 2 y 3 de F-002 (24). Las 80 del lote 6 repetidas sin el mouse encima (L-036): cambian 32 (estados 4, 11, 12 y 13); 4 de los estados 6 y 8 difieren solo en el suavizado del texto del campo. Designer (trabajo C): 56 revisadas, sin hallazgos.

## Tamaño
- +100 / −4 líneas de código de la app (estimación ~110, límite ~200).

## Previsualización (plan P-9 "Terminado"), sin usuario ni clave salvo en el POST
```
== POST 1
{"shortCode":"8VqwCe","shortUrl":"https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app/8VqwCe","longUrl":"https://ejemplo.com/manager/lote-7?run=1796754291","description":"Prueba del Manager lote 7"}
HTTP 201
== POST 2 (repetida con mayúsculas)
{"error":"DUPLICATE_LONG_URL"}
HTTP 409
== GET /8VqwCe (sin clave)
HTTP/1.1 307 Temporary Redirect
Cache-Control: no-store
Location: https://ejemplo.com/manager/lote-7?run=1796754291
X-Vercel-Cache: MISS
== GET /8VqwCe (sin clave)
HTTP/1.1 307 Temporary Redirect
Cache-Control: no-store
Location: https://ejemplo.com/manager/lote-7?run=1796754291
X-Vercel-Cache: MISS
== GET /Qw7Er5 (sin clave)
HTTP/1.1 404 Not Found
Cache-Control: no-store
Content-Type: text/html; charset=utf-8
X-Vercel-Cache: MISS
== GET /8vqwce (sin clave)
HTTP/1.1 404 Not Found
Cache-Control: no-store
Content-Type: text/html; charset=utf-8
X-Vercel-Cache: MISS
== GET /aB3x-9 (sin clave)
HTTP/1.1 404 Not Found
Cache-Control: no-store
Content-Type: text/html; charset=utf-8
X-Vercel-Cache: MISS
```
- Con navegador (Chromium, sin clave): `/Qw7Er5` → 404, título "Enlace no encontrado · ShortApp" (captura `preview-enlace-no-encontrado-1366.png`); `/8VqwCe` → un salto 307 y llega a la dirección larga exacta (ejemplo.com responde su propio 404, ajeno a la app).
- `X-Vercel-Cache: MISS` en las dos aperturas seguidas: la red de Vercel no guarda la redirección (CA-18).

## Confirmación del usuario en el portátil (2026-12-08)
| # | Punto | Resultado |
|---|---|---|
| 1 | Acortar una página real en `/admin`: "Enlace creado" con la dirección corta | ok |
| 2 | Abrir la dirección corta en incógnito, dos veces: llega a la página, sin pedir clave | ok |
| 3 | La misma dirección en MAYÚSCULAS y con barra final, con Enter: aviso ámbar exacto, foco en "Dirección larga", lo escrito intacto | ok |
| 4 | `/Qw7Er5` en incógnito: "Enlace no encontrado" y título de pestaña "Enlace no encontrado · ShortApp" | ok |

## Decisiones del usuario (fichas change-triage, 2026-12-08)
- Capturas de botones con el teclado (designer) → Deuda DT-004 (regla 5).
- Filtro de forma sin prueba (coder) → borde que espera hasta la revisión de cierre de VS-001 (regla 5).
- Lote 7 aceptado.
