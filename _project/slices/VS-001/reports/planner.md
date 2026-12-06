# Reporte del planner - VS-001
**Fecha:** 2026-12-06

## Resumen
Plan en `_project/slices/VS-001/plan.md`: los **10 pasos del esbozo aprobado** (P-1 a P-10), con los mismos números, nombres y naturaleza, sin agregar, partir ni juntar ninguno, en **8 lotes** de entre ~0 y ~170 líneas de código de la app.

El orden es: página publicada y CI (lote 1) → panel con clave (2) → formulario (3) → almacén (4) → servidor que guarda (5) → resultado y mensajes en pantalla (6) → repetidas y redirección (7) → recorrido publicado y prueba en el celular (8).

El plan responde los 6 pedidos del Manager:
- **(1)** 401, `WWW-Authenticate` y `{"error":"UNAUTHORIZED"}` (§5.4).
- **(2)** 307 con `Cache-Control: no-store` (§5.4).
- **(3)** 400 `VALIDATION_FAILED` con `fields` por campo (§5.4).
- **(4)** `updatedAt` igual a `createdAt` al crear (P-6).
- **(5)** Códigos de 6 caracteres alfanuméricos, rutas de otra forma, prioridad de rutas de Next.js y `reserved-paths.test.ts` (P-9).
- **(6)** Migraciones con drizzle-kit (P-5).

También propone dónde publicar la página de avance (§8).

## Librerías verificadas
| Librería | Versión | Fuente (ID de Context7) | Para qué |
|---|---|---|---|
| Next.js | 16.4.5 | `/vercel/next.js/v16.4.5` (2026-12-06: `proxy.ts` con `matcher` y respuesta 401 directa, Node.js por defecto; `redirect` y `notFound`; guía de Vitest; opciones de `create-next-app`, incluida la de `AGENTS.md`) | Pantalla + servidor |
| Drizzle ORM | 0.45.4 | `/drizzle-team/drizzle-orm/0.45.4` (controladores `node-postgres` y `pglite`) | Acceso a datos |
| drizzle-kit | 0.31.x | `/drizzle-team/drizzle-orm` (versión `drizzle-kit_0.31.5` en la lista) y `/drizzle-team/drizzle-orm-docs` (`generate --name`) | Migraciones |
| PGlite (`@electric-sql/pglite`) | 0.6.x | `/electric-sql/pglite` (versión 0.6.0 en la lista); uso con Drizzle en el changelog 0.30.6 de Drizzle | Base en memoria para las pruebas |
| `pg` + `@vercel/functions` (`attachDatabasePool`) | La estable al instalar (se registra del lockfile) | `/websites/neon` (guía "vercel-connection-methods": Drizzle + `pg` Pool + `attachDatabasePool`). **La versión no la da Context7** | Conexión a Neon desde Vercel |
| Neon (servicio) | Plan Free | `/websites/neon` (2026-12-06): 0 USD, 10 ramas por proyecto, 100 CU-hora al mes, 1 GB por proyecto, se suspende tras 5 min | Base PostgreSQL |
| Vercel (servicio) | Hobby | `/websites/vercel` (2026-12-06): "Protection Bypass for Automation" en todos los planes y su uso con Playwright | Alojamiento |
| Vitest | 5.0.3 | `/vitest-dev/vitest/v5.0.3` (`include`, `passWithNoTests`, `environment`, `alias`) | Unitarias e integración |
| Playwright (`@playwright/test`) | 1.64.1 | `/microsoft/playwright/v1.64.1` (`httpCredentials`, `grantPermissions` con su advertencia, `webServer`) | E2E |
| React, TypeScript, ESLint | Las que fije `create-next-app@16.4.5` | No se fijan a mano; se registran del `package.json` generado | — |

