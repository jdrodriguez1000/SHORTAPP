# Lote 1
**Fecha:** 2026-12-14 · **Trabajo A** · VS-003, pasos P-1 y P-2

## Resumen
Escribí las pruebas de aceptación del lote 1: dos de integración (`list-links.test.ts`, 72 casos; `link-date.test.ts`, 21) y una E2E con `request` (`list-links-access.spec.ts`, 14). Las de integración fallan en rojo por módulo inexistente y, con una referencia hecha solo con el plan, pasan 72/72 y 21/21 y cada daño las pone en rojo. De la E2E, 4 casos fallan por la razón correcta (GET /api/links responde 405) y 1 pasa a propósito (protege VS-002). Los otros 9 **no pude correrlos**: el entorno no trae `AUTH_HASH_SECRET`, que necesita `createTestSession`. Por eso cierro en BLOCKED (ver "Preguntas").

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado (y razón del rojo) |
|---|---|---|---|---|
| TC-110 | `list-links.test.ts` (6 órdenes de guardado, cuerpo exacto con 2 orígenes, tipo de contenido ×4, solo lectura) y `list-links-access.spec.ts` (servidor real: fila de primera, 5 campos, sin CORS, tipo de contenido) | Integración + E2E | C-009 | Integración: rojo, módulo `list-links-handler` inexistente. E2E: 3 casos con sesión sin correr (falta `AUTH_HASH_SECRET`) |
| TC-111 | `list-links.test.ts` (11 empatados; variante de empate parcial) | Integración | C-009, A-004 | Rojo, módulo inexistente |
| TC-112 | `list-links.test.ts` (1, 9, 10, 11, 20, 21 con todas sus páginas; 0) | Integración | C-009, A-004 | Rojo, módulo inexistente |
| TC-115 | `list-links.test.ts` (10+1, 11+1, 0+1 inhabilitado; variante con uno en medio) | Integración | C-006, C-009 | Rojo, módulo inexistente |
| TC-116 | `link-date.test.ts` (los 4 exactos, 11 bordes, 5 zonas de la máquina) | Unitaria | C-014 | Rojo, módulo `ui/format-date` inexistente |
| TC-118 | `list-links.test.ts` (12 valores inválidos o inexistentes + controles 1, 2, 3) | Integración | C-009 | Rojo, módulo inexistente |
| TC-119 | `list-links.test.ts` (11 valores con algo pegado + 3 controles) | Integración | C-009 | Rojo, módulo inexistente |
| TC-128 | `list-links.test.ts` (sin cookie, otras cookies, inventado, otro nombre, huella, vencida, 7 días exactos, Basic, secreto ausente/vacío/31/32, orden sesión→página) y `list-links-access.spec.ts` ("pedir el panel" ×3 y listado ×3 y orden) | Integración + E2E | C-012, A-007 | Panel sin sesión: pasa hoy a propósito (protege VS-002). Listado sin sesión: rojo, 405 en vez de 401. Los dos con sesión vencida o inventado: sin correr (ver abajo) |
| TC-130 | `list-links-access.spec.ts` (200, 200 con `page=abc`, 401, 401 inventado) | E2E | — | Los 401: rojo, 405. Los 200: sin correr |
| (500) | `list-links.test.ts` (base cerrada) | Integración | — | Rojo, módulo inexistente |

## Resultados de la ejecución
- Pruebas del coder: no aplica (aún no hay código).
- Pruebas del tester: integración, 2 archivos en rojo (0 casos corren, `Cannot find package '@/server/links/list-links-handler'` y `'@/ui/format-date'`). E2E: 14 casos → 1 verde (justificado), 4 rojos por 405, 9 sin poder correr (`Falta AUTH_HASH_SECRET`).
- Con referencia temporal (solo con el plan): `list-links.test.ts` 72/72 y `link-date.test.ts` 21/21 en verde.
- Regresión: la CI (la verifica el Manager).
- Evidencia: no se guardó (es un rojo).
- `npx eslint tests`: limpio. `npx tsc --noEmit`: solo los 2 errores esperados de módulo inexistente.

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| 1 | Todos los de la E2E que usan `createTestSession` (9) | Configuración, no defecto | `npx playwright test tests/acceptance/e2e/list-links-access.spec.ts`: `Error: Falta AUTH_HASH_SECRET (plan §2.3)` en `session-support.ts:46` | Salida de la corrida |

