# Clasificación de la revisión de cierre — VS-001

## Nivel de riesgo por entrega
| Entrega | Commit | Nivel | Archivos que lo deciden | Revisiones | Aprobado por el usuario |
|---|---|---|---|---|---|
| Revisión inicial (ronda 1) | `4e6ca12` vs. `main` | Alto | `web/src/db/`, `web/drizzle/` (datos); `web/src/proxy.ts`, `web/src/server/admin-auth.ts`, `web/src/app/api/links/route.ts` (acceso y límite de confianza); `.github/workflows/ci.yml`, `.claude/agents/` (cadena) | breaker-user ∥ breaker-code → 9c → reviewer (con mutación) ∥ security. Tester B y designer C se saltan (capturas por lote, sin ronda, CI verde; el lote 8 no toca pantallas) | 2026-12-08 |
| Corrección ronda 1 (R1-1 a R1-3) | desde `025a6f1` | Alto | `web/src/server/links/normalize-long-url.ts` (reglas de entrada), `web/src/server/links/create-link-handler.ts` (límite de confianza); `web/public/styles.css` sería Bajo | tester A → coder → CI → tester B (solo esos archivos) → designer C si cambia una captura → reviewer (con mutación) ∥ security. Breakers no se relanzan (regla 4: la corrección no agrega comportamiento nuevo) | 2026-12-09 |

## Ronda 1 — hallazgos de los breakers (etapa 9c)
Reproducidos por el Manager el 2026-12-08 en las carpetas de los breakers: `vs001-breaker-code.test.ts` 9 de 9 en rojo; `vs001-breaker-user.spec.ts` 6 de 6 en rojo, cada uno por la razón de su reporte. Sospechas duplicadas unificadas: NUL (= BRK-C-1), `İ` (= BRK-C-4), tres barras (= BRK-C-2). Lo de marco ajeno (clickjacking) pasa al security.