## Piezas del stack por decidir
Todas están en el plan, §2.1, con su razón y alternativas. El usuario debe confirmarlas o cambiarlas:
- **Framework:** Next.js 16.4.5 (App Router, `src/`). Alternativas: Vite + React con funciones de Vercel aparte; React Router 7.
- **Base de datos:** PostgreSQL en Neon Free, con ramas `main`, `preview` y `dev`. Alternativas: Supabase; Prisma Postgres.
- **Acceso a datos y migraciones:** Drizzle ORM + drizzle-kit con `pg`. Alternativas: Prisma; `node-pg-migrate`.
- **Pruebas:** Vitest 5 + PGlite (integración sin internet ni Docker) y Playwright 1.64 en **un solo dispositivo**: Chromium de escritorio 1366 × 768 (llena la regla 6 del roadmap). Alternativas: base de Neon de pruebas; Docker.
- **CI:** GitHub Actions, con PostgreSQL 17 de servicio para las E2E.
- **Estilos:** CSS propio en `web/public/styles.css`, sin librería. Alternativas: Tailwind; CSS Modules. **Contra:** exige apagar la regla de ESLint `@next/next/no-css-tags`.
- **Carpeta del código:** `web/`. **"Código de la app"** = `web/src/` + `web/public/styles.css`.
- **Versión mínima de los navegadores:** las dos últimas de Chrome y Edge (Windows), y de Chrome Android y Safari iOS.
- **Node.js:** la LTS que Vercel ofrezca por defecto; se registra en P-1.
- **Comandos** (tabla del plan §2.1) y **guardas** del coder y del tester (§2.6).
- **Herramienta de mutación:** sin decidir. **Recomiendo no agregarla en VS-001** (sería otra dependencia en la walking skeleton) y decidirla al cerrar la slice. Mientras tanto, el reviewer aplica la prueba del saboteador sobre los archivos marcados "entra en la mutación: sí".

## Lo que debe hacer el usuario
- **P-1:** importar el repositorio en Vercel con **Root Directory = `web`**, y abrir la dirección publicada en el portátil y en el celular.
- **P-1:** decidir sobre la protección de Vercel en las previsualizaciones (pregunta 3) y aplicarla en *Settings → Deployment Protection*.
- **P-3:** elegir el usuario y la clave temporales (distintos a los de la CI) y ponerlos en Vercel (Production y Preview) y en `web/.env.local`, sin dictarlos en el chat.
- **P-5:** crear la cuenta Free de Neon, el proyecto `shortapp` y las ramas `preview` y `dev`, y copiar las cadenas de conexión **con pool** a Vercel y a `web/.env.local`.
- **P-10:** hacer el recorrido a mano desde el celular y entregar las capturas o el video.

## Preguntas para el usuario
1. **¿Aprueba el stack propuesto** (sección anterior)? Recomiendo aprobarlo tal cual. **Contra principal:** son varias piezas nuevas para aprender a la vez (Next.js, Drizzle, Neon, Vitest, Playwright). El plan las introduce de una en una, cada una en el paso que la necesita.
2. **Página de inicio (`/`):** P-1 pide "una página con el nombre ShortApp", pero no tiene diseño aprobado. **Recomiendo** que muestre solo la cabecera `AppHeader` con "ShortApp" (pestaña `ShortApp`), sin más texto, y que el designer la revise en la revisión visual. **Alternativa:** que `/` lleve al panel (`/admin`), lo que mostraría la ventana de usuario y clave a cualquiera que abra el dominio.
3. **Protección de Vercel en las previsualizaciones:** **recomiendo desactivarla**. El panel ya tiene su usuario y clave, y la redirección debe ser pública (C-012). Con la protección activa, el celular y las personas sin cuenta de Vercel no pueden abrir la previsualización, y el panel pediría dos ingresos. **Contra:** cualquiera con la dirección de una previsualización la ve (con su propia base `preview`, sin datos reales). **Alternativa:** mantenerla, usar el secreto de "Protection Bypass for Automation" en las E2E y hacer la prueba del celular en producción, después del PR.
4. **Migraciones en Vercel:** **recomiendo aplicarlas solas en cada despliegue** (`vercel-build`), cada entorno en su rama de Neon. **Contra:** si una migración falla, falla el despliegue (sigue la versión anterior). **Alternativa:** que el Manager las aplique a mano antes de cada publicación.
5. **Página de avance:** **recomiendo GitHub Pages** con un workflow que publica solo `_project/status.html`, en `https://jdrodriguez1000.github.io/SHORTAPP/`. **Contra:** es pública, como el repositorio. **Alternativas:** `/status.html` dentro de la app; un proyecto de Vercel aparte.
6. **`updatedAt` al crear = `createdAt`** (el mismo instante). Recomiendo esta opción: "nunca editado" se ve porque las dos fechas coinciden, y la columna nunca queda vacía.
7. **Comportamientos provisionales de bordes que esperan** (plan, R-10; sin pruebas en esta slice, se definen en VS-005):
   - un tabulador o salto de línea **en medio** de la dirección se rechaza;
   - en la descripción solo se quitan los espacios (no los tabuladores);
   - un emoji cuenta 1 carácter;
   - `https://ejemplo` y `localhost` se rechazan, y las IP se aceptan;
   - de `/a//` se quita una sola barra.

   ¿Está de acuerdo con que queden así hasta VS-005?

