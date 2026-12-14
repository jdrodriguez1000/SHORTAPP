# Reporte del architect — VS-003
**Fecha:** 2026-12-14

## Resumen
Definí VS-003 "Ver mis enlaces" con 2 features: **F-005 Ver mis enlaces** (listado paginado con **Abrir** y **Copiar**) y **F-006 Cerrar sesión**. Son 23 criterios (CA-45 a CA-67), 38 casos de prueba (TC-109 a TC-146) y un esbozo de 10 pasos. De los 7 pendientes, entran 2 (cerrar sesión y BRK-U-5, que el listado resuelve) y esperan 5, en un lote de mantenimiento antes de VS-004. Quedan 14 preguntas (Q-0 a Q-13), todas con recomendación; los criterios que dependen de una llevan la marca "propuesta Q-n".

## Archivos creados o modificados
- `_project/slices/VS-003.md` — objetivo, features, reglas, dependencias, fuera de alcance, riesgos, bordes que esperan, esbozo de pasos y nivel de riesgo.
- `_project/features/F-005.md` — Ver mis enlaces: CA-45 a CA-59, TC-109 a TC-133.
- `_project/features/F-006.md` — Cerrar sesión: CA-60 a CA-67, TC-134 a TC-146.
- `_project/slices/VS-003/reports/architect.md` — este reporte.

## Esbozo de pasos (resumen)
**10 pasos, el máximo.** El primero con valor funcional es **P-3**: el dueño abre el panel y ve sus 10 enlaces más recientes. P-1 (entregar una página) y P-2 (fecha de Bogotá) lo preparan y se comprueban con pruebas. F-005 ocupa P-1 a P-7, F-006 ocupa P-8 y P-9, y P-10 es el recorrido publicado. No hay infraestructura nueva.

Para caber en 10 recorté 5 de los 7 pendientes, el pegado del correo completo y el aviso de "copiar falla": 8 pasos en total. No junté pasos.

## Trazabilidad de restricciones duras
| Restricción | Feature | Casos de prueba |
|---|---|---|
| C-005 (no se borra) | F-005 | TC-133 |
| C-006 (inhabilitados fuera del listado) | F-005 | TC-115 |
| C-009 (siempre paginado) | F-005 | TC-109 a TC-115, TC-118 a TC-120, TC-124 a TC-127 |
| C-011 (código de un solo uso) | F-006 | TC-135 |
| C-012 (todo menos la redirección exige sesión) | F-005 | TC-122, TC-128, TC-129 |
| C-012 | F-006 | TC-134, TC-136, TC-137, TC-139 a TC-144, TC-146 |
| C-014 (hora de Bogotá, `DD/MM/AAAA`) | F-005 | TC-116, TC-117 |
| C-018 (cada apertura consulta a la app) | F-005 · F-006 | TC-123 · TC-146 |
| C-019 (sesión solo como huella) | F-006 | TC-138 |

Además de las que citó el Manager, aplican **C-011**, **C-018** y **C-019**. C-003 aparece solo como riesgo (una dirección nueva de la app con forma de código corto); ya la vigila `web/src/server/links/reserved-paths.test.ts`.

Valores del dominio: A-004, 10 por página (TC-111 a TC-113, TC-124); A-007, 7 días (TC-129, TC-141, TC-143).

## Pruebas que cambian (búsqueda en el código, 2026-12-14)
Busqué con `Grep` en `web/tests` y `web/src`: `/admin`, los identificadores del panel (`shorten-form`, `short-url`, `copy-button`, `copy-status`), `openPanel`, `expectPanel`, `expectEmptyState`, `querySelectorAll`, `scrollWidth`, `fullPage`, `networkidle` y todo lo que el navegador guarda.

**Cambian seguro** (rutas dentro de `web/tests/acceptance/e2e/`):
- `shorten-form.captures.spec.ts`, `shorten.captures.spec.ts` y `session-access.captures.spec.ts` (estado 8, el panel): capturan la página completa (`capture-support.ts:95`), así que todas las imágenes del panel traerán el listado y "Cerrar sesión".
- `published-journey-checks.ts:99-222` y `published-journey.spec.ts`: el recorrido publicado suma ver el enlace en el listado, copiar, abrir y cerrar sesión.