### Ficha de evaluación (skill `change-triage`)
| Cambio | Impacto | Probabilidad | Costo y riesgo | Urgencia | Veredicto | Regla |
|---|---|---|---|---|---|---|
| BRK-C-2: `https:///…`, `\` y `%2E` guardan dos enlaces al mismo destino | Bajo (redirige bien) | Baja | Medio (`normalize-long-url.ts`, Alto, cabe en un lote) | No | **Ahora** | 2 (rompe C-002 y C-015) |
| BRK-U-2: una página ajena crea un enlace si el navegador recuerda la clave (CSRF con `text/plain`) | Alto (datos no pedidos, sin borrado hasta VS-006) | Baja | Medio (`create-link-handler.ts`, Alto, pocas líneas) | Sí (llega a producción) | **Ahora** | 4 + urgencia |
| BRK-U-1: una palabra larga en la descripción ensancha la página (320 → 498 px, 1366 → 1539 px) | Medio | Media | Bajo (`styles.css`) | No | Deuda por regla 5 → **Ahora por decisión del usuario** | 5 |
| BRK-U-3: lo escrito durante «Acortando…» se borra al llegar el resultado | Medio | Baja | Bajo | No | Borde que espera → VS-003 | 5 |
| BRK-U-4: Enter antes de que cargue la página: no crea nada y deja los datos en la URL | Medio | Baja | Medio | No | Borde que espera → VS-003 | 5 |
| BRK-U-5: recargar durante «Acortando…»: el enlace se crea y no se ve | Medio | Baja | Medio | No | Borde que espera → VS-003 | 5 |
| BRK-C-1: U+0000 → 500 con mensaje que culpa a la conexión | Medio | Baja | Bajo | No | Borde que espera → VS-005 | 5 |
| BRK-C-3: sin `DATABASE_URL`, `[shortCode]/route.ts` y `api/links/route.ts` lanzan (500 genérico de Next) | Bajo | Baja | Medio | No | Deuda (`_project/tech-debt.md`, disparador: al tocar esas rutas o la conexión a la base) | 5 |
| BRK-C-4: 2048 caracteres con `İ` crecen al pasar a minúsculas → 500 | Bajo | Baja | Bajo | No | Borde que espera → VS-005 | 5 |

### Decisión y capa
| Hallazgo | Decisión | Por qué | Capa que debió atraparlo |
|---|---|---|---|
| BRK-C-2 | Corregir ahora: la forma rara se lee como la lee el navegador (`new URL`) y da **409 `DUPLICATE_LONG_URL`** | Restricción dura | architect: los bordes de C-015 no listaban formas de escribir la misma dirección |
| BRK-U-2 | Corregir ahora: `POST /api/links` solo acepta `Content-Type: application/json`; lo demás, 400 `INVALID_BODY` (contrato §5.4 vigente) | Seguridad, llega a producción | security: se ve leyendo el manejador (cuerpo aceptado sin revisar el tipo) |
| BRK-U-1 | Corregir ahora (decisión del usuario): la descripción y la dirección corta se parten dentro de la tarjeta | Una línea de estilos | designer: el estado con texto largo sin espacios no estaba definido |
| BRK-U-3 | Borde que espera (VS-003) | Solo con respuesta lenta; se vuelve a pegar | designer: estado "escribir mientras envía" sin definir |
| BRK-U-4 | Borde que espera (VS-003) | Solo en la carga con red lenta | ninguna: aparece solo usando la app antes de cargar |
| BRK-U-5 | Borde que espera (VS-003) | El listado de VS-003 lo muestra | architect: el borde del doble clic no contemplaba recargar |
| BRK-C-1 | Borde que espera (VS-005) | Familia de caracteres invisibles | architect: caracteres de control fuera de los bordes |
| BRK-C-3 | Deuda | Solo con configuración rota | reviewer / security: `getDb()` fuera del `try`, visible en el código |
| BRK-C-4 | Borde que espera (VS-005) | Casi imposible; familia "dominio con tildes" | ninguna |

**Aprobado por el usuario el 2026-12-08** ("seguir las recomendaciones"). Ronda 1 al coder: BRK-C-2, BRK-U-2, BRK-U-1 (pasos de ronda; las reproducciones de los reportes son la base del rojo).

## Ronda 1 — corrección (2026-12-09)
- Tester A `1d7c3a8` (3 E2E en rojo, verificadas por el Manager: 498 > 320 px, 1539 > 1366 px, envío ajeno 201) → coder `928a174`…`ef3d3df` (R1-1 a R1-3, +11/−11 líneas de la app) → CI `48301038837` en verde sobre `2a8894d`: 248/248 unitarias, 82 E2E passed / 132 skipped.
- Tester B se salta: las pruebas de la ronda las escribió el tester A y la CI las corrió en verde; no hay otra tarea. Designer C se salta: capturas de `shorten.captures.spec.ts` repetidas por el Manager (app compilada): solo cambian el código corto aleatorio (estados 12 y 13), la rueda (estado 4) y ruido de ≤ 9 píxeles con diferencia 1/255 (estados 6 y 8); ningún estado aprobado cambia.
- Pega menor (sin ronda ni DT): `normalizeLongUrl` no pasa a minúsculas el usuario de `usuario@dominio` (el plan §5.1.2 decía "autoridad"); el navegador también lo distingue. Se ajusta la frase del plan.
- **Fallo repetido sin explicar:** `npm test` local agota los tiempos de PGlite (coder 2 de 6 en el lote 7 y 3 de 3 hoy; Manager 1 de 1, 13 de 248, sin procesos de prueba vivos); con `--maxWorkers=2`, 248/248; la CI, siempre en verde. Debugger propuesto (obligatorio, manual §11). **Decisión del usuario (2026-12-09): lanzarlo después de cerrar VS-001**; mientras tanto el cierre de lote local usa `npx vitest run --maxWorkers=2`.

## Ronda 1 — hallazgos del reviewer y del security (etapa 10, 2026-12-09)
Reproducidos por el Manager: REV-1 (`https://ejemplo.com/` + 400 `ñ`: 420 → 2420 caracteres normalizados, 500 y 0 enlaces), REV-2 (`new Request` con cuerpo de texto agrega `text/plain;charset=UTF-8`; con `Uint8Array`, `null`), REV-3 (`ShortApp` a mano en `AppHeader.tsx:9` y `layout.tsx:4`). Security: ninguna Crítica ni Alta; SEC-1 confirmado leyendo `next.config.ts` (sin `headers()`).

