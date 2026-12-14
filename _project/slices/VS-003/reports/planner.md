# Reporte del planner — VS-003
**Fecha:** 2026-12-14

## Resumen
Plan escrito en `_project/slices/VS-003/plan.md`: los **10 pasos del esbozo aprobado**, sin agregar, partir ni juntar, en **6 lotes** de ~85 a ~175 líneas (límite: ~200). Orden: servidor y fecha (lote 1) → ver los enlaces (2) → pasar de página y enlace nuevo (3) → copiar y abrir (4) → cerrar sesión en el servidor (5) → botón y recorrido publicado (6). Sin dependencias, tablas, índices ni variables de entorno nuevas.

No corrí pruebas ni código: mi rol no lo permite. Queda **una comprobación pendiente antes del lote 2**, la prueba de humo H-1 del Manager (plan §9, R-1).

## Cómo quedaron los 7 puntos del paquete
| # | Punto | Respuesta corta | Plan |
|---|---|---|---|
| 1 | Cantidades exactas, sesión vencida y falla | Base **en memoria** con los manejadores reales; la sesión se vence cambiando su fecha en `sessions`; la falla sale de una base en memoria cerrada. Prohibido vaciar `links` de la base real, con una búsqueda del Manager en cada cierre | §5.6, §2.4 |
| 2 | Pasar de página sin recargar | El navegador pide los enlaces y cambia la dirección con `history.pushState`. "Atrás" tras recargar no está garantizado por la documentación: H-1, con salida prevista | §5.4, R-1 |
| 3 | Contrato de las rutas | `GET /api/links` (misma dirección de hoy) y `POST /api/sign-out` (con guion, sin forma de código corto). Otro sitio no puede cerrar: 400 por formulario, 405 por enlace | §5.2, §5.3 |
| 4 | Empate de `createdAt` | Orden por `createdAt` y luego por `id`, que ya existe. **Sin cambios en la base** | P-1 |
| 5 | **Abrir** sin carga anticipada; identificadores propios | Enlace `<a>` normal; identificadores nuevos por fila | P-7, §5.5 |
| 6 | Capturas | Por lote, en 4 anchos y 2 modos, siempre con enlaces inventados | §5.8 |
| 7 | Pruebas que cambian | 4 archivos de capturas, el recorrido publicado y una ayuda de sesión. El architect nombró 3 de capturas; el cuarto, `duplicate-open.captures.spec.ts`, también muestra el panel | §5.9 |

La tabla del piloto (preparar el lote siguiente mientras se construye) está en §4.1: se puede para los lotes 4, 5 y parte del 6; no para el 2 ni el 3.

## Librerías verificadas
Ninguna nueva. Comportamiento comprobado con Context7 el 2026-12-14:

| Librería | Versión | Fuente (ID de Context7) | Para qué |
|---|---|---|---|
| Next.js | 16.4.5 | `/vercel/next.js/v16.4.5` | Cambiar la dirección sin recargar; `no-store` en páginas dinámicas; 405; `<a>` sin carga anticipada |
| Playwright | 1.64.1 | `/microsoft/playwright/v1.64.1` | Interceptar peticiones; no puede probar la memoria de "Atrás" del navegador |

## Piezas del stack por decidir
- Ninguna.

## Lo que debe hacer el usuario
- Aprobar el plan y responder QP-1 a QP-3.
- Saber que correr las pruebas de pantalla cierra la sesión abierta en su portátil (ya pasaba).
- Lote 6: el recorrido a mano en la previsualización, en portátil y celular. Lo más importante es que **"Atrás" no muestre los enlaces** después de cerrar sesión: ninguna prueba automática lo confirma. Sin enviar capturas con enlaces reales.

## Preguntas para el usuario
- **QP-1 — ¿Puede verse "Cargando…" un momento al abrir el panel?** El panel abriría al instante con el formulario listo, y los enlaces llegarían enseguida. El diseño aprobado no dibuja ese momento: propongo el título "Mis enlaces" y una tarjeta con el texto ya aprobado `Cargando…`. **Recomiendo que sí:** la página nunca lleva enlaces escritos dentro, lo que ayuda a que "Atrás" no los muestre, y se pueden probar las cantidades exactas y las fallas sin tocar sus datos. **En contra:** un parpadeo breve al abrir. **Alternativa:** que el servidor mande la página ya con los enlaces; no habría parpadeo, pero el panel esperaría a la base para abrir, y habría que rehacer P-3 a P-5 y buscar otra forma de probar esos casos.
- **QP-2 — ¿Al cerrar sesión se borra su registro en el servidor?** Es el primer borrado de la app. La regla de no borrar (C-005) es solo para enlaces. **Recomiendo borrarlo:** es lo más simple y no cambia la base. **En contra:** no queda constancia de cuándo se cerró. **Alternativa:** marcarlo como cerrado, que exige una columna nueva.
- **QP-3 — ¿Qué deudas se atienden aquí?** **Recomiendo** resolver DT-027 en P-8 (mover una constante, ~5 líneas, en archivos que ese paso ya toca) y dejar DT-022 (unir los botones con rueda) para el mantenimiento después de VS-003: P-5 solo agrega un aviso a `ShortenForm`, y unir botones tocaría pantallas ya aprobadas. **En contra:** mientras tanto, la rueda queda escrita en más sitios.