**Siguen valiendo, pero la slice las puede romper** (el planner y el designer deben respetarlas o cambiarlas a propósito):
| Prueba | Qué exige hoy | Qué cuidar |
|---|---|---|
| `shorten-checks.ts:289-313`, `440-502`, `619-627`, `834-873`; `review-round-1-checks.ts:73,102`; `session-access.spec.ts:140`; `published-journey-checks.ts:187` | Un solo `short-url`, `copy-button` y `copy-status` en la página | Las filas necesitan identificadores propios |
| `shorten-checks.ts:502` y `627` | Ningún texto "Dirección corta copiada." en la página | La confirmación de una fila solo aparece tras copiar |
| `shorten-form-checks.ts:69-99` (TC-040) | Solo dos campos para escribir en el panel | La paginación no lleva campos |
| `shorten-form-checks.ts:40-43`; `session-access.spec.ts:127`; `published-journey-checks.ts:160` | Un solo título principal, "Acortar un enlace" | El listado lleva un título de segundo nivel |
| `shorten-form-checks.ts:182-216` | Al abrir: foco en "Dirección larga" y ningún aviso de error | El listado no toma el foco |
| `shorten-form-checks.ts:335-349`; `shorten-checks.ts:864`; `review-round-1-checks.ts:60-69` | Sin desplazamiento horizontal y columna de 640 px | Las bases de prueba ya guardan direcciones y descripciones largas sin espacios: ahora se verán en el listado |
| `session-access.spec.ts:309` (TC-100) | 4 encabezados en el panel | Se suman las respuestas nuevas (TC-130, TC-145) |
| `shorten-checks.ts:100-127` | Interceptan solo los envíos de crear | Pedir el listado por la misma dirección no las afecta |

**No cambia en esta slice:** `shorten-checks.ts:592-596` (sesión rechazada al acortar → error general). Cambiará con el pendiente 6.

**Nada nuevo guardado en el navegador:** la página del listado no debe quedar en su almacenamiento, y cerrar sesión quita lo que había. Las ayudas que exigen "nada guardado" (`published-journey-checks.ts:115,193`; `session-access.spec.ts:218,230`) miran un navegador sin sesión y siguen igual. `sessionStorage` solo aparece dentro de una prueba (`session-access.spec.ts:592-605`). No hace falta una pregunta.

**Cantidades conocidas de enlaces:** ninguna prueba borra enlaces (búsqueda de `delete` y `truncate` en `web/src` y `web/tests`: 0 resultados) y la base del portátil se reutiliza (`shorten-checks.ts:45`). TC-114, TC-124 y TC-126 necesitan 0 o 10 enlaces exactos en pantalla: el plan debe decir cómo, sin borrar los del dueño.

## Preguntas para el usuario

### Q-0 — Alcance: ¿qué hacemos con los 7 pendientes?
| # | Pendiente | ¿Entra? | Por qué | Pasos que cuesta | Destino propuesto |
|---|---|---|---|---|---|
| 1 | Cerrar sesión | **Entra** (F-006) | Usted ya lo decidió para VS-003, y ahora el panel mostrará todos sus enlaces: una sesión abierta en un equipo prestado expone más | 2 (P-8, P-9) | VS-003 |
| 2 | "Ya tengo un código" (DT-017) | Espera | Es de la pantalla de entrada, no del listado; se resuelve pidiendo otro código | 1 | Lote de mantenimiento |
| 3 | BRK-U-3: se borra lo escrito durante "Acortando…" | Espera | Solo pasa con respuesta lenta; se vuelve a pegar | 1 | Lote de mantenimiento |
| 4 | BRK-U-4 y su familia: Enter antes de cargar | Espera | Solo en la carga con red lenta; son dos pantallas | 2 | Lote de mantenimiento |
| 5 | BRK-U-5: recargar durante "Acortando…" | **Entra** | Confirmado: el listado lo resuelve (CA-58, TC-132). Si se recarga antes de que termine de guardar, aparece en la recarga siguiente | 0 | VS-003 |
| 6 | La sesión vence mientras acorta | Espera | No se pierde lo escrito; falta definir qué se ve (Q-11) | 1 | Lote de mantenimiento |
| 7 | Abrir la entrada con sesión vigente | Espera | Solo gasta un envío de código; falta definirlo (Q-12) | 1 | Lote de mantenimiento |