| Cambio | Impacto | Probabilidad | Costo y riesgo | Urgencia | Veredicto | Regla |
|---|---|---|---|---|---|---|
| REV-1: una dirección válida con muchas tildes o ñ da 500 (regresión de R1-1) | Alto | Baja (copiada del navegador ya viene codificada) | Medio (`normalize-long-url.ts`, Alto) | Sí (llega a producción) | **Ahora** | 4 + urgencia |
| SEC-1: el panel se puede mostrar en un marco ajeno (clickjacking) | Medio | Baja | Medio (`next.config.ts`) | Sí | **Ahora** | 5 + urgencia |
| REV-2 + mutantes de `normalize-long-url.ts:9` y `admin-auth.ts:27`: pruebas que faltan | Bajo | Baja | Bajo (solo pruebas) | No | **Ahora, gratis con REV-1** | atajo |
| REV-3: la marca fuera de `texts.ts` | Bajo | Baja | Bajo | No | **Ahora, gratis con REV-1** | atajo |
| SEC-2: sin límite de intentos con la clave temporal | Medio | Baja (clave aleatoria de 15–18 caracteres con mayúsculas, minúsculas, números y símbolos, confirmada por el usuario) | — | No | **Deuda** (disparador: VS-002 trae el límite; supuesto nuevo sobre la clave) | 5 |
| SEC-3 a SEC-7: opciones sin prohibir en las guardas de los agentes | Medio | Baja | Medio (cadena de entrega) | No | **Deuda** (disparador: lote de mantenimiento antes de la revisión de cierre de VS-002) | 5 |
| REV-4 a REV-10 (tipos copiados, constantes repetidas, README, complejidad en la CI, pruebas lentas, filtro de forma) | Bajo | Baja | Bajo a Medio | No | **Deuda**, con el disparador de cada `DT-propuesta` del reviewer | 5 |

**Aprobado por el usuario el 2026-12-09** (D-026): REV-1 con `decodeURI` (opción 1), SEC-1, REV-2 con las 3 pruebas y REV-3 → ronda 2; la deuda técnica propuesta, aprobada.

| Entrega | Commit | Nivel | Archivos que lo deciden | Revisiones | Aprobado por el usuario |
|---|---|---|---|---|---|
| Corrección ronda 2 (R2-1 a R2-4) | `7010ac6`..`61d9f74` | Alto | `normalize-long-url.ts` (reglas de entrada), `next.config.ts` (despliegue y cabeceras) | tester A → coder → CI → reviewer ∥ security (ronda 2, desde `7010ac6`). Breakers no se relanzan (regla 4: los encabezados no agregan comportamiento que un usuario use). CI `48315574018` verde sobre `61d9f74`: 271/271 unitarias, 89 E2E passed / 132 skipped | 2026-12-09 (con la ronda 2) |

## Ronda 2 — resultado de reviewer y security (2026-12-09)
- **Security:** 0 Crítica/Alta, 0 hallazgos nuevos; SEC-1 corregido (los 4 encabezados también en el 401 de `proxy.ts` y en 307/404 de `route.ts`). Pendiente que sugiere: mirar los encabezados del 401 de `/admin` en la previsualización.
- **Reviewer:** sus 3 Bloqueantes y los 3 "Sería bloqueante" corregidos; mutación 97,17 % (103/106) sobre los 3 archivos; 0 Bloqueantes nuevos. Nuevos: REV-11 y REV-12 (Deuda, reproducidos por el Manager con Node), REV-13 (clon en pruebas, Refactor futuro), REV-14 (comentario desactualizado, Refactor futuro), resto de REV-2 (caso viejo `[undefined]` con nombre engañoso, Refactor futuro).
- **Error del Manager:** el ejemplo del plan §5.1.2 `/%2541` = `/%41` es falso (`/%41` queda `/A`); el choque real es con reservados codificados dos veces (`/a%252Fb` = `/a%2Fb`).