## Preguntas para el usuario o el Manager
- **BLOCKED:** `web/.env.local` ya está y `DATABASE_URL` funciona (el caso "pedir el panel sin sesión" insertó su enlace), pero el proceso de pruebas no ve `AUTH_HASH_SECRET`. Hay que añadirla a `web/.env.local` (con el mismo valor que usa el servidor local; ver `.env.example`). Sin ella tampoco corre ninguna E2E de VS-002 que cree sesión. Con ella, solo falta correr la E2E de nuevo y confirmar que los 9 casos fallan por 405.
- **Borrar dos archivos temporales** (no tengo permiso para borrar): `web/tests/acceptance/integration/tmp-ref-list-links.ts` y `tmp-ref-format-date.ts`. Ya están vaciados (`export {};`) y nada los importa.
- Criterio no verificable: qué hace `formatDate` con una fecha inválida (`Invalid Date`); el plan no lo define y no lo probé.
- La E2E real no verifica contra el servidor la **sesión cerrada** de TC-128: depende de `closeSession` (P-8, lote 5), así que queda para ese lote.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Un tester que no puede borrar archivos necesita un lugar fijo para las referencias temporales (p. ej. `web/tests/tmp/` ignorado por git) — así el Manager no tiene que limpiar a mano.
- `describe` grande con muchos `for` supera la complejidad 10 de ESLint (DT-009): partir en varios `describe` desde el principio.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ (complejidad 14 del `describe`) → partido en 3 bloques · **Ronda 2:** 2 ❌ que no dependen de mí (puntos 7-parcial/8 y 9 de la E2E: falta `AUTH_HASH_SECRET`)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada TC del lote tiene prueba con su ID; restricciones duras | ✅ | TC-110, 111, 112, 115, 116, 118, 119, 128 y 130 en los nombres (tabla de cobertura); C-006, C-009, C-012 y C-014 con prueba propia |
| 2 | Solo pruebas del lote | ✅ | 3 archivos pedidos; el 500 y TC-128 de "sesión cerrada" no entran (P-8) |
| 3 | Aserciones apoyadas en el contrato | ✅ | Cada archivo cita en su cabecera plan §3 P-1/P-2, §5.1, §5.2 y los CA; valores de cuerpo, orden y límites vienen de §5.2 y TC |
| 4 | Textos exactos y caracteres especiales | ✅ | `{"error":"UNAUTHORIZED"}`, `INTERNAL_ERROR` copiados del plan; ñ por `N_TILDE`; ancho cero y `２` como `%E2%80%8B` y `%EF%BC%92`; búsqueda de `\uXXXX`, U+200B, U+00A0 y U+FEFF: 0 coincidencias |
| 5 | Rechazos con mensaje exacto y sin guardar | ✅ | 401 con cuerpo exacto, sin Set-Cookie/WWW-Authenticate/CORS y sin rastro del enlace; 500 exacto. El listado no escribe: prueba "solo lectura" compara `links` y `sessions` |
| 6 | Bordes con valores límite | ✅ | 0, 1, 9, 10, 11, 20, 21; página 0, −1, 4, 1.5, enormes; 7 días exactos −1 ms; secreto 31/32; fronteras de fecha ±1 s. Sin reescrituras de pruebas viejas |
| 7 | Rojo por la razón correcta | ❌ parcial | Integración: `Cannot find package` (el módulo no existe) y, con referencia, cada aserción falla por su valor (ver punto 9). E2E: 405 confirmado en los casos sin sesión; los 9 con sesión no corren por falta de `AUTH_HASH_SECRET` |
| 8 | Ninguna pasa antes del código | ❌ parcial | Integración: 0 de 93 corren. E2E: 1 pasa ("pedir el panel" sin sesión), justificado en el plan §3 P-1; los demás casos de "pedir el panel" no se pudieron correr |
| 9 | Prueba de las pruebas | ❌ parcial | Integración: referencia 72/72 y 21/21 en verde. Daños en rojo: orden solo por id (47 rojos), empate por id ascendente (TC-111), sin filtro de activos (TC-115, 2 rojos), número laxo con `parseInt` (9 rojos), campo de más `normalizedUrl`, `WWW-Authenticate` en el 401; fecha en UTC (14 rojos) y en hora local de la máquina (10 rojos; la guarda de zona actúa). E2E: sin referencia (no puede correr con sesión) |
| 10 | Medidas | ✅ no aplica | Sin pantallas ni medidas |
| 11 | Variantes y verbos con su corrida | ✅ | Cada valor de TC-118/119, cada orden de guardado y cada situación de TC-128 es su propio caso |
| 12 | Capturas | ✅ no aplica | El lote no toca pantallas |
| 13 | Tipos y lint | ✅ | `npx eslint tests` sin salida; `npx tsc --noEmit`: solo 2 errores de módulo inexistente |
| 14 | Prueba del coder | ✅ | Solo exige lo del plan: ordena por `createdAt` y `id` descendentes, `parsePage` del §5.1, cuerpos de §5.2, `formatDate` de §5.1. Los casos con `now` fijo usan la dependencia `now` del §5.1 |
| 15 | Prueba del saboteador | ✅ | TC-110: ordenar por id/updatedAt → cuerpo exacto; TC-111: id ascendente → lista exacta; TC-112: pageCount mal → `pageCount` y filas; TC-115: sin filtro → pageCount; TC-116: UTC/hora local → texto exacto; TC-118/119: `parseInt` → página 1 exigida; TC-128: sin sesión devuelve datos o WWW-Authenticate → 401 exacto; TC-130: encabezados ausentes → igualdad con los 4 de D-026 |