Otros dos bordes van al mismo lote: **pegar el texto completo del correo** en el campo del código (1 paso, Q-13) y **copiar falla sin aviso** (1 paso; VS-001 lo había enviado a VS-003). El lote suma 8 pasos.

**Recomendación:** aceptar la tabla y hacer ese lote **entre VS-003 y VS-004**. La contra: VS-004 llega un poco después. Si prefiere una slice más corta, lo único que puede salir completo es Cerrar sesión (quedarían 8 pasos).

### Sobre el listado
- **Q-1 — ¿Dónde va y qué muestra cada enlace?** **Recomendación:** en la misma pantalla del formulario, con descripción, dirección corta, dirección larga y fecha de creación. Así no hace falta un menú. La contra: el panel queda más largo.
- **Q-2 — ¿Fecha con o sin hora?** C-014 pide `DD/MM/AAAA`, pero el sistema de diseño dice que las fechas del listado llevan hora. **Recomendación:** sin hora, como C-014, y corregir el sistema de diseño.
- **Q-3 — ¿Qué hace "Abrir"?** **Recomendación:** abrir la dirección **corta** en una **pestaña nueva**. El panel no se pierde y de paso se comprueba que el enlace corto funciona.
- **Q-4 — ¿Qué pasa en el listado al acortar?** **Recomendación:** muestra la página 1 con el enlace nuevo de primero, sin recargar, aunque usted estuviera en otra página.
- **Q-5 — Dos enlaces creados en el mismo instante.** **Recomendación:** primero el que se guardó de último. Casi no ocurre, pero sin regla un enlace podría repetirse o faltar entre páginas.
- **Q-6 — Páginas.** **Recomendación:** recargar conserva la página y "Atrás" vuelve a la anterior. Si se pide una página que no existe o mal escrita (`0`, `99`, `abc`, `02`), se ve la primera, sin error.
- **Q-7 — Si los enlaces no se pueden cargar.** **Recomendación:** un aviso propio, distinto del mensaje de "no hay enlaces", y el formulario sigue sirviendo.

### Sobre cerrar sesión
- **Q-8 — ¿Qué sesiones cierra?** **Recomendación:** solo la del navegador donde se pulsa; el celular sigue adentro. La contra: si pierde un equipo, no puede cerrar su sesión desde otro.
- **Q-9 — "Atrás" después de cerrar.** **Recomendación:** muestra la pantalla de entrada, nunca los enlaces.
- **Q-10 — Casos especiales.** **Recomendación:** si el servidor falla, usted sigue en el panel con un aviso, para que no crea que cerró. Si la sesión ya había vencido, se ve la pantalla de entrada sin error. Cerrar no pide confirmación.

### Para el lote de mantenimiento (pueden esperar)
- **Q-11 — La sesión vence mientras acorta.** **Recomendación:** un aviso propio ("Su sesión terminó…") con un enlace para entrar, conservando lo escrito en la pantalla. Llevarlo directo a la entrada borraría lo escrito.
- **Q-12 — Abrir la entrada con sesión vigente.** **Recomendación:** llevar directo al panel.
- **Q-13 — Pegar el texto completo del correo.** **Recomendación:** si el texto trae un solo grupo de 6 dígitos, usar ese; si trae ninguno o varios, el mensaje de forma inválida de hoy. Cambia CA-33 de F-004.

## Supuestos, decisiones o lecciones propuestas
- **Decisión:** reglas del listado y de cerrar sesión (respuestas a Q-1 a Q-10) — hoy no están en ninguna decisión y VS-004 y VS-006 las reutilizan.
- **Decisión:** lote de mantenimiento de la entrada y el formulario, entre VS-003 y VS-004 (Q-0) — evita que los 5 pendientes se arrastren a otra slice. DT-017 cambia su destino a ese lote.
- **Corrección de `design-system.md`** (Valores del dominio, fechas): `DD/MM/AAAA` sin hora en el listado, si se aprueba Q-2 — hoy choca con C-014.
- **Corrección de `roadmap.md`:** la fila VS-003 debe nombrar "Cerrar sesión" y sumar C-005, C-006, C-011, C-012, C-018, C-019 y A-007 — hoy cita solo C-009, C-014 y A-004.
- **Glosario** (para `project-context`): Listado → `linkList`; Página del listado → `page`; Cerrar sesión → `signOut`.
- **Supuestos nuevos:** ninguno. **Restricciones nuevas:** ninguna.
- **Lección (Proceso y memoria):** numerar las preguntas del architect con `Q-n` y no con `P-n` — los pasos del esbozo también son `P-n`, y en VS-002 hubo que aclararlo.