## Decisiones o lecciones propuestas
- **Decisiones del stack:** una `D-XXX` por cada pieza de "Piezas del stack por decidir", al aprobar el plan.
- **Término nuevo del glosario:** "Dirección normalizada" → `normalizedUrl` (columna `normalized_url`). Es la versión de la dirección larga que se compara según C-015. La pide C-015 ("una versión normalizada única para comparar"), pero no tenía nombre en el glosario.
- **Decisión:** contratos de respuesta del servidor con un **código de error en inglés** (`UNAUTHORIZED`, `VALIDATION_FAILED`, `INVALID_FORMAT`, `TOO_LONG`, `REQUIRED`, `DUPLICATE_LONG_URL`, `INVALID_BODY`, `INTERNAL_ERROR`) y el texto en español **solo en la pantalla** (`texts.ts`). Por qué: cumple `engineering-proyecto.md` (código HTTP + código exacto en el servidor) y deja los textos en un solo archivo.
- **Decisión:** redirección = **307 + `Cache-Control: no-store`** (contrato de C-018 y CA-18).
- **Borde que espera (nuevo, para el architect y el usuario):** las rutas de varios segmentos (`/a/b`) muestran el 404 por defecto de Next.js y no "Enlace no encontrado" (R-9). Slice propuesta: VS-006, junto con "Enlace inhabilitado".
- **Lección (Herramienta) → VEGU:** "La herramienta de creación de proyectos de Next.js 16 ofrece crear su propio `AGENTS.md`; en un proyecto VEGU hay que responder **No**, o chocaría con el `AGENTS.md` del proyecto." Por qué: lo muestra la documentación vigente de `create-next-app`.
- **Pedido al Manager (pruebas de humo con su control, antes del lote 1):**
  - **(R-4) Portapapeles:** en Chromium sin pantalla, con `grantPermissions(["clipboard-read","clipboard-write"])`, escribir y leer el portapapeles. **Control:** sin el permiso, la lectura falla.
  - **(R-5) Redirección guardada:** con CDP (`Network.requestWillBeSent`), una 301 de control abierta dos veces marca `fromDiskCache = true` la segunda vez.

  El plan trae la alternativa por si alguna no funciona. Lo que solo confirma el dispositivo va al cierre del lote 1 (P-1) y al lote 8 (P-10).

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 4 ❌ → (1) el rojo de P-2 era ambiguo: ahora usa la rama temporal `ci-red-check` desde el commit en rojo; (2) el rojo de P-9 (`reserved-paths`) era confuso: ahora tiene un caso de control explícito; (3) P-1 pedía al coder borrar archivos, y su guarda no lo permite: ahora lo hace el Manager al cierre del lote 1, después del rojo, para que el rojo sea por el título y no por un error de compilación; (4) la plantilla ignora `.env*` y no se versionaría `.env.example`: el Manager agrega `!.env.example` en la preparación. · **Ronda 2:** 1 ❌ → P-2 repetía un cambio de `package.json` que ya hace la preparación; corregido. Al terminar la ronda 2 quedan en ❌ solo los puntos que dependen de una decisión del usuario (punto 9).

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Pasos del esbozo | ✅ | P-1 a P-10 con el mismo nombre y naturaleza que `VS-001.md` §8. Ninguno agregado, partido ni juntado |
| 2 | Campos de cada paso | ✅ | Cada paso tiene: feature y `TC`, capa, archivos, prueba que va primero, criterio de terminado, y lecciones o reglas de carpeta donde aplican |
| 3 | Rojo con qué falla y por qué | ✅ | Una línea "Rojo esperado" por paso, con el estado previo contra el que corre (plantilla, 404 de la ruta inexistente, envío que no hace nada, 500 por el índice, rojo de control con clave equivocada en P-10) |
| 4 | Todos los `TC` en la trazabilidad | ✅ | §7.1: los 57 casos (TC-001 a TC-057) aparecen; ninguno sin paso |
| 5 | Archivos a modificar existen / nuevos no chocan | ✅ | `web/` no existe (Glob en la raíz: solo `_project`, `_persistence`, `.claude` y `.gitignore`). Los archivos "a modificar" de P-1 (`layout.tsx`, `page.tsx`, `eslint.config.mjs`) los crea `create-next-app` en la preparación (§2.5) |
| 6 | Nada fuera de la slice | ✅ | §7.3, archivo → paso. La página de avance (§8) queda **fuera** de la slice, como propuesta del Manager, sin líneas ni pasos |
| 7 | Lotes ≤ ~200 líneas con estimación y referencia | ✅ | §4: 95, 120, 140, 65, 170, 160, 110 y 0, cada uno con su referencia (la maqueta aprobada, porque es la primera slice) |
| 8 | Versiones verificadas con Context7 | ✅ (con nota) | Tabla "Librerías verificadas", con ID y fecha. `pg` y `@vercel/functions`: el uso está verificado, pero Context7 no da su versión; queda la del lockfile, registrada al instalar (dicho en la tabla, no sale de memoria) |
| 9 | Ninguna pieza del stack elegida en silencio | ❌ (depende del usuario) | Todas propuestas en "Piezas del stack por decidir" y en el plan §2.1, con alternativas. Falta la decisión del usuario (pregunta 1) |
| 10 | Interfaces completas | ✅ | §5.1 a §5.5: 9 funciones con parámetros, resultado y errores; la tabla `links`; 3 rutas con sus respuestas exactas; 20 identificadores de prueba; "Comportamientos con tiempo: ninguno" |
| 11 | Textos exactos letra por letra | ✅ | Búsqueda en el plan de los 12 textos largos y especiales de F-001 y F-002 §5.3: los 12 están (líneas 165 a 467). "…" (U+2026) y "·" (U+00B7) nombrados en §6 |
| 12 | Lecciones citadas y reglas de carpeta buscadas | ✅ | L-002 en P-9. "No hay lecciones de tiempos ni fechas" dicho en las convenciones. Reglas: un solo `proxy.ts` y su `matcher` (doc de Next 16), `route.ts` ≠ `page.tsx`, `include` de Vitest contra `*.spec.ts`, `no-css-tags` de ESLint, `.env*` de la plantilla |
| 13 | Lo que ya se escapó antes | ✅ | Reescribe campos: P-7 decide deshacer y selección. Textos compartidos: un solo `web/src/ui/texts.ts`, nombrado. Deudas: `tech-debt.md` está vacío. Mutación: cada archivo con reglas lo dice. Defensivas: P-6 separa lo alcanzable de lo no alcanzable. "Terminado" por paso contra cierre del lote: en las convenciones de §3 |
| 14 | Variables solo con nombre, migración por etiqueta, línea de aprobación, comandos del Manager | ✅ | §2.4 solo nombres. Migración `create_links`. `**Aprobación del plan:** Pendiente`. "Lo corre el Manager": `create-next-app`, `npm install` de dependencias, `ci.yml`, rama `ci-red-check`, borrar archivos de la plantilla, búsqueda de secretos §7.2, E2E publicadas de P-10, `gh api` (ver la nota sobre `npm install` abajo) |
| 15 | Prueba del tester | ✅ | Por cada `TC`, el contrato da la función o la ruta, los identificadores y los textos. TC-004 y TC-056 dependen de las pruebas de humo R-4 y R-5, con su alternativa escrita. TC-039 lo verifica el Manager (§7.2) |
| 16 | Prueba del coder | ✅ | Cada paso se explica en 2 frases. Ejemplo P-5: "Se crea la tabla de enlaces, que no deja repetir ni el código ni la dirección normalizada. Las pruebas usan una copia de PostgreSQL en memoria con las mismas migraciones que producción." |

**Nota sobre el punto 14:** la guarda propuesta del coder incluye `npm install` para que pueda correr `npm install` sin argumentos tras un cambio del lockfile. Las **dependencias nuevas** las instala el Manager (P-5, preparación). Si el Manager prefiere que el coder nunca pueda agregar paquetes, la guarda debe permitir solo `npm ci`.

STATUS: BLOCKED — el plan está completo; falta que el usuario decida las piezas del stack propuestas (pregunta 1: Next.js, Neon, Drizzle, Vitest + PGlite, Playwright, GitHub Actions, CSS propio, carpeta `web/`) y responda las preguntas 2 a 7, para registrarlas como decisiones antes de aprobar el plan