## Decisiones o lecciones propuestas
- **Decisión** — El listado lo pide el navegador a `GET /api/links`; la página del panel responde con `no-store` y sin datos de enlaces — sustenta CA-56 y CA-62 (depende de QP-1).
- **Decisión** — Cerrar sesión borra la fila de `sessions`; un rechazo nunca lleva `Set-Cookie` — si lo llevara, otro sitio podría sacar al dueño (depende de QP-2).
- **Decisión** — Las E2E con cantidades exactas usan una base en memoria con los manejadores reales; nunca se vacía `links` en la base real — protege los datos del dueño.
- **Lección** — Playwright apaga la memoria de "Atrás/Adelante" y no permite probarla: se simula el evento `pageshow` y lo real se confirma en el dispositivo.
- **Lección** — Cuando una pantalla empieza a mostrar datos guardados, se buscan **todas** las capturas que la muestran, no solo las de su feature — aquí faltaba una en la lista inicial.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 8 ❌ → corregidos: momento del rojo de `LIST-3`; comando de búsqueda mal escrito dentro de una tabla; cuarto archivo de capturas; base de cada prueba incompleta; "Atrás" durante "Cargando…"; origen de los estilos; rojo de integración de P-8; cuerpo del 405, que no está confirmado por la documentación y ya no se fija · **Ronda 2:** 1 ❌ (punto 15: cómo guarda el apoyo la sesión si la prueba entra con `openPanel`) → corregido en §5.6 y revisado solo ese párrafo, porque no hay ronda 3

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Pasos del esbozo | ✅ | P-1 a P-10 con el nombre y la naturaleza de `VS-003.md` §8 |
| 2 | Campos de cada paso | ✅ | Los 10 tienen feature y casos, capa, archivos, prueba primero, lecciones, reglas y terminado |
| 3 | El rojo dice qué falla y por qué | ✅ | Uno por paso; `LIST-3` dice contra qué versión se corre; TC-127, 132, 144 y 146, que pueden pasar antes, están justificados |
| 4 | Todos los TC | ✅ | 38 de 38 en §7.1 (TC-109 a TC-146) |
| 5 | Archivos existentes y nuevos | ✅ | `Glob`: los que se modifican existen; ninguno de los nuevos existe |
| 6 | Nada fuera de la slice | ✅ | §7.2; lo único extra es DT-027, como pregunta (QP-3) |
| 7 | Lotes ≤ ~200 | ✅ | ~115, ~175, ~150, ~90, ~85 y ~105, cada uno con su referencia |
| 8 | Librerías verificadas | ✅ | Ninguna nueva; ID y fecha en §2.2 |
| 9 | Stack sin decidir | ✅ | Ninguna pieza |
| 10 | Interfaces completas | ✅ | §5.1 a §5.5: funciones, respuestas, identificadores y comportamientos con tiempo |
| 11 | Textos exactos | ✅ | §6 comparado con F-005 §5.3, F-006 §5.3 y la maqueta; "…" y "·" con su código |
| 12 | Lecciones y reglas de carpeta | ✅ | Citadas por paso; `reserved-paths.test.ts`, `vitest.config.mts` y ESLint revisados |
| 13 | Lo que ya se escapó antes | ✅ | P-5 no reescribe campos; confirmación en un solo archivo (`CopyStatus.tsx`); DT-027 sin deudas "junto con"; mutación indicada en cada archivo con reglas; condiciones defensivas con prueba |
| 14 | Variables, aprobación y comandos del Manager | ✅ | Solo nombres; `Pendiente`; §2.4 con los comandos exactos |
| 15 | Prueba del tester | ✅ | Corregido en la ronda 2; cada TC tiene su contrato, y §5.6 dice qué base usa cada prueba de pantalla |
| 16 | Prueba del coder | ✅ | Cada paso nombra archivos, comportamiento y terminado. P-3 a P-5 cambian si la respuesta a QP-1 es "no" |

STATUS: DONE

# Correccion 1
**Fecha:** 2026-12-14 · **Origen:** revisión del Manager. Los dos puntos eran errores míos. No corrí pruebas: lo de abajo sale de leer el código de las pruebas y la documentación.