## Sugerencias fuera de alcance
- Mostrar en el aviso de "dirección repetida" el enlace que ya existe, con su botón **Copiar** — VS-004 o VS-005.
- Botón **Abrir** también en el resultado "Enlace creado" — lote de mantenimiento; con el listado ya queda a la vista.
- Cerrar todas las sesiones a la vez — slice de seguridad, si algún día pierde un equipo.

## ¿Qué de esto puede esperar a la siguiente slice?
Ya salieron los pendientes 2, 3, 4, 6 y 7, el pegado del correo, el aviso de copiar falla, la fecha de modificación, saltar a una página y cerrar otras sesiones. Lo que queda en F-005 es la fila del roadmap. F-006 no está en la fila: entra por su decisión del 2026-12-09 y es lo único que todavía puede salir completo.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 4 ❌ → corregí lo siguiente:
- Punto 10: las preguntas se llamaban `P-n`, igual que los pasos; pasaron a `Q-n` en los 3 archivos.
- Punto 3: TC-127 citaba C-002, que no está en la sección 4 de F-005, y solo cubría la dirección repetida; ahora cubre también el error de campo y el error general.
- Punto 9: CA-57 no decía qué pasa si los enlaces fallan al pasar de página; lo agregué, también en TC-131.
- Punto 16: TC-145 no exigía la respuesta exacta; ahora sí.

**Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | CA en Dado/Cuando/Entonces | ✅ | Los 23 CA leídos desde el disco, uno por uno; las viñetas de CA-47 detallan su "entonces" |
| 2 | Sin palabras vagas | ✅ | `Grep` de `rápid`, `fácil`, `adecuad`, `correct`, `bien`, `intuitiv`, `etc` en los 3 archivos: 0 resultados. La misma búsqueda sí encontró "huella", puesta como control |
| 3 | Cada restricción dura con al menos un TC | ✅ | Tabla de trazabilidad: C-005, C-006, C-009, C-011, C-012, C-014, C-018 y C-019 |
| 4 | Cada TC apunta a un CA que existe | ✅ | TC-109 → 45; 110 → 46; 111 → 46 y 47; 112 y 113 → 47; 114 → 48; 115 → 49; 116 y 117 → 50; 118 y 119 → 51; 120 → 52; 121 → 53; 122 y 123 → 54; 124 a 127 → 55; 128 a 130 → 56; 131 → 57; 132 → 58; 133 → 59; 134 y 135 → 60; 136 a 138 → 61; 139 → 62; 140 → 63; 141 y 142 → 64; 143 → 65; 144 y 145 → 66; 146 → 67. Todos los CA tienen al menos uno |
| 5 | IDs nuevos sin repetir | ✅ | Últimos usados: F-004, CA-44, TC-108. `Grep` de números mayores antes de escribir: solo la nota de VS-002 que dice que TC-109 no existía. Primeros nuevos: VS-003, F-005, CA-45, TC-109 |
| 6 | Sin tecnología | ✅ | `Grep` de los nombres del stack, "cookie", "json" y extensiones de código en los 3 archivos: 0 resultados. Los archivos de prueba se nombran solo en este reporte |
| 7 | Nombres del glosario | ✅ | `admin`, `link`, `shortUrl`, `shortCode`, `longUrl`, `description`, `isActive`, `createdAt`, `updatedAt`, `session`, `redirect`; los 3 nuevos van como propuesta |
| 8 | Valores con su supuesto vigente | ✅ | 10 por página A-004; 7 días A-007; 10 minutos del código A-006 (TC-135); 150 y 2048 caracteres A-003 y A-009 (bordes) |
| 9 | Valores límite y formas equivalentes; reglas silenciosas con TC "pegado" | ✅ | F-005: 0, 1, 9, 10, 11, 20 y 21 enlaces (TC-112, TC-114); segundo antes y exacto del cambio de día, 29 de febrero y día y mes de una cifra (TC-116); páginas 0, -1, 4, decimal, texto y enorme (TC-118). Regla silenciosa "página inválida → la primera, sin error": TC-119, con lo inválido pegado a un `2` válido. Inhabilitado mezclado con activos: TC-115. F-006: sesión vigente, vencida, inventada, ausente y cerrada dos veces (TC-142), T + 8 días − 1 minuto y T + 8 días (TC-143). El resto está en la sección 7 de `VS-003.md` |
| 10 | Bordes sin definir, como preguntas | ✅ | Q-1 a Q-13; los criterios que dependen de una dicen "propuesta Q-n" |
| 11 | Esbozo de 8 a 10 pasos, una naturaleza, verificable | ✅ | 10 pasos con naturaleza y valor; sin infraestructura nueva |
| 12 | Pruebas afectadas por búsqueda; "nada guardado" | ✅ | Sección "Pruebas que cambian", con archivo y línea; la slice no guarda nada nuevo en el navegador |
| 13 | Diseño `Pendiente — designer` | ✅ | F-005 línea 38 y F-006 línea 33 |
| 14 | Nivel de riesgo con su tipo | ✅ | `VS-003.md` sección 9: Alto por (3), (4), (1) y (2) |
| 15 | Alcance de la fila; "¿qué puede esperar?" | ✅ | Sección anterior. Excepción declarada: F-006, por decisión del usuario del 2026-12-09 |
| 16 | Prueba del tester por CA | ✅ | Sí en los 23, con lo que fijan otros por regla: los textos exactos, el designer (sección 5); las respuestas exactas y cómo simular fallas o vencimientos, el plan. Los "propuesta Q-n" llevan escrito el valor recomendado |