STATUS: BLOCKED — falta `AUTH_HASH_SECRET` en el entorno de las pruebas (`web/.env.local`, o la variable en la terminal): sin ella, 9 de los 14 casos de `list-links-access.spec.ts` no pueden correr y no confirmé su rojo. Lo pone el usuario. Además, el Manager debe borrar `tmp-ref-list-links.ts` y `tmp-ref-format-date.ts`.

# Lote 1 - cierre
**Fecha:** 2026-12-14 · Corrida: `npx playwright test tests/acceptance/e2e/list-links-access.spec.ts --reporter=dot` → **11 en rojo, 3 en verde** de 14. Ya no aparece ningún error de configuración (0 menciones de `Falta` o `AUTH_HASH_SECRET`). No cambié ninguna prueba.

## Caso → razón
| # | Caso | Resultado | Razón |
|---|---|---|---|
| 1 | TC-128 — pedir el panel sin sesión | Verde | Justificado: el 307 a `/login` ya existe desde VS-002; protege lo ya hecho (plan §3 P-1) |
| 2 | TC-128 — listado sin sesión | Rojo | `GET /api/links` responde 405, se esperaba 401 con `{"error":"UNAUTHORIZED"}` |
| 3 | TC-128 — panel con valor de sesión inventado | Verde | Justificado igual que el 1 |
| 4 | TC-128 — listado con valor inventado | Rojo | 405, se esperaba 401 |
| 5 | TC-128 — panel con sesión vencida | Verde | Justificado igual que el 1 |
| 6 | TC-128 — listado con sesión vencida | Rojo | 405, se esperaba 401 |
| 7 | TC-128 (orden) — sin sesión y con página inválida | Rojo | 405, se esperaba 401 |
| 8 | TC-130 — 200 con sesión | Rojo | 405, se esperaba 200 |
| 9 | TC-130 — 200 con `page=abc` | Rojo | 405, se esperaba 200 |
| 10 | TC-130 — 401 sin sesión | Rojo | 405, se esperaba 401 |
| 11 | TC-130 — 401 con valor inventado | Rojo | 405, se esperaba 401 |
| 12 | TC-110 (real) — fila de primera y 5 campos | Rojo | 405, se esperaba 200 |
| 13 | TC-110 (real) — sin CORS con Origin ajeno | Rojo | 405, se esperaba 200 |
| 14 | TC-110 (real) — Content-Type de texto | Rojo | 405, se esperaba 200 |

Comprobación: los 11 `error-context.md` mencionan 405 y ninguno un error de entorno. Los 3 verdes son los tres "pedir el panel"; los 11 rojos son los del listado, como pedía el Manager.

## Autorrevisión — puntos actualizados
| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 7 | Rojo por la razón correcta | ✅ | Integración: `Cannot find package` del módulo (y, con la referencia, cada aserción fallaba por su valor). E2E: los 11 rojos son 405, tabla de arriba |
| 8 | Ninguna pasa antes del código | ✅ | Integración: 0 de 93 corren. E2E: 3 pasan (filas 1, 3 y 5), justificadas por el plan §3 P-1: protegen el 307 de VS-002 |
| 9 | Prueba de las pruebas | ✅ integración · no aplica E2E | Integración: referencia en verde (72/72 y 21/21) y 8 daños en rojo, ver ronda anterior. E2E: no aplica, porque usa `request` contra el servidor real; `page.route` no intercepta `request` y no hay forma de inyectar una referencia sin escribir la ruta real, que es código de la app |

## Fallo sin explicar
Ninguno.

STATUS: DONE