## 1. Pruebas que cuentan peticiones al abrir el panel
**El cruce es posible, aunque no en el caso normal.** Un matiz sobre lo que se describió: la comprobación no cuenta justo después de abrir; antes espera `networkidle` (línea 229), es decir, 500 ms sin conexiones. Con la petición del listado en curso no hay calma, y la prueba espera. Pero si React tarda más de 500 ms en arrancar, la calma llega antes de que salga la petición, y esta cae dentro del conteo. El resultado es una falla intermitente, más probable en `next dev` o con el equipo cargado.

**Qué se hace (plan §5.9 y P-3):** el **tester**, en **P-3** y en el commit `test(acceptance)` del lote 2, agrega `expectLinkListSettled(page)` a `shorten-form-checks.ts` y la llama antes de empezar a contar. El filtro no cambia: sigue prohibido todo `GET` o `POST` a `/api/links` desde que el listado respondió. Dos controles demuestran que no se debilitó. Las 4 pruebas de Enter quedan en rojo hasta que el coder termine P-3.

**Las demás pruebas, con el mismo criterio** (tabla completa en §5.9):
- **Otro cruce, que nadie había señalado:** `answerNextPost` intercepta `/api/links` una sola vez. Mi contrato pedía el listado **sin `?`** al abrir `/admin`, así que esa petición podía gastar el único uso y el `POST` llegaría al servidor real. Se arregla en el contrato, no en la prueba: el navegador siempre pide `/api/links?page=…`. Lo comprueban `LIST-1` y TC-124.
- `JOURNEY-3` revisa que no haya ningún 401 **antes** de cerrar la sesión.
- Las demás filtran por `POST` o no cuentan peticiones del listado: no cambian.

## 2. QP-2 corregida (reemplaza la de arriba)
**¿Cómo se cierra la sesión en el servidor?** Decir que la alternativa exigía una columna nueva era falso: hay dos formas que no cambian la base.

| Opción | A favor | En contra |
|---|---|---|
| **A. Borrar la fila (recomendada)** | Lo más simple: un borrado, sin reloj ni condiciones | No queda constancia del cierre. Es el primer borrado de la app (C-005 es solo para enlaces) |
| B. Poner la hora del cierre en `expires_at` | Queda la fila con la hora del cierre, y no se borra nada | La columna significa dos cosas: venció o se cerró. Solo puede tocar sesiones vigentes, para no mover la fecha de una ya vencida. Las filas se quedan guardadas |
| C. Columna propia (`closed_at`) | Lo más claro si se quiere un historial | Exige una migración |

**Mi recomendación no cambia, pero la razón sí:** "no cambia la base" ya no distingue A de B. Queda la simplicidad, y que nadie pidió un historial de cierres. **Si quiere poder ver cuándo se cerró una sesión, la indicada es B.** Elegirla solo cambia `closeSession` y su prueba en P-8; respuestas, pantallas, lotes y TC siguen igual.

## Los 16 puntos, releídos contra el disco
Cambian estos; los otros 9 siguen en ✅ con la misma evidencia.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 3 | El rojo dice qué falla y por qué | ✅ | P-3 declara el rojo de las 4 pruebas de Enter y su causa |
| 8 | Librerías verificadas | ✅ | Playwright 1.64.1, `/microsoft/playwright/v1.64.1`, 2026-12-14: `networkidle` y patrones de dirección. No dice si `times: 1` se gasta al dejar pasar una petición; por eso el plan dice "podría" y evita el caso |
| 10 | Interfaces completas | ✅ | Estaba mal: faltaba fijar la dirección exacta al abrir. Ahora, §5.4 (puntos 1 y 5) y `expectLinkListSettled` en §5.9 |
| 12 | Lecciones y reglas de configuración | ✅ | `playwright.config.ts` revisado: `workers: 1`, así que ninguna prueba borra la sesión de otra a mitad de camino |
| 13 | Lo que ya se escapó antes | ✅ | Estaba mal: §5.9 decía "sin tocarlas" sin cruzarlo con la petición nueva. Ahora, tabla de 6 cruces y riesgo R-11; la espera vive en un solo archivo |
| 15 | Prueba del tester | ✅ | §5.9 dice quién, en qué paso, cómo y con qué controles |
| 16 | Prueba del coder | ✅ | §5.4 fija la dirección exacta de cada petición; P-8 dice qué cambia si se elige B |

Los lotes y sus estimaciones no cambian: lo nuevo es código de pruebas, más una regla en una petición que ya estaba en el plan.

**Lección propuesta** — Cuando una pantalla empieza a pedir datos al abrir, se revisan las pruebas que **cuentan o interceptan** esa dirección, no solo las que miran la pantalla.

STATUS: DONE