STATUS: DONE

# Correccion 1

**Fecha:** 2026-12-14 · Corrige el párrafo "Cantidades conocidas de enlaces" y el punto 12 de la autorrevisión.

**El error.** Escribí que ninguna prueba borra enlaces y que la búsqueda daba 0 resultados. Es falso. La búsqueda llevaba un filtro de archivos (`{src,tests}/**/*.ts`) que no encontró ningún archivo, y di el 0 por bueno sin un control. La repetí sin ese filtro y sin distinguir mayúsculas, con `delete`, `truncate`, `drop table` y `drop schema`: **33 resultados**, 24 en `web/tests` y 9 en `web/src`. No hay ningún `truncate`.

## Qué borra cada resultado y en qué base

**Base propia en memoria** (la crea `createTestDb`, nace vacía y desaparece al terminar; no toca la base de desarrollo). Rutas de `web/tests` dentro de `acceptance/integration/`:
| Archivo y línea | Qué borra |
|---|---|
| `create-link-support.ts:123` | **Todos los enlaces**, antes de cada caso (`withDb`) |
| `create-link-cases.ts:85` | **La tabla de enlaces completa**, a propósito, para simular una falla; en una base solo de ese caso (líneas 469-488) |
| `session-access.test.ts:46` | Sesiones; usa el `withDb` de arriba, así que también vacía los enlaces |
| `login-lockout.test.ts:51-54` | Códigos, sesiones, pedidos de código y bloqueo |
| `request-code-cases.ts:82-83, 390, 406` | Códigos y sesiones |
| `request-code-limits-cases.ts:59, 60, 62` | Códigos, sesiones y pedidos de código |
| `verify-code-cases.ts:66-68, 73` | Códigos, sesiones, pedidos de código y bloqueo |
| `web/src/server/auth/access-code.test.ts:55` | Códigos |
| `web/src/server/auth/code-request-limits.test.ts:28` | Pedidos de código |
| `web/src/server/auth/login-lockout.test.ts:19` | Bloqueo |
| `web/src/server/auth/session.test.ts:21, 67` | Sesiones |
| `web/src/server/auth/verify-access-code.test.ts:23, 24, 26` | Sesiones, códigos y bloqueo |
| `web/src/server/links/create-link-handler.test.ts:88` | La tabla de sesiones completa, para simular una falla |