| Cambio | Impacto | Probabilidad | Costo y riesgo | Urgencia | Veredicto propuesto | Regla |
|---|---|---|---|---|---|---|
| REV-11: `https://` + 400 `ñ` en el **usuario** + `@ejemplo.com/a` → normalizada de 2422 → 500 | Alto | Baja (casi nula) | Medio (`normalize-long-url.ts`) | No | **Borde que espera → VS-005** (familia BRK-C-1/BRK-C-4) | 4 |
| REV-12: con `…/a%2Fb` guardada, `…/a%252Fb` da 409 falso | Medio | Baja | Medio | No | **Borde que espera → VS-005** | 5 |
| REV-13, REV-14, resto de REV-2 | Bajo | Baja | Bajo | No | **Deuda** (con DT-013 y al tocar esos archivos) | 5 |

Arreglo sugerido por el reviewer para REV-11 y REV-12 juntos: decodificar solo las secuencias no ASCII (`%[89A-F]X`) también en el usuario. **Decisión del usuario pendiente** (próxima sesión): bordes a VS-005 (recomendado) o ronda 3 (la última permitida).

**Decisión del usuario (2026-12-09, sesión 2):** REV-11 y REV-12 → **bordes que esperan, VS-005** (sección 7 de `VS-001.md`); sin ronda 3. Corregido el ejemplo falso del plan §5.1.2 (L-057).

## Métricas de la slice
| Rondas | Nivel por entrega | Breakers (corregidos · bordes · descartados) | Reviewer bloqueantes | Security Crítica/Alta | Designer bloqueantes | Mutación | Debugger |
|---|---|---|---|---|---|---|---|
| 2 | Alto · Alto · Alto | 3 · 5 (+1 deuda, BRK-C-3) · 0 | 3 en la ronda 1 (+3 "Sería bloqueante"), 0 en la ronda 2 | 0 (SEC-1 Media, corregida en la ronda 2) | 0 | 97,17 % (103/106, archivos de la ronda 2) | no usado (T-007, DBG pendiente para después de la slice) |

- **Duración:** primer commit de la rama 2026-12-07 07:21 → fusión y etiqueta `v0.005.000` 2026-12-09. **Horas de trabajo** (`hours.py`, hasta la fusión): 12,6 h en 5 bloques (más 0,8 h de la Fase 0).
- **Tiempo de la suite E2E:** no se anotó por lote; al cierre, 89 pruebas en 42,4 s en la CI (corrida `48324114439`).
- **Líneas estimadas contra reales** (código de la app: `web/src` sin `*.test.ts` + `styles.css`, suma de los commits `test/feat/refactor` de cada paso):

| Lote | Estimación | Reales | Desvío |
|---|---|---|---|
| 1 (P-1, P-2) | ~95 | 77 | −19 % |
| 2 (P-3) | ~120 | 145 | +21 % |
| 3 (P-4) | ~140 | 128 | −9 % |
| 4 (P-5) | ~65 | 70 | +8 % |
| 5 (P-6) | ~170 | 217 | +28 % (aceptado sobre el límite por el usuario) |
| 6 (P-7) | ~160 | 293 | +83 % (aceptado sobre el límite por el usuario) |
| 7 (P-8, P-9) | ~110 | 104 | −5 % |
| 8 (P-10) | ~0 | 0 | — |
| Ronda 1 | ~20 | 11 | −45 % |
| Ronda 2 | ~20 | 16 | −20 % |

- **Autorrevisión (❌ en la ronda 1 de cada agente):** architect 0 · designer 0 · planner 1 (punto 9, piezas del stack que dependían del usuario) · tester 3 (punto 9 "prueba de las pruebas", lo cierra el Manager, en 3 lotes) · coder 3 (punto 13 tamaño en los lotes 5 y 6; cierre local en verde en la ronda 1 por el fallo de entorno de PGlite) · reviewer 0 · security 0 · breakers 0. Puntos no confirmados por el Manager en las etapas 1a, 2a, 4a y 7a: **no se registró la cuenta** en esta slice (se anota desde VS-002).
- **Comparación:** primera slice, sin historia previa.