**Base real** (la de `DATABASE_URL`: en el portátil, la rama `dev`; en la CI, el PostgreSQL de esa corrida):
| Archivo y línea | Qué borra |
|---|---|
| `web/tests/acceptance/e2e/access-support.ts:48-50, 52` | Códigos, sesiones, pedidos de código y bloqueo. **No borra enlaces.** Se niega a correr contra `BASE_URL` |
| `web/tests/acceptance/concurrency/support.ts:86` | Las mismas 4 tablas, las de la lista de la línea 83. **No borra enlaces.** Se niega a correr contra `BASE_URL` |
| `web/tests/acceptance/concurrency/request-code-burst.test.ts:117` | Bloqueo |

Ningún archivo de la app borra datos: los 9 resultados de `web/src` son de pruebas (C-005 se cumple).

## ¿Cambia la conclusión sobre la base del portátil?
**La conclusión central se mantiene:** nada borra los enlaces de la base `dev`, así que se acumulan y las pruebas de pantalla no pueden suponer una cantidad. **Cambian tres cosas:**
1. **El problema es solo de las E2E.** Los casos de integración con cantidades (TC-110 a TC-112, TC-115, TC-118, TC-119, TC-128) parten de una base vacía propia y no necesitan nada especial.
2. **Mi lista de casos afectados estaba corta.** Necesitan una cantidad exacta en pantalla: TC-109 (3), TC-113 (21), TC-114 (0), TC-120 (11), TC-124 (10), TC-126 (0), TC-129 (11), TC-134 (1) y TC-137 (11). TC-122, TC-125, TC-127 y TC-131 solo necesitan que exista la página 2.
3. **Hay dos riesgos que no había dicho:**
   - Las E2E y el grupo `pg` **borran las sesiones de `dev`**. Correrlos cierra la sesión local del dueño y, si los dos corren a la vez, una prueba de F-005 o F-006 puede perder la suya. Entre sí, las E2E no se cruzan (`workers: 1`).
   - **Hay dos funciones llamadas `withDb`:** la de integración vacía los enlaces de una base en memoria, y la de las E2E (`access-support.ts:28`) abre la base real. Copiar el patrón "vaciar enlaces" a una E2E borraría los enlaces de `dev`. El plan debe prohibirlo de forma expresa.

## Cambios en otros archivos
- **`VS-003.md`, sección 6 (Riesgos): sí necesitaba ajuste.** El primer riesgo decía que "las bases de prueba" se reutilizan, y eso solo vale para las de pantalla; lo reescribí con las cantidades completas. Agregué el riesgo de las sesiones borradas.
- **F-005 y F-006:** sin cambios.

**Lección propuesta (Proceso y memoria → VEGU):** una búsqueda que da 0 resultados no prueba nada sin un control: se repite con un texto que sí existe, con el mismo filtro y la misma carpeta. Es la segunda vez: en VS-002 reporté el mismo error. Como se repite, propongo atajarlo en el origen, con una frase en la lista de la sección 3b de la definición del architect.

## Autorrevisión después del cambio
Repasé los 16 puntos contra el disco. Cambian estos:
| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 12 | Pruebas afectadas por búsqueda; "nada guardado" | ✅ (antes lo marqué ✅ con una evidencia falsa) | Los 33 resultados clasificados arriba por archivo, línea y base. Control: el conteo aparte de `delete` y `truncate` en `web/tests` da 23, más 1 `DROP TABLE` = 24. Las demás búsquedas de ese punto no llevaban el filtro fallido y trajeron resultados con línea |
| 2 y 6 | Sin palabras vagas ni tecnología | ✅ | Repetí las dos búsquedas tras editar `VS-003.md`: solo sale "huella" en F-006, el control |

Los otros 13 siguen en ✅ sin cambio: no se tocó ningún criterio, caso, ID, valor, pregunta ni paso, y la búsqueda en disco confirma CA-45 a CA-67, TC-109 a TC-146, P-1 a P-10, las dos marcas `Pendiente — designer` y la línea del nivel Alto.

STATUS: DONE