## Retrospectiva de agentes
1. **¿Qué se escapó y quién debió atraparlo?**
   - BRK-C-2 (formas raras de la misma dirección) · breakers · architect · el punto de bordes no pedía "formas equivalentes de escribir la misma entrada". REV-12 es de la misma familia.
   - BRK-U-1 (palabra larga sin espacios ensancha la página) · breakers · designer · ningún punto pide el estado "texto del usuario largo sin espacios".
   - BRK-U-2 (envío desde otro sitio con `text/plain`) y SEC-1 (marcos ajenos) · breakers y security · planner · el contrato de las rutas no fijaba el tipo de contenido aceptado ni los encabezados de seguridad.
   - REV-1 (regresión de R1-1: tildes → 500) · reviewer · Manager (escribió el contrato §5.1.2 de la ronda 1 sin medir el largo después de `new URL`) y coder (sin prueba de largo con no ASCII).
   - Ejemplo falso del plan §5.1.2 (`/%2541` = `/%41`) · reviewer · Manager (L-057).
   - Dominio de producción confundido con `shortapp.vercel.app` (de otra persona) al comprobar producción · Manager · el dominio real (`shortapp-bice.vercel.app`) no estaba anotado en ningún lado (L-058).
2. **¿Qué punto no sirvió?** Sin historia suficiente (primera slice con autorrevisión).
3. **¿El cambio anterior funcionó?** No hay cambios de retrospectivas anteriores.

**Cambios propuestos a las definiciones** (pendientes de ficha `change-triage` y aprobación del usuario, T-008): (a) architect: ampliar el punto de bordes con "formas equivalentes de escribir la misma entrada"; (b) designer: ampliar el punto de estados con "texto del usuario largo sin espacios"; (c) planner: ampliar el punto de contratos con "tipo de contenido aceptado y encabezados de seguridad de cada ruta".

### Ficha `change-triage` de los cambios a las definiciones (T-008, 2026-12-09)
| Cambio | Impacto | Probabilidad | Costo y riesgo | Urgencia | Veredicto | Regla |
|---|---|---|---|---|---|---|
| (a) architect: formas equivalentes de escribir la misma entrada | Bajo: lo atrapan los breakers al final (una ronda más) | Alta: VS-002 pide un correo (`Usuario@Gmail.com ` = `usuario@gmail.com`) | Medio: 2 frases en un archivo de riesgo Alto | Sí: antes de definir VS-002 | Ahora | 5 + urgencia |
| (b) designer: estado "texto del usuario largo sin espacios" | Bajo: igual que (a) | Media: VS-002 tiene un campo de correo | Medio: igual que (a) | Sí: el designer sigue al architect | Ahora | 5 + urgencia |
| (c) planner: tipo de contenido y encabezados de seguridad de cada ruta | Bajo: lo atrapa el security al final (costó una ronda en VS-001) | Alta: VS-002 trae rutas nuevas de servidor | Medio: igual que (a) | Sí: antes de planear VS-002 | Ahora | 5 + urgencia |

**Aprobación del usuario (2026-12-09):** las tres, con nivel de riesgo **Bajo** (documentos) para esta entrega, bajado desde Alto (cadena de entrega) con su aprobación (regla 1 de `risk-levels.md`).

**Criterios de aceptación (escritos antes del cambio):**
1. `architect.md`: el punto "Bordes" y la fila 9 de la autorrevisión piden las formas equivalentes de escribir la misma entrada.
2. `designer.md`: el punto "Estados" y la fila 2 de la autorrevisión incluyen "texto del usuario largo sin espacios".
3. `planner.md`: el punto 5 "Interfaces públicas" pide, por cada ruta del servidor, el tipo de contenido aceptado (con la respuesta exacta si llega otro) y los encabezados de seguridad.
4. Ninguna frase nueva nombra el producto, el stack ni rutas del proyecto (genéricas, `→ VEGU`).
5. El diff solo toca esos 3 archivos y este reporte.

**Ruta a VEGU:** se comprueban en la retrospectiva de VS-002 ("¿El cambio anterior funcionó?"); con evidencia, se llevan a VEGU junto con T-004.
