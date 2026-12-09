# Plan de trabajo — VS-001 "Acortar y abrir un enlace" (walking skeleton)

**Aprobación del plan:** Aprobado — 2026-12-06 (el usuario aceptó todas las recomendaciones del planner: D-008 a D-015)

**Fecha:** 2026-12-06 · **Autor:** planner · **Slice:** `_project/slices/VS-001.md` · **Features:** F-001, F-002 (aprobadas, DoR 2026-12-06) · **Nivel de riesgo esperado:** Alto

---

## 1. Resumen

Se construyen los **10 pasos del esbozo aprobado** (P-1 a P-10), sin agregar, partir ni juntar ninguno, en **8 lotes**. Cada lote cabe en una sesión y suma menos de ~200 líneas de código de la app.

El orden sigue la infraestructura **justo a tiempo**:
1. Primero, una página publicada en Vercel (P-1) y la revisión automática en GitHub (P-2).
2. Después, la protección del panel con usuario y clave (P-3) y el formulario (P-4).
3. Luego, el almacén de enlaces en PostgreSQL (P-5) y la lógica del servidor para acortar (P-6).
4. La pantalla del resultado y de los mensajes (P-7), la regla de las direcciones repetidas (P-8) y la redirección pública (P-9).
5. Al final, la prueba de punta a punta en el entorno publicado y la prueba a mano desde el celular (P-10).

**Stack que propone este plan** (pendiente de confirmar por el usuario; ver §2.1): Next.js 16 (React + TypeScript, con el servidor Node.js + TypeScript en el mismo proyecto), PostgreSQL en Neon (plan gratuito), Drizzle ORM y sus migraciones, Vitest con PGlite para las pruebas unitarias y de integración, Playwright para las de punta a punta, y GitHub Actions para la CI. Todo se aloja en Vercel con el subdominio gratuito.

| Lote | Pasos | Qué deja | Riesgo esperado |
|---|---|---|---|
| 1 | P-1, P-2 | Página "ShortApp" publicada y CI en verde | Alto (dependencias, despliegue, CI) |
| 2 | P-3 | Panel protegido con usuario y clave | Alto (acceso) |
| 3 | P-4 | Formulario visible (todavía no guarda) | Normal (pantalla) |
| 4 | P-5 | Almacén de enlaces con sus reglas de unicidad | Alto (datos) |
| 5 | P-6 | Servidor que valida, protege y guarda | Alto (servidor, datos) |
| 6 | P-7 | Resultado, copiar y mensajes en pantalla | Normal (pantalla) |
| 7 | P-8, P-9 | Aviso de repetida y redirección pública | Alto (datos, servidor) |
| 8 | P-10 | Recorrido completo publicado y evidencia del celular | Normal (solo pruebas y evidencia) |

---

## 2. Preparación

### 2.1 Piezas del stack propuestas (las confirma el usuario al aprobar el plan)
> **Decidido el 2026-12-06:** el usuario aceptó todas las recomendaciones del reporte del planner (preguntas 1 a 7) → D-008 a D-015.
Ninguna está registrada todavía como decisión (D-004 es solo la preferencia del usuario). Al aprobar el plan, el Manager registra cada una como `D-XXX` y llena los `COMPLETAR AL DECIDIR:` de `AGENTS.md`, `project-context`, `roadmap.md` (regla 6), `engineering-proyecto.md` y las guardas de los agentes.

| Pieza | Propuesta | Por qué | Alternativas |
|---|---|---|---|
| Framework (pantalla + servidor) | **Next.js 16.4.5** (App Router, carpeta `src/`, TypeScript) | Une React + TypeScript y Node.js + TypeScript (D-004) en un solo proyecto. Vercel lo publica sin configuración | Vite + React con funciones de Vercel aparte (dos proyectos que coordinar); React Router 7 (menos documentación en Vercel) |
| Base de datos | **PostgreSQL en Neon, plan Free** | 0 USD. 1 GB de almacenamiento, 100 horas de cómputo al mes y 10 ramas por proyecto (documentación vigente de Neon). Las ramas dan bases separadas para producción, previsualización y desarrollo | Supabase (trae autenticación y almacenamiento que no se usan); Prisma Postgres |
| Acceso a datos y migraciones | **Drizzle ORM 0.45.x + drizzle-kit 0.31.x** con el controlador `pg` | Esquema en TypeScript y migraciones SQL **legibles** que el usuario puede revisar. Neon documenta este uso en Vercel con `attachDatabasePool` | Prisma (genera un cliente pesado); SQL a mano con `node-pg-migrate` |
| Pruebas unitarias y de integración | **Vitest 5.0.3** + **PGlite 0.6.x** (PostgreSQL de verdad en memoria) | Corren sin internet y sin Docker en Windows, y usan las **mismas** migraciones que producción | Una base de Neon solo para pruebas (lenta, necesita red y clave); PostgreSQL en Docker (el usuario tendría que instalarlo) |
| Pruebas de punta a punta (E2E) | **Playwright 1.64.1**, un solo dispositivo: **Chromium de escritorio, 1366 × 768** (`Desktop Chrome`) | El dispositivo principal es el portátil con Chrome o Edge (D-006). Roadmap, regla 6 | Varios navegadores (la slice no trata de compatibilidad) |
| CI | **GitHub Actions**, con un PostgreSQL 17 de servicio para las E2E | El repositorio es público (D-001): los minutos de Actions no se cobran en repositorios públicos (lo verifica el Manager) | La CI de Vercel (no corre pruebas) |
| Estilos | **CSS propio sin librería**: un solo archivo `web/public/styles.css` con los tokens de `design-system.md` como variables CSS | Una sola fuente de tokens para la pantalla de React **y** para las páginas que el servidor arma en HTML ("Acceso restringido", "Enlace no encontrado", "No se pudo abrir el enlace"). Sin pasos de compilación de CSS | Tailwind (traduce los tokens a clases: más que aprender); CSS Modules (no sirve para las páginas en HTML del servidor) |
| Carpeta del código | **`web/`** (proyecto completo) · **código de la app** = `web/src/` + `web/public/styles.css` | Separa la app de la memoria del proyecto y deja la carpeta del coder en un solo lugar (`web/`) | Raíz del repositorio (mezcla `package.json` con `_project/` y `_persistence/`) |
| Versión mínima de los navegadores | **Las dos últimas versiones de Chrome y Edge** (Windows) y **de Chrome para Android y Safari de iOS** | El CSS usa variables, `prefers-color-scheme` y `@media`, que todas soportan sin traducir. El JavaScript lo compila Next.js con su objetivo por defecto | Soportar navegadores viejos (no hace falta: el único usuario usa navegadores al día) |
| Runtime de Node.js | La versión LTS que Vercel ofrezca por defecto al crear el proyecto (22.x o 24.x). El Manager la registra en P-1 y la fija en `engines` | Next.js 16 necesita Node 20.9 o más | — |

**Comandos del proyecto** (todos dentro de `web/`; se copian a project-context y a las guardas):

| Para qué | Comando |
|---|---|
| Revisión estática | `npm run lint` (`eslint`) y `npm run typecheck` (`tsc --noEmit`) |
| Unitarias e integración (todas) | `npm test` (`vitest run`) |
| Unitarias e integración de un archivo | `npx vitest run <ruta>` |
| E2E de un archivo | `npx playwright test <ruta>` |
| E2E todas | `npm run test:e2e` (`playwright test`) |
| Generar una migración | `npx drizzle-kit generate --name=<etiqueta>` |
| Aplicar migraciones | `npm run db:migrate` (`drizzle-kit migrate`) |
| Servidor local | `npm run dev` |

### 2.2 Rama
`feature/VS-001-acortar-y-abrir`, creada desde `main` por el Manager antes del lote 1. Cada lote termina en verde y con sus commits en esta rama. La slice llega a `main` con un PR al final.

### 2.3 Dependencias nuevas (versiones verificadas: tabla "Librerías verificadas" del reporte del planner)
- **De producción:** `next@16.4.5` (trae `react` y `react-dom` en la versión que fije `create-next-app`), `drizzle-orm@0.45.x`, `pg`, `@vercel/functions`.
- **De desarrollo:** `typescript`, `eslint` y `eslint-config-next` (las que fije `create-next-app`), `@types/pg`, `drizzle-kit@0.31.x`, `@electric-sql/pglite@0.6.x`, `vitest@5.0.3`, `@playwright/test@1.64.1`.
- La versión exacta de cada una queda en `web/package-lock.json`. El Manager la registra como decisión al instalarla (lote 1: Next.js, Vitest y Playwright; lote 4: Drizzle, `pg`, `@vercel/functions` y PGlite).

### 2.4 Variables de entorno (solo nombres; nunca valores en el repositorio, C-013)
| Nombre | Para qué | Dónde se define | Desde |
|---|---|---|---|
| `ADMIN_USER` | Usuario temporal del panel (`adminUser`, D-005) | Vercel (Production y Preview), `web/.env.local` en el portátil | P-3 |
| `ADMIN_KEY` | Clave temporal del panel (`adminKey`, D-005) | Igual | P-3 |
| `DATABASE_URL` | Conexión a PostgreSQL (Neon) | Vercel: Production → rama `main` de Neon; Preview → una rama `preview/<rama de git>` por despliegue, creada por la integración Neon de Vercel; portátil: rama `dev` (actualizado 2026-12-07, integración Neon de Vercel) | P-5 |
| `BASE_URL` | Dirección del entorno publicado contra el que corren las E2E de P-10 (si falta, las E2E levantan el servidor local) | Solo en la terminal del Manager al correr P-10 | P-10 |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | Solo si el usuario mantiene la protección de Vercel en las previsualizaciones (pregunta 3): permite que Playwright entre a la previsualización | Igual que `BASE_URL` | P-10 |

`web/.env.example` lista los nombres **sin valores** (lo crea el coder en el paso que agrega cada variable). La CI usa valores de prueba propios, escritos en el workflow, que **no** son los reales (el usuario elige valores reales distintos).

### 2.5 Lo que hace el Manager antes del lote 1 ("lo corre el Manager")
1. Crear la rama: `git switch -c feature/VS-001-acortar-y-abrir`.
2. Crear el proyecto (con el usuario mirando, en modo tutor): `npx create-next-app@16.4.5 web`, respondiendo: TypeScript **Sí** · linter **ESLint** · React Compiler **No** · Tailwind **No** · carpeta `src/` **Sí** · App Router **Sí** · Cache Components **No** · alias de importación **por defecto (`@/*`)** · incluir `AGENTS.md` **No** (el proyecto ya tiene el suyo; si lo crea dentro de `web/`, se borra antes del commit).
   En `web/.gitignore`, que la plantilla crea con `.env*`, agregar la línea `!.env.example` para que el archivo de ejemplo sí se versione.
3. Instalar las herramientas de prueba: `cd web` y luego `npm install -D vitest@5.0.3 @playwright/test@1.64.1`, y `npx playwright install chromium`.
4. Escribir en `web/` los dos archivos de configuración de pruebas con el contenido de §5.6 (`vitest.config.mts` y `playwright.config.ts`) y los scripts de `package.json` de §5.6.
5. **Configurar las guardas** de `coder.md` y `tester.md` (§2.6) y agregar en `guards.test.mjs` la prueba que lee sus argumentos reales (`agentGuardArgs`).
6. Commit de preparación: `chore(VS-001): proyecto Next.js, herramientas de prueba y guardas`.
7. Verificar los minutos de GitHub Actions y la visibilidad del repositorio: `gh api users/jdrodriguez1000/settings/billing/usage` y `gh repo view jdrodriguez1000/SHORTAPP --json visibility`.
8. **Pruebas de humo con su control** (§9, riesgos R-4 y R-5): portapapeles en Chromium sin pantalla y detección de una redirección guardada.

### 2.6 Guardas propuestas (las escribe el Manager)
- **coder** · escritura: `"web"` `"_project/slices/*/reports/coder.md"` `"!web/tests/acceptance"` `"!web/.env"` `"!web/.env.local"` `"!web/.env.production"` · comandos: `"npm ci"` (sin `npm install`: D-015) `"npm run"` `"npx vitest"` `"npx playwright test"` `"npx drizzle-kit generate"` `"npx tsc"` `"npx eslint"` `"cd web"`.
- **tester** · escritura: `"web/tests/acceptance"` · lectura oculta: `"web/src"` con permitidos `"+web/tests/acceptance"` `"+web/package.json"` `"+web/vitest.config.mts"` `"+web/playwright.config.ts"` `"+web/.env.example"` `"+web/test-results"` `"+web/playwright-report"` · comandos: `"npx vitest run"` `"npx playwright test"` `"npx tsc --noEmit"` `"npx eslint tests"` `"cd web"`, con prohibidas `"!--fix"` `"!-o"` `"!--output-file"` `"!-c"` `"!--config"` `"!--cache"` `"!-f"` `"!--format"` `"!--prefix"` `"!--update-snapshots"` `"!-u"`.
- Excepción que el tester **sí** importa (sin leer su código): `@/db/test-db` y `@/db/schema` (§5.2), y las funciones públicas de §5.

### 2.7 Lo que hace el usuario a mano
| Cuándo | Qué |
|---|---|
| Lote 1 (P-1) | Entrar a Vercel con su cuenta, **importar el repositorio** `jdrodriguez1000/SHORTAPP` y poner **Root Directory = `web`**. Abrir la dirección publicada en el portátil y en el celular |
| Lote 1 (P-1) | Responder la pregunta 3 (protección de Vercel en las previsualizaciones) y, si la desactiva, hacerlo en *Settings → Deployment Protection* |
| Lote 2 (P-3) | Elegir el usuario y la clave temporales (distintos a los de la CI) y guardarlos en Vercel (Production y Preview) y en `web/.env.local`, guiado por el Manager. No dictarlos en el chat |
| Lote 4 (P-5) | ✓ Hecho 2026-12-07: base Neon `shortapp` (Free, iad1) creada desde Vercel (integración Neon de Vercel, prefijo `DATABASE` → `DATABASE_URL`); Production → `main`; Preview → rama por despliegue; rama `dev` creada a mano y su cadena **con pool** en `web/.env.local` |
| Lote 8 (P-10) | Hacer el recorrido a mano desde su celular y entregar las capturas o el video para `evidence/` |

---

## 3. Pasos

> Convenciones de todos los pasos:
> - **Rojo del tester:** en los pasos de **pantalla**, el rojo es la prueba de aceptación del tester (commit `test(acceptance)`); el coder **no** escribe otra E2E que la repita. En los pasos de lógica y datos, el coder escribe su propia prueba junto al código y el tester agrega las de integración del contrato.
> - **"Terminado" de cada paso:** pasar a verde **sus propias pruebas** (las del paso). "Todas las E2E del lote en verde" va solo en el **cierre del lote**, porque el tester deja el lote completo en rojo de una vez.
> - **Lecciones:** el proyecto aún no tiene lecciones de pruebas que midan posiciones, tiempos, animaciones o fechas (`lessons.md`: L-001 a L-004). Donde aplica, se cita L-002 (insertar textos con `&` sin `sed`).
> - **Mutación:** los archivos con reglas del dominio dicen "entra en la mutación: sí". La herramienta de mutación aún no está decidida (ver el reporte); mientras tanto, el reviewer aplica la prueba del saboteador sobre ellos.

### P-1 — Página de ShortApp publicada
- **Feature y casos:** F-001 (sostén de la walking skeleton). Sin `TC` propio: prueba de humo `SMOKE-1`.
- **Capa:** pantalla + despliegue.
- **Archivos:**
  - Modificar (generados por `create-next-app`): `web/src/app/layout.tsx` (idioma `es-CO`, enlace a `/styles.css`, sin las letras de Google que trae la plantilla), `web/src/app/page.tsx` (página de inicio).
  - `layout.tsx` y `page.tsx` dejan de importar `page.module.css` y `globals.css`. **Al cierre del lote 1, lo hace el Manager** (el coder no puede borrar archivos): borra `web/src/app/page.module.css`, `web/src/app/globals.css` y las imágenes de ejemplo de la plantilla en `web/public/` (`*.svg`), y corre otra vez `npm run build` para confirmar que nada los usaba. No se borran antes, porque la página de la plantilla los necesita para compilar y el rojo de `SMOKE-1` debe ser por el título, no por un error de compilación.
  - Crear: `web/src/ui/AppHeader.tsx` (marca "ShortApp" y sección opcional), `web/public/styles.css` (todos los tokens de `design-system.md` §2 a §4 como variables CSS, con modo claro y oscuro por `prefers-color-scheme`, la base de la página y `AppHeader`).
  - Modificar: `web/eslint.config.mjs` → apagar la regla `@next/next/no-css-tags` con un comentario que explique por qué (la única hoja de estilos es `/styles.css`, compartida con las páginas que arma el servidor).
- **Prueba que va primero (tester):** `web/tests/acceptance/e2e/home.spec.ts` → `SMOKE-1 — la página de inicio muestra ShortApp`: abre `/`, espera respuesta 200, `<html lang="es-CO">`, título de la pestaña `ShortApp` y el elemento `data-testid="app-brand"` con el texto `ShortApp`. **Rojo esperado:** la página de la plantilla de Next.js tiene otro título ("Create Next App"), `lang="en"` y no tiene `app-brand`.
- **Reglas de carpeta o configuración:** `eslint-config-next` avisa con `@next/next/no-css-tags` al poner un `<link rel="stylesheet">` a mano; la excepción va en `eslint.config.mjs` (arriba). Las hojas de `web/public/` se sirven antes que cualquier ruta dinámica.
- **Terminado:** `SMOKE-1` en verde en local. El usuario publica en Vercel (§2.7) y el Manager abre la dirección de la previsualización de la rama en el portátil y el usuario en el celular: los dos ven "ShortApp" sin desplazamiento horizontal en 320 px (captura en `evidence/lote-1/`). El Manager registra la versión de Node de Vercel. **Lo que solo confirma el dispositivo** (letra Segoe UI, modo oscuro del sistema) se anota en el cierre del lote 1.

### P-2 — Revisión automática de cada cambio
- **Feature y casos:** F-001 (cadena de entrega). Sin `TC` propio: corre `SMOKE-1`.
- **Capa:** cadena de entrega.
- **Archivos:**
  - Crear `.github/workflows/ci.yml` → **lo escribe el Manager** (está fuera de la zona del coder; es "cadena de entrega"). Contenido: se dispara en `push` a cualquier rama y en `pull_request` a `main`; un trabajo en `ubuntu-latest` con `working-directory: web`: `actions/checkout` → `actions/setup-node` (la versión de Node registrada en P-1, caché de npm con `web/package-lock.json`) → `npm ci` → `npm run lint` → `npm run typecheck` → `npm test` → `npx playwright install --with-deps chromium` → `npm run build` → `npm run test:e2e` con `CI=true`. Al fallar, sube `web/playwright-report/` como artefacto.
  - `web/package.json` no cambia: el Manager ya dejó en la preparación `"test": "vitest run --passWithNoTests"` (todavía no hay pruebas de Vitest; la opción se quita en P-5).
- **Prueba que va primero:** la propia CI corriendo `SMOKE-1`. **Rojo esperado (lo corre el Manager):** crea una rama temporal `ci-red-check` desde el commit `test(acceptance)` de P-1 (donde `SMOKE-1` todavía falla porque la página es la de la plantilla), le agrega `ci.yml` y la sube: la CI debe quedar **en rojo** en el paso `npm run test:e2e`, con el fallo de `SMOKE-1` (título "Create Next App" en lugar de "ShortApp"). Luego borra esa rama temporal (`git push origin --delete ci-red-check`). Así se demuestra que la CI falla cuando debe.
- **Reglas de carpeta o configuración:** Vitest no debe tomar las E2E de Playwright (`*.spec.ts`): `include` de `vitest.config.mts` solo mira `src/**/*.test.ts` y `tests/acceptance/integration/**/*.test.ts` (§5.6).
- **Terminado:** la CI del último commit de la rama está en verde en GitHub y el usuario ve el resultado en la pestaña *Actions* y junto al commit.

### P-3 — Panel protegido con la clave temporal
- **Feature y casos:** F-001 · TC-005, TC-006, TC-039 (parte "usuario y clave fuera del repositorio").
- **Capa:** servidor (acceso) + pantalla ("Acceso restringido").
- **Archivos (crear):**
  - `web/src/server/admin-auth.ts` → `isAuthorized` (§5.1). **Entra en la mutación: sí.**
  - `web/src/server/admin-auth.test.ts` (prueba del coder).
  - `web/src/proxy.ts` → protege `/admin` y `/admin/:path*` (§5.4).
  - `web/src/ui/message-page-html.ts` → `renderMessagePageHtml` (§5.1): arma el HTML completo de una página de un solo mensaje (`MessagePage`). Lo usan P-3 y P-9.
  - `web/src/ui/texts.ts` → **único archivo de textos** de la app (§6). En este paso, los de "Acceso restringido".
  - `web/src/app/admin/page.tsx` → panel con `AppHeader` (sección "Panel"), título y texto de apoyo (el formulario llega en P-4).
  - `web/.env.example` → `ADMIN_USER=` y `ADMIN_KEY=` sin valor.
  - Modificar `web/public/styles.css`: estilos de `MessagePage` y `PageTitle`.
  - Modificar `.github/workflows/ci.yml` (**lo hace el Manager**): variables de prueba `ADMIN_USER: ci-user` y `ADMIN_KEY: ci-key-not-secret` en el paso de E2E.
- **Prueba que va primero:**
  - Coder: `admin-auth.test.ts` (unitaria de `isAuthorized`). **Rojo esperado:** el módulo no exporta `isAuthorized`; después, con la función vacía que devuelve `true`, fallan los casos de clave equivocada, encabezado ausente, esquema distinto de `Basic` y variables sin definir.
  - Tester: `web/tests/acceptance/e2e/admin-access.spec.ts` → TC-005 y TC-006. **Rojo esperado:** hoy `/admin` responde 404 (la ruta no existe), así que no hay 401, ni `WWW-Authenticate`, ni el texto "Acceso restringido", y con la clave correcta tampoco aparece el h1 "Acortar un enlace".
- **Reglas de carpeta o configuración:** Next.js acepta **un solo** archivo `proxy.ts`, al mismo nivel que `app/` (aquí, `web/src/proxy.ts`); corre en Node.js y no admite la opción `runtime`. Sin `matcher` correría en todas las peticiones (también en `/styles.css`), por eso el `matcher` se limita a `/admin`.
- **Terminado:** las pruebas del paso en verde. En la previsualización, el Manager comprueba con el navegador que la ventana pide usuario y clave, que **Cancelar** muestra "Acceso restringido" y que con los datos de Vercel se ve el panel. TC-039 (parte de la clave): el Manager corre la búsqueda de §7.2 y obtiene 0 resultados.

### P-4 — Formulario para acortar
- **Feature y casos:** F-001 · TC-040. También el estado 3 (vacío) y la transición "Enter en Dirección larga" de F-001 §5.6.
- **Capa:** pantalla.
- **Archivos:**
  - Crear `web/src/ui/ShortenForm.tsx` (componente de cliente, `"use client"`): formulario `novalidate` con los dos `TextField` y el botón **Acortar**, atributos de §5.5, Enter en "Dirección larga" pasa el foco a "Descripción" sin enviar, foco inicial en "Dirección larga". **En este paso el envío no hace nada** (el envío llega en P-7).
  - Modificar `web/src/app/admin/page.tsx`: muestra `ShortenForm`; título de la pestaña `Acortar un enlace · ShortApp`.
  - Modificar `web/src/ui/texts.ts` (textos del formulario) y `web/public/styles.css` (`Card`, `TextField`, `Button`, `Spinner`, reglas de celular `@media (max-width: 639px)`).
- **Prueba que va primero (tester):** `web/tests/acceptance/e2e/shorten-form.spec.ts` → TC-040 (no hay campo para el código corto: el formulario tiene exactamente dos campos de texto, `long-url-input` y `description-input`), estado 3 (los dos campos vacíos, sin errores, sin aviso ni resultado, foco en "Dirección larga"), textos exactos de §6.1 y Enter en "Dirección larga" (no sale ninguna petición a `/api/links` y el foco pasa a `description-input`). **Rojo esperado:** en P-3 el panel solo tiene título y texto de apoyo: no existen `shorten-form`, `long-url-input` ni `description-input`.
- **Lecciones:** ninguna aplica (no mide posiciones ni tiempos).
- **Terminado:** las pruebas del paso en verde. Captura del estado 3 en 1366, 640 y 320 px, en claro y en oscuro, para la revisión visual.

### P-5 — Lugar donde se guardan los enlaces
- **Feature y casos:** F-001 · base de TC-034 (índice único de la dirección normalizada) y de TC-035 y TC-037 (índice único del código corto).
- **Capa:** datos.
- **Archivos:**
  - Instalar dependencias (**lo corre el Manager**, son dependencias nuevas): `cd web`, luego `npm install drizzle-orm@0.45 pg @vercel/functions` y `npm install -D drizzle-kit@0.31 @electric-sql/pglite@0.6 @types/pg`.
  - Crear `web/src/db/schema.ts` → tabla `links` (§5.3). **Entra en la mutación: no** (solo declara la tabla).
  - Crear `web/src/db/client.ts` → `getDb()` y el tipo `Db` (§5.2).
  - Crear `web/src/db/test-db.ts` → `createTestDb()` (§5.2), para las pruebas del coder y del tester.
  - Crear `web/drizzle.config.ts` → `dialect: "postgresql"`, `schema: "./src/db/schema.ts"`, `out: "./drizzle"`, `dbCredentials.url` desde `DATABASE_URL` (carga `web/.env.local` con `process.loadEnvFile` si existe).
  - Generar la migración con etiqueta **`create_links`** (coder): `npx drizzle-kit generate --name=create_links`. Queda en `web/drizzle/` (archivo SQL y carpeta `meta/`); se nombra por su etiqueta, no por su número.
  - Crear `web/src/db/schema.test.ts` (prueba del coder).
  - Modificar `web/package.json`: scripts `db:generate`, `db:migrate` y `vercel-build` (§5.6); quitar `--passWithNoTests` de `test`.
  - Modificar `web/.env.example`: `DATABASE_URL=`.
  - Modificar `.github/workflows/ci.yml` (**lo hace el Manager**): servicio `postgres:17` (usuario, clave y base `postgres`, puerto 5432, con chequeo de salud), `DATABASE_URL: postgres://postgres:postgres@localhost:5432/postgres` y el paso `npm run db:migrate` antes de `npm run build`.
- **Mecanismo de migraciones** (pedido 6):
  1. El esquema vive en `web/src/db/schema.ts`. Cada cambio genera un archivo SQL nuevo con `drizzle-kit generate --name=<etiqueta>`, que se revisa y se versiona en `web/drizzle/`. Los archivos de migración **nunca** se editan después de aplicarse.
  2. **Pruebas:** `createTestDb()` aplica las mismas migraciones a un PGlite en memoria (`migrate` de `drizzle-orm/pglite/migrator`, `migrationsFolder: "drizzle"`).
  3. **CI:** `npm run db:migrate` contra el PostgreSQL de servicio, antes de construir.
  4. **Vercel** (propuesta, pregunta 4): el script `vercel-build` (`drizzle-kit migrate && next build`) aplica las migraciones pendientes en cada despliegue, cada entorno en su propia rama de Neon. Si una migración falla, el despliegue falla y sigue la versión anterior.
  5. **Portátil:** `npm run db:migrate` contra la rama `dev`.
- **Prueba que va primero (coder):** `schema.test.ts` sobre `createTestDb()`: insertar dos enlaces con el mismo `shortCode` falla por el índice `links_short_code_unique`; dos con la misma `normalizedUrl` fallan por `links_normalized_url_unique`; un enlace insertado sin `isActive` queda en `true`. **Rojo esperado:** no existen `schema.ts`, `test-db.ts` ni la migración, así que la importación falla; con la tabla creada sin índices únicos, las dos inserciones repetidas **no** fallan.
- **Terminado:** `schema.test.ts` en verde. El coder aplica la migración a la rama `dev` (`npm run db:migrate`), que necesitan las E2E locales desde el lote 6. La CI aplica la migración en verde. En la previsualización (rama de Neon de ese despliegue) el despliegue aplica `create_links`, y el Manager lo comprueba en la consola de Neon (tabla `links` con sus dos índices únicos, captura en `evidence/lote-4/`).

### P-6 — Acortar y guardar
- **Feature y casos:** F-001 · TC-002, TC-003, TC-007, TC-008, TC-009, TC-010, TC-011, TC-012, TC-014, TC-015, TC-016, TC-018, TC-019, TC-020, TC-021, TC-022, TC-023, TC-035, TC-036, TC-037, TC-038, TC-047, TC-048, TC-051, TC-052, TC-053, TC-054, TC-055.
- **Capa:** lógica + servidor.
- **Archivos (crear):**
  - `web/src/server/links/validate-link-input.ts` → `validateLinkInput` (§5.1). **Entra en la mutación: sí.**
  - `web/src/server/links/short-code.ts` → `generateShortCode` y `generateUniqueShortCode` (§5.1). **Entra en la mutación: sí.**
  - `web/src/server/links/create-link.ts` → `createLink` (§5.1). **Entra en la mutación: sí.**
  - `web/src/server/links/create-link-handler.ts` → `createLinkHandler` (§5.1): revisa el acceso, lee el cuerpo, valida, crea y responde según el contrato de §5.4. **Entra en la mutación: sí.**
  - `web/src/app/api/links/route.ts` → `POST` que llama a `createLinkHandler(request, { db: getDb(), adminUser: process.env.ADMIN_USER, adminKey: process.env.ADMIN_KEY })`.
  - Pruebas del coder junto al código: `validate-link-input.test.ts`, `short-code.test.ts`, `create-link.test.ts`.
- **Valor de `updatedAt` al crear** (pedido 4, C-010): **igual a `createdAt`**, el mismo instante (`now()` se llama una sola vez). Así, "nunca modificado" se reconoce porque las dos fechas son iguales, y VS-005 solo cambia `updatedAt`. Queda como propuesta de decisión (pregunta 6).
- **`normalizedUrl` en este paso:** se guarda la dirección **sin lo quitado al inicio y al final** (todavía sin normalizar). La normalización completa de C-015 y el aviso de repetida llegan en P-8. Mientras tanto, una dirección idéntica repetida choca con el índice único y responde 500 (`INTERNAL_ERROR`); ninguna prueba de este paso la prueba.
- **Prueba que va primero:**
  - Coder: `short-code.test.ts` (6 caracteres del alfabeto; `generateUniqueShortCode` con un generador falso que repite un código existente y después da otro, y que agota los intentos), `validate-link-input.test.ts` (cada regla de §5.1 en sus límites) y `create-link.test.ts` (guarda con `createdAt = updatedAt = now()`, `isActive = true`). **Rojo esperado:** los módulos no existen; después, con funciones vacías, fallan por el valor (largo del código, código de error esperado, fecha).
  - Tester: `web/tests/acceptance/integration/create-link.test.ts` (todos los `TC` del paso, contra `createLinkHandler` y `createTestDb()`, revisando la base después de cada rechazo) y `web/tests/acceptance/integration/short-code.test.ts` (TC-035 y TC-036). **Rojo esperado:** `createLinkHandler` no existe (no hay respuesta 201, 400 ni 401), así que no se guarda ningún enlace y fallan las aserciones de código HTTP, de cuerpo y de base de datos.
- **Lecciones:** TC-038 fija el reloj con `now` (no con la hora de la máquina): `new Date("2027-01-01T04:30:00.000Z")` = 31/12/2026 23:30 en Bogotá. Ninguna lección del proyecto sobre fechas todavía.
- **Condiciones defensivas:** (a) cuerpo que no es JSON o campos que no son texto → **alcanzable**, lleva prueba (`INVALID_BODY` y "se trata como vacío", §5.4); (b) códigos agotados tras 5 intentos → **alcanzable** con un generador falso, lleva prueba unitaria; (c) dos peticiones simultáneas que sacan el **mismo código nuevo** → **no alcanzable** en la práctica (1 entre 56 800 millones); lo ataja el índice único de P-5 con un 500, sin prueba propia.
- **Terminado:** las pruebas del paso en verde (coder y tester). La CI en verde.

### P-7 — Ver la dirección corta y copiarla
- **Feature y casos:** F-001 · TC-001, TC-004, TC-013, TC-017. También los estados 4 a 9, 11, 12 y 13 de F-001 §5.2 y las transiciones de §5.6.
- **Capa:** pantalla.
- **Archivos:**
  - Modificar `web/src/ui/ShortenForm.tsx`: envío con `fetch("/api/links", { method: "POST", … })`, estados de §5.5 (enviando, errores por campo, error general, éxito), foco según la tabla de F-001 §5.2.
  - Crear `web/src/ui/ShortUrlResult.tsx`: resultado con la dirección corta, el botón **Copiar** (`navigator.clipboard.writeText`) y la confirmación.
  - Crear `web/src/ui/Alert.tsx`: aviso `warning` (`role="status"`) y `danger` (`role="alert"`). En este paso se usa solo `danger`; `warning` llega en P-8.
  - Modificar `web/src/ui/texts.ts` (textos de errores, resultado y confirmación) y `web/public/styles.css` (`Alert`, `ShortUrlResult`, rueda de carga y reglas de celular).
- **Reescribe campos** (regla 13 de la autorrevisión): al crear con éxito, los dos campos se vacían. **Deshacer y rehacer:** no se ofrece; el contenido borrado no se recupera con Ctrl+Z (comportamiento del navegador; sin prueba). **Selección:** no queda texto seleccionado; el foco pasa a **Copiar**. En los errores, los campos conservan lo escrito y no se selecciona nada.
- **Prueba que va primero (tester):** `web/tests/acceptance/e2e/shorten.spec.ts` → TC-001, TC-004 (con permiso de portapapeles; R-4), TC-013, TC-017, estado 9 (los dos vacíos → dos mensajes, foco en "Dirección larga"), estado 4 con la respuesta retenida (`page.route` que no responde hasta que la prueba lo libera: "Acortando…", `aria-busy="true"` y un segundo clic no envía otra petición), estado 11 con `page.route` que aborta la petición y otra que responde 500, y "nuevo envío borra el resultado o el aviso anterior". **Rojo esperado:** en P-4 el envío no hace nada: no aparece `short-url-result`, ni `long-url-error`, ni `general-error-alert`, y el botón nunca dice "Acortando…".
- **Lecciones:** la prueba del estado 4 no espera un tiempo fijo: retiene la respuesta con `page.route` y la libera cuando ya comprobó el estado (no hay lección registrada aún sobre tiempos).
- **Terminado:** las pruebas del paso en verde. Archivo de capturas del tester con los estados 3 a 9, 11, 12 y 13 (§5.2 de F-001) en 1366, 640 y 320 px, claro y oscuro, para la revisión visual del designer.

### P-8 — Sin direcciones repetidas
- **Feature y casos:** F-001 · TC-024, TC-025, TC-026, TC-027, TC-028, TC-029, TC-030, TC-031, TC-032, TC-033, TC-034, TC-049, TC-050. También el estado 10 de F-001 §5.2.
- **Capa:** lógica (regla del dominio) + servidor + pantalla (solo el aviso).
- **Archivos:**
  - Crear `web/src/server/links/normalize-long-url.ts` → `normalizeLongUrl` (§5.1). **Entra en la mutación: sí.**
  - Crear `web/src/server/links/normalize-long-url.test.ts` (prueba del coder).
  - Modificar `web/src/server/links/create-link.ts`: guarda `normalizedUrl = normalizeLongUrl(longUrl)` e inserta con `onConflictDoNothing({ target: links.normalizedUrl })` + `returning()`. Si no vuelve ninguna fila, el resultado es `{ kind: "duplicate" }`.
  - Modificar `web/src/server/links/create-link-handler.ts`: `duplicate` → 409 `DUPLICATE_LONG_URL` (§5.4).
  - Modificar `web/src/ui/ShortenForm.tsx`: 409 → `Alert` `warning` con el texto de CA-9 (primera frase en negrita); foco en "Dirección larga"; los campos conservan lo escrito; no se muestra ningún resultado.
- **Prueba que va primero:**
  - Coder: `normalize-long-url.test.ts` con los pares de C-015. **Rojo esperado:** el módulo no existe; con una función que devuelve la entrada tal cual, fallan los casos de mayúsculas en el esquema o el dominio y de barra final.
  - Tester: `web/tests/acceptance/integration/duplicates.test.ts` (TC-024 a TC-034, TC-049, TC-050 contra `createLinkHandler`, contando los enlaces de esa dirección después de cada intento; TC-034 con dos llamadas lanzadas a la vez con `Promise.all`) y, en `web/tests/acceptance/e2e/shorten.spec.ts`, el estado 10 (texto exacto, foco, sin resultado). **Rojo esperado:** hoy una repetida exacta responde 500 (choca con el índice) y las variantes normalizadas (`HTTPS://EJEMPLO.COM/a`, `/a/`, espacios, tabulador) se **guardan** como enlaces nuevos: falla "sigue 1 enlace" y falla el 409.
  - **Pruebas que pasan antes del código (justificadas):** TC-029 a TC-033 (distintas → enlace nuevo) ya pasan con P-6, porque sin normalizar todo es distinto. Se quedan: vigilan que la normalización **no** junte de más (`http`/`https`, `www.`, mayúsculas de la ruta, parámetros, fragmento).
- **Terminado:** las pruebas del paso en verde.

### P-9 — Abrir la dirección corta
- **Feature y casos:** F-002 · TC-041, TC-042, TC-043, TC-044, TC-045, TC-046, TC-056, TC-057. También el estado 3 de F-002 ("No se pudo abrir el enlace").
- **Capa:** servidor (redirección pública) + pantalla (páginas de mensaje).
- **Archivos (crear):**
  - `web/src/server/links/open-short-link-handler.ts` → `openShortLinkHandler` (§5.1). **Entra en la mutación: sí.**
  - `web/src/app/[shortCode]/route.ts` → `GET(request, { params })`. En Next.js 16, `params` es una promesa: `const { shortCode } = await params`. Llama a `openShortLinkHandler(shortCode, { db: getDb() })`.
  - `web/src/server/links/reserved-paths.test.ts` (prueba del coder, pedido 5).
  - Modificar `web/src/ui/texts.ts` (textos de F-002).
- **Cómo se garantiza que ningún `shortCode` tape una ruta de la app** (pedido 5):
  1. Todo código generado tiene **exactamente 6 caracteres de a-z, A-Z y 0-9** (TC-036).
  2. Las rutas propias de la app **no** tienen esa forma: `admin` (5), `api` (3), `_next` (con `_`), y los archivos de `public/` llevan punto (`styles.css`).
  3. Next.js resuelve primero los archivos de `public/` y las rutas fijas, y solo después la ruta dinámica `[shortCode]`. Por eso un código nunca puede **abrir** el panel: `/admin` siempre va al panel protegido.
  4. **Prueba que lo vigila para siempre:** `reserved-paths.test.ts` lee las carpetas de primer nivel de `web/src/app` (menos `[shortCode]`) y los nombres de `web/public/`, y falla si alguno tiene la forma de un código (`/^[A-Za-z0-9]{6}$/`). Si una slice futura agrega una ruta de 6 letras (por ejemplo `/signin`), la CI queda en rojo antes de publicarla.
- **Prueba que va primero:**
  - Coder: `reserved-paths.test.ts`, con dos casos: (a) **caso de control**: la función de búsqueda, definida dentro del mismo archivo de prueba, aplicada a la lista fija `["admin", "api", "signin", "styles.css"]`, devuelve exactamente `["signin"]`; (b) aplicada a los nombres reales de `src/app` y `public/`, devuelve `[]`. **Rojo esperado:** se escribe primero con la función de búsqueda vacía (devuelve siempre `[]`): el caso (a) falla porque espera `["signin"]`. El caso (b) pasa desde el inicio, y es lo correcto: vigila el futuro, y el caso (a) demuestra que el detector funciona.
  - Tester: `web/tests/acceptance/integration/open-link.test.ts` (TC-042 a TC-046, TC-057 y el estado 3, contra `openShortLinkHandler`; el estado 3 con una base cerrada a propósito con `close()` de `createTestDb()`) y `web/tests/acceptance/e2e/open-link.spec.ts` (TC-041 y TC-056, en un contexto **sin** `httpCredentials`). Para preparar enlaces con un código conocido (p. ej. `aB3xY9` en TC-044), el tester llama a `createLinkHandler` con `generateCode: () => "aB3xY9"`. **Rojo esperado:** en integración, `openShortLinkHandler` no existe, así que no hay 307 ni 404 (primero se confirma cada aserción con un sustituto vacío, como pide la lista del tester); en E2E, hoy `/aB3xY9` responde la página 404 por defecto de Next.js: sin 307, sin `Location`, sin el h1 "Enlace no encontrado" y sin el título de pestaña de §6.2.
- **Lecciones:** L-002 (TC-042 lleva `&` en la dirección: si el tester o el coder insertan textos con un script, no usar `sed`).
- **Reglas de carpeta o configuración:** una carpeta de ruta no puede tener a la vez `route.ts` y `page.tsx`: `[shortCode]` solo tiene `route.ts`. Las peticiones de varios segmentos (`/a/b`) no llegan a esta ruta y siguen con el 404 de Next.js (fuera del alcance de CA-17, riesgo R-9).
- **Terminado:** las pruebas del paso en verde. En la previsualización, el Manager abre un código inexistente y uno existente en una ventana de incógnito (sin clave) y guarda las capturas.

### P-10 — Prueba de punta a punta publicada
- **Feature y casos:** F-001, F-002 · TC-039 (completo), y se corren contra el entorno publicado TC-001, TC-004, TC-005, TC-006, TC-041 y TC-056.
- **Capa:** prueba de punta a punta.
- **Archivos:**
  - Crear (tester) `web/tests/acceptance/e2e/published-journey.spec.ts` → `JOURNEY-1 — entrar con clave, acortar, copiar y abrir`: entra a `/admin` con `httpCredentials`, acorta una dirección **única por corrida** (p. ej. `https://ejemplo.com/e2e/<marca de tiempo>`), copia, abre la `shortUrl` en un contexto nuevo **sin** credenciales y llega a la dirección larga.
  - Evidencia en `_project/slices/VS-001/evidence/lote-8/`: salida de la corrida, capturas o video del celular.
- **Prueba que va primero:** `JOURNEY-1` se escribe cuando todo lo que recorre ya existe (lotes 1 a 7), así que no puede fallar por falta de código. Su rojo es un **rojo de control**: el Manager lo corre contra la previsualización con una `ADMIN_KEY` equivocada a propósito en la terminal, y debe **fallar** en la entrada al panel (401, no aparece `shorten-form`). Con la clave correcta, pasa. Las dos corridas quedan en la evidencia.
- **Cómo corre (lo corre el Manager):** `cd web` y luego `npx playwright test tests/acceptance/e2e`, con `BASE_URL` = la dirección de la previsualización de la rama, `ADMIN_USER` y `ADMIN_KEY` = los reales cargados desde `web/.env.local` (y `VERCEL_AUTOMATION_BYPASS_SECRET` si se mantiene la protección de Vercel).
- **TC-039** (lo corre el Manager): la búsqueda de §7.2 sobre todo el historial da 0 resultados, y la E2E publicada demuestra que el panel acepta el usuario y la clave del entorno.
- **Recorrido a mano** (lo hace el usuario): desde su celular, con datos móviles: abre la `shortUrl` creada (llega a la dirección larga), la abre **otra vez** (vuelve a llegar), abre un código inventado ("Enlace no encontrado") y, en el panel, prueba **Copiar** y el teclado (dirección web, sin mayúscula inicial, Enter "Siguiente" e "Ir"). Lo que solo confirma el dispositivo (F-001 §5.7 y F-002 §5.7) queda en una lista de comprobación en `evidence/lote-8/dispositivo.md`.
- **Terminado:** `JOURNEY-1` y las E2E listadas en verde contra la previsualización. TC-039 con 0 resultados. Evidencia del celular entregada.

---

## 4. Lotes

| Lote | Pasos | Estimación | Cierre del lote |
|---|---|---|---|
| **1** | P-1, P-2 | **Estimación: ~95 líneas** · referencia: el bloque de tokens y la cabecera de la maqueta aprobada `_project/design/F-001/mockup.html` (tokens: 30 líneas; base y cabecera: 8 líneas, escritas compactas) más `layout.tsx`, `page.tsx` y `AppHeader.tsx` (~40). Es la primera slice: no hay piezas construidas con qué comparar | `SMOKE-1` en verde local y en la CI; página abierta en el portátil y el celular; **pruebas de humo R-4 y R-5 hechas** |
| **2** | P-3 | **Estimación: ~120 líneas** · referencia: `admin-auth.ts` ~30, `proxy.ts` ~25, `message-page-html.ts` ~30, `admin/page.tsx` ~15, textos ~10, estilos de `MessagePage` ~10 (en la maqueta: 4 líneas compactas) | `admin-access.spec.ts` en verde; búsqueda de §7.2 con 0 resultados |
| **3** | P-4 | **Estimación: ~140 líneas** · referencia: el marcado del formulario en la maqueta (~25 líneas de HTML) convertido a un componente con estado (~90), más los estilos de campos, botón y rueda (en la maqueta: ~25 líneas) | `shorten-form.spec.ts` en verde; capturas del estado 3 |
| **4** | P-5 | **Estimación: ~65 líneas** · referencia: `schema.ts` ~25, `client.ts` ~20, `test-db.ts` ~20 (la configuración y la migración generada no cuentan) | `schema.test.ts` en verde; migración aplicada en la CI y en la previsualización |
| **5** | P-6 | **Estimación: ~170 líneas** · referencia: `validate-link-input.ts` ~45, `short-code.ts` ~25, `create-link.ts` ~30, `create-link-handler.ts` ~55, `route.ts` ~10. Es el lote más cercano al límite: si al cerrar P-6 pasa de 200, se avisa en el reporte | Integración de P-6 en verde; CI en verde |
| **6** | P-7 | **Estimación: ~160 líneas** · referencia: `ShortenForm.tsx` +70, `ShortUrlResult.tsx` ~40, `Alert.tsx` ~20, estilos de aviso y resultado ~25 (en la maqueta: ~20 líneas compactas), textos ~10 | `shorten.spec.ts` en verde; archivo de capturas de todos los estados |
| **7** | P-8, P-9 | **Estimación: ~110 líneas** · referencia: `normalize-long-url.ts` ~20, cambios en `create-link.ts`, el manejador y el formulario ~20, `open-short-link-handler.ts` ~40, `[shortCode]/route.ts` ~10, textos ~15 | Integración y E2E de P-8 y P-9 en verde; `reserved-paths.test.ts` en verde |
| **8** | P-10 | **Estimación: ~0 líneas** de código de la app (solo prueba y evidencia) · referencia: — | E2E contra la previsualización en verde; TC-039; evidencia del celular |
| **Ronda 1** (revisión de cierre, D-025) | R1-1 (BRK-C-2: `normalizeLongUrl` lee con `new URL`, §5.1.2) · R1-2 (BRK-U-2: `createLinkHandler` exige `Content-Type: application/json`, §5.4) · R1-3 (BRK-U-1: la descripción y la dirección corta del resultado se parten dentro de la tarjeta; sin desplazamiento horizontal en 320 y 1366 px, `styles.css`) | **Estimación: ~20 líneas** · referencia: `normalize-long-url.ts` ~10 (se reescribe la lectura), `create-link-handler.ts` ~6, `styles.css` ~3 | Pruebas de la ronda en verde (unitarias del coder desde `reports/breaker-code.md`, E2E del tester desde `reports/breaker-user.md`); CI en verde |
| **Ronda 2** (revisión de cierre, D-026) | R2-1 (REV-1: `normalizeLongUrl` devuelve las tildes con `decodeURI`, §5.1.2) · R2-2 (SEC-1: encabezados de seguridad en `web/next.config.ts`, §5.4) · R2-3 (REV-2 y mutantes "Sería bloqueante", **solo pruebas del coder**: `createLinkHandler` sin ningún `Content-Type` —cuerpo como bytes, `Uint8Array`, y control de que el encabezado es `null`— → 400 `{"error":"INVALID_BODY"}`, `no-store`, 0 enlaces; con `https://ejemplo.com/a` guardada, `https://ana@ejemplo.com/a` → 201 y 2 enlaces; con `https://ana:x@ejemplo.com/a` guardada, `https://ana:y@ejemplo.com/a` → 201 y 2 enlaces; `normalizeLongUrl("https://ana:x@Ejemplo.com/a")` = `"https://ana:x@ejemplo.com/a"`; `isAuthorized("Basic " + base64("anax"), "ana", "anax")` = `false`) · R2-4 (REV-3: `AppHeader.tsx` y `layout.tsx` usan `texts.brand`) | **Estimación: ~20 líneas** · referencia: `normalize-long-url.ts` ~6, `next.config.ts` ~15 (configuración: no cuenta), `AppHeader.tsx` y `layout.tsx` ~4 | Pruebas de la ronda en verde (E2E e integración del tester para R2-1 y R2-2; unitarias del coder); SMOKE-1 y las E2E de páginas de mensaje en verde; CI en verde |

- **Código de la app** (para el límite de ~200 líneas) = `web/src/` sin los archivos `*.test.ts`, más `web/public/styles.css`. No cuentan las pruebas, la configuración (`*.config.*`, `package.json`), las migraciones generadas ni los lockfiles.
- **Al cerrar cada lote** (comandos del coder, §2.1): `npm run lint` → `npm run typecheck` → `npm test` → las E2E del lote con `npx playwright test <archivo>`. La suite E2E completa la corre la CI.
- **Al cerrar la slice:** el Manager compara cada estimación con `git diff --shortstat` del lote y lo anota en "Métricas de la slice".

---

## 5. Interfaces públicas (contrato)

> El coder respeta estos nombres exactos. El tester escribe sus pruebas **solo** con esta sección y §6, sin leer el código. Todas las rutas de archivo son relativas a `web/`. El alias `@/` apunta a `web/src/`.

### 5.1 Funciones que se prueban

| Archivo · función | Parámetros | Resultado | Errores |
|---|---|---|---|
| `src/server/admin-auth.ts` · `isAuthorized(authorizationHeader, adminUser, adminKey)` | `authorizationHeader: string \| null` (el encabezado `Authorization` tal cual); `adminUser: string \| undefined`; `adminKey: string \| undefined` | `boolean`. `true` solo si: `adminUser` y `adminKey` están definidos y no vacíos, el encabezado empieza por `Basic ` (esquema sin distinguir mayúsculas), su base64 se decodifica como `usuario:clave` (se parte en el **primer** `:`) y los dos coinciden **exactamente** (distingue mayúsculas; comparación de tiempo constante) | Nunca lanza: cualquier encabezado mal formado da `false` |
| `src/ui/message-page-html.ts` · `renderMessagePageHtml(page)` | `page: { title: string; heading: string; text: string }` | `string`: documento HTML completo, `<html lang="es-CO">`, `<meta charset="utf-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<title>` = `title`, enlace a `/styles.css`, `AppHeader` sin sección (`data-testid="app-brand"` = `ShortApp`), `<h1>` = `heading`, `<p data-testid="message-text">` = `text`. No incluye nada de la dirección pedida | — |
| `src/server/links/short-code.ts` · `generateShortCode()` | — | `string` de **exactamente 6** caracteres, cada uno de `abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789`, elegidos con `crypto.randomInt` | — |
| `src/server/links/short-code.ts` · `generateUniqueShortCode(deps)` | `deps: { generate: () => string; exists: (code: string) => Promise<boolean>; maxAttempts?: number }` (por defecto `maxAttempts = 5`) | `Promise<string>`: el primer código generado para el que `exists` da `false` | Lanza `Error` con mensaje exacto `SHORT_CODE_EXHAUSTED` si los `maxAttempts` códigos ya existen |
| `src/server/links/validate-link-input.ts` · `validateLinkInput(body)` | `body: unknown` (el JSON ya leído) | `{ ok: true; value: { longUrl: string; description: string } }` o `{ ok: false; fields: { longUrl?: "INVALID_FORMAT" \| "TOO_LONG"; description?: "REQUIRED" \| "TOO_LONG" } }`. Reglas en §5.1.1 | Nunca lanza |
| `src/server/links/normalize-long-url.ts` · `normalizeLongUrl(longUrl)` (P-8) | `longUrl: string`, ya validada y sin lo quitado al inicio y al final | `string` normalizada según §5.1.2 | — |
| `src/server/links/create-link.ts` · `createLink(db, input, deps)` | `db: Db`; `input: { longUrl: string; description: string }` (ya validado); `deps: { now: () => Date; generateCode: () => string }` | `Promise<{ kind: "created"; link: Link } \| { kind: "duplicate" }>` (`duplicate` desde P-8). `Link` = la fila de `links` (§5.3) | Errores de la base se propagan (el manejador los vuelve 500) |
| `src/server/links/create-link-handler.ts` · `createLinkHandler(request, deps)` | `request: Request`; `deps: { db: Db; adminUser: string \| undefined; adminKey: string \| undefined; now?: () => Date; generateCode?: () => string }` (por defecto `now = () => new Date()` y `generateCode = generateShortCode`) | `Promise<Response>` según §5.4 | Nunca lanza: todo error inesperado → 500 |
| `src/server/links/open-short-link-handler.ts` · `openShortLinkHandler(shortCode, deps)` (P-9) | `shortCode: string` (el segmento de la dirección, tal cual); `deps: { db: Db }` | `Promise<Response>` según §5.4 | Nunca lanza: si la base falla → 500 con la página "No se pudo abrir el enlace" |

#### 5.1.1 Reglas de `validateLinkInput`
- Si `body` no es un objeto, o un campo no es texto, ese campo se trata como texto vacío `""`. Los campos que no sean `longUrl` ni `description` (por ejemplo `shortCode`) **se ignoran** (C-003, TC-037).
- **`longUrl`:**
  1. Se quitan del inicio y del final los espacios (U+0020), tabuladores (U+0009), saltos de línea (U+000A) y retornos de carro (U+000D). Nada más.
  2. Es `INVALID_FORMAT` si queda vacía; si no empieza por `http://` o `https://` (esquema sin distinguir mayúsculas); si contiene en medio cualquier carácter de espacio en blanco; si no se puede leer como dirección (`new URL` falla); o si el nombre del dominio no tiene al menos un punto con texto a cada lado.
  3. Si el formato es válido y el largo (`.length`, después de quitar lo del paso 1) **pasa de 2048**, es `TOO_LONG`. **Un solo error por campo:** el de formato manda (F-001 §5.1).
  4. El valor guardado es la dirección **tal como se escribió**, sin lo quitado en el paso 1.
- **`description`:**
  1. Se quitan solo los **espacios (U+0020)** del inicio y del final.
  2. `REQUIRED` si queda vacía. `TOO_LONG` si tiene **más de 150 caracteres** contados como puntos de código (`Array.from(texto).length`).
  3. El valor guardado es el texto sin esos espacios, con tildes y ñ idénticas.
- Si fallan los dos campos, `fields` trae los dos.

#### 5.1.2 Reglas de `normalizeLongUrl` (C-015)
**Ronda 1 (D-025, BRK-C-2):** la dirección se lee con `new URL(longUrl)`, igual que la leen la validación, la redirección y el navegador. Así, `https:///ejemplo.com/a` (barras de más), `https://ejemplo.com\a` (barra invertida) y `https://ejemplo%2Ecom/a` (punto codificado) se leen como `https://ejemplo.com/a` y dan 409 si esa dirección ya existe. Las partes son: esquema (`url.protocol`), `//`, credenciales (`url.username`/`url.password` con `@` si las hay, tal cual: distinguen mayúsculas), dominio y puerto (`url.host`), ruta (`url.pathname`) y el resto (`url.search` + `url.hash`).
- El esquema y el dominio pasan a **minúsculas** (`new URL` ya los entrega así).
- Si la ruta termina en `/`, se quita **una** barra (`/a/` → `/a`; `/` → vacío). Así `https://ejemplo.com/` = `https://ejemplo.com` y `/a/?x=1` = `/a?x=1`.
- La ruta (sin esa barra), los parámetros y el fragmento quedan **tal cual** (con sus mayúsculas).
- `http` y `https` siguen distintos, y con y sin `www.` también.
- Ejemplos: `HTTPS://EJEMPLO.COM/a` → `https://ejemplo.com/a` · `https://ejemplo.com/a/?x=1` → `https://ejemplo.com/a?x=1` · `https://ejemplo.com/A` → `https://ejemplo.com/A` · `https:///EJEMPLO.COM/a` → `https://ejemplo.com/a` · `https://ejemplo.com\a` → `https://ejemplo.com/a` · `https://ejemplo%2Ecom/a` → `https://ejemplo.com/a`.
- Efecto aceptado de leer como el navegador: el puerto por omisión desaparece (`https://ejemplo.com:443/a` = `https://ejemplo.com/a`) y la ruta queda en su forma estándar (`/a/../b` → `/b`). Los enlaces ya guardados en las bases `dev` y de previsualización conservan su `normalized_url` anterior; producción aún no tiene enlaces.
- **Ronda 2 (D-026, REV-1): se devuelven las tildes.** `new URL` codifica lo no ASCII (`ñ` → `%C3%B1`, 6 caracteres), y la dirección normalizada podía pasar de 2048 y dar 500 con una dirección válida (`https://ejemplo.com/` + 400 `ñ`: 420 → 2420). Por eso, a lo que va después del dominio (ruta sin la barra final + `url.search` + `url.hash`) se le aplica `decodeURI`; si `decodeURI` lanza (un `%` mal formado), esa parte queda como la entrega `new URL`. Ejemplos: `https://ejemplo.com/` + 400 `ñ` → la misma dirección (420 caracteres) → **201** y, enviada otra vez, **409**; `https://ejemplo.com/%C3%B1` = `https://ejemplo.com/ñ` (abren lo mismo); `https://ejemplo.com/a%2Fb` → queda `a%2Fb` (`decodeURI` no decodifica `/`, `?`, `#` ni los demás reservados). Efecto aceptado: `%25` se decodifica a `%`, así que un separador codificado dos veces choca con el codificado una vez (`/a%252Fb` → `/a%2Fb` = `/a%2Fb` → 409 falso; REV-12, borde que espera para VS-005), un caso sin uso real; y con `%` mal formado más cientos de letras no ASCII el largo aún puede pasar de 2048 (familia de BRK-C-4, borde que espera para VS-005).

### 5.2 Base de datos para pruebas y tipo `Db`
- `src/db/client.ts` · `type Db` = el tipo base común de Drizzle para PostgreSQL (`PgDatabase<PgQueryResultHKT, typeof schema>` de `drizzle-orm/pg-core`), que aceptan tanto la base real (`node-postgres`) como la de pruebas (PGlite). `getDb(): Db` crea **una sola vez** un `Pool` de `pg` con `DATABASE_URL`, lo registra con `attachDatabasePool` de `@vercel/functions` y devuelve `drizzle({ client: pool, schema })`. Si falta `DATABASE_URL`, lanza `Error("DATABASE_URL_MISSING")` al llamarse (no al importarse).
- `src/db/test-db.ts` · `createTestDb(): Promise<{ db: Db; close: () => Promise<void> }>`: un PGlite **nuevo y vacío en memoria** por llamada, con todas las migraciones de `drizzle/` aplicadas. `close()` lo cierra; después, cualquier consulta con ese `db` falla (sirve para probar el error de la base).
- Para contar o leer enlaces, el tester usa la tabla directamente: `import { links } from "@/db/schema"` y `await db.select().from(links)`.

### 5.3 Tabla `links` (`src/db/schema.ts`)
| Campo en código | Columna | Tipo | Reglas |
|---|---|---|---|
| `id` | `id` | entero, identidad generada | clave primaria |
| `shortCode` | `short_code` | `varchar(6)` | no nulo · índice único `links_short_code_unique` · distingue mayúsculas |
| `longUrl` | `long_url` | `varchar(2048)` | no nulo · tal como se escribió (sin lo quitado al inicio y al final) |
| `normalizedUrl` | `normalized_url` | `varchar(2048)` | no nulo · índice único `links_normalized_url_unique` (C-002, C-015) · **término nuevo del glosario** ("Dirección normalizada") |
| `description` | `description` | `varchar(150)` | no nulo |
| `isActive` | `is_active` | `boolean` | no nulo · por defecto `true` |
| `createdAt` | `created_at` | `timestamp with time zone` | no nulo · lo pone la app con `now()` (UTC, C-014) |
| `updatedAt` | `updated_at` | `timestamp with time zone` | no nulo · al crear = `createdAt` |

Sin borrado: no existe ninguna función ni ruta que borre enlaces (C-005).

### 5.4 Rutas y respuestas HTTP exactas

**`GET /admin`** (panel, P-3, `src/proxy.ts`, `matcher: ["/admin", "/admin/:path*"]`)
- Sin usuario y clave válidos (`isAuthorized` da `false`): **401**, con los encabezados `WWW-Authenticate: Basic realm="ShortApp", charset="UTF-8"`, `Content-Type: text/html; charset=utf-8` y `Cache-Control: no-store`. El cuerpo es `renderMessagePageHtml` con los textos de "Acceso restringido" (§6.1). Es lo que se ve al pulsar **Cancelar**; con usuario o clave equivocados, el navegador vuelve a pedirlos (CA-1).
- Con usuario y clave válidos: sigue al panel, **200**.

**`POST /api/links`** (crear, P-6, `src/app/api/links/route.ts` → `createLinkHandler`). Petición: `Content-Type: application/json`, cuerpo `{ "longUrl": string, "description": string }`. Todas las respuestas son JSON (`Content-Type: application/json`) y llevan `Cache-Control: no-store`. El orden de las revisiones es: acceso → cuerpo → validación → creación.

| Caso | Código | Encabezados extra | Cuerpo exacto |
|---|---|---|---|
| **Sin usuario y clave, o alguno distinto** (CA-2, pedido 1) | **401** | `WWW-Authenticate: Basic realm="ShortApp", charset="UTF-8"` | `{"error":"UNAUTHORIZED"}` · no se guarda nada |
| Cuerpo que no es JSON, o `Content-Type` que no es `application/json` (ronda 1, D-025, BRK-U-2: se compara el tipo antes del primer `;`, sin espacios y sin distinguir mayúsculas; `application/json; charset=utf-8` vale; sin el encabezado, `text/plain`, `application/x-www-form-urlencoded` o `multipart/form-data` no). Se revisa **después** del acceso | 400 | — | `{"error":"INVALID_BODY"}` · no se guarda nada |
| **Campos inválidos** (CA-5 a CA-8, pedido 3) | **400** | — | `{"error":"VALIDATION_FAILED","fields":{…}}`, con **solo** los campos que fallan. Valores: `longUrl` → `"INVALID_FORMAT"` o `"TOO_LONG"`; `description` → `"REQUIRED"` o `"TOO_LONG"`. Ejemplo con los dos vacíos: `{"error":"VALIDATION_FAILED","fields":{"longUrl":"INVALID_FORMAT","description":"REQUIRED"}}` · no se guarda nada |
| Dirección repetida (CA-9, desde P-8) | 409 | — | `{"error":"DUPLICATE_LONG_URL"}` · no se guarda nada |
| **Creado** (CA-3) | **201** | — | `{"shortCode":"<6>","shortUrl":"<origen>/<shortCode>","longUrl":"<guardada>","description":"<guardada>"}`. `<origen>` = el origen de la petición (`new URL(request.url).origin`), p. ej. `https://<proyecto>.vercel.app` |
| Error inesperado (base caída, códigos agotados) | 500 | — | `{"error":"INTERNAL_ERROR"}` |

**`GET /{shortCode}`** (redirección pública, P-9, `src/app/[shortCode]/route.ts` → `openShortLinkHandler`). No pide usuario ni clave. Nunca devuelve `WWW-Authenticate`.

| Caso | Código | Encabezados | Cuerpo |
|---|---|---|---|
| **El código existe** (6 caracteres de a-z, A-Z, 0-9, comparación exacta con mayúsculas) (CA-16, **CA-18**, pedido 2) | **307** (redirección temporal) | `Location: <longUrl guardada en su forma estándar: new URL(longUrl).href>` · **`Cache-Control: no-store`** | vacío |
| No existe, o no tiene la forma de un código (otro largo, otros caracteres) (CA-17) | **404** | `Content-Type: text/html; charset=utf-8` · `Cache-Control: no-store` · sin `Location` | `renderMessagePageHtml` con los textos de "Enlace no encontrado" (§6.2) |
| La base falla (F-002, estado 3) | **500** | `Content-Type: text/html; charset=utf-8` · `Cache-Control: no-store` | `renderMessagePageHtml` con los textos de "No se pudo abrir el enlace" (§6.2) |

- **Por qué `307` + `no-store`** (CA-18, C-018): 307 es "temporal" (el navegador no la recuerda como permanente, a diferencia de 301 y 308) y `no-store` prohíbe guardarla al navegador y a cualquier intermediario (incluida la red de Vercel). Así, cada apertura vuelve a la app.
- `new URL(longUrl).href` es igual a la dirección guardada en todos los casos de prueba (ASCII y con ruta). Solo cambia letras del dominio a minúsculas, agrega `/` si no hay ruta y codifica caracteres no ASCII (los encabezados HTTP no los admiten).

**`GET /`** (inicio, P-1): **200**, título de pestaña `ShortApp` y `AppHeader` sin sección. No tiene más contenido (pregunta 2). Desde la ronda 2 (REV-3), la marca de la cabecera y el título de la pestaña salen de `texts.brand` (`texts.ts`, único archivo de textos); se ven igual.

**Encabezados de seguridad en todas las respuestas** (ronda 2, D-026, SEC-1; `web/next.config.ts`, `async headers()` con `source: "/:path*"`). Toda respuesta de la app lleva, además de los suyos: `X-Frame-Options: DENY` · `Content-Security-Policy: frame-ancestors 'none'` · `X-Content-Type-Options: nosniff` · `Referrer-Policy: strict-origin-when-cross-origin`. Se comprueban como mínimo en: `GET /` (200), `GET /admin` sin clave (401) y con clave (200), `POST /api/links` (201 y 400), `GET /{código existente}` (307) y `GET /{código inexistente}` (404). Efecto: ninguna página de la app se puede mostrar dentro de un marco de otro sitio (clickjacking).

### 5.5 Pantalla del panel (`/admin`) — identificadores y comportamiento

| Elemento | Identificador | Atributos y comportamiento |
|---|---|---|
| Marca | `data-testid="app-brand"` | Texto `ShortApp` (en todas las páginas) |
| Sección | `data-testid="app-section"` | Texto `Panel` (solo en el panel) |
| Título | `h1` (rol `heading`, nivel 1) | `Acortar un enlace` |
| Texto de apoyo | `data-testid="page-lead"` | Texto de §6.1 |
| Formulario | `data-testid="shorten-form"` | `<form noValidate>` |
| Campo "Dirección larga" | `id="longUrl"`, `name="longUrl"`, `data-testid="long-url-input"` | `type="text"`, `inputMode="url"`, `autoComplete="off"`, `autoCapitalize="none"`, `spellCheck={false}`, `enterKeyHint="next"`, **sin `maxLength`**. Foco inicial. **Enter:** `preventDefault` y foco a "Descripción" (no envía) |
| Ayuda | `id="longUrl-help"`, `data-testid="long-url-help"` | — |
| Error | `id="longUrl-error"`, `data-testid="long-url-error"` | Solo si hay error. El campo con error lleva `aria-invalid="true"` y `aria-describedby="longUrl-help longUrl-error"`; sin error, `aria-describedby="longUrl-help"` y sin `aria-invalid` |
| Campo "Descripción" | `id="description"`, `name="description"`, `data-testid="description-input"` | `type="text"`, `enterKeyHint="go"`, sin `maxLength`. **Enter** envía (igual que **Acortar**) |
| Ayuda / error | `description-help` / `description-error` (mismos `id` con el prefijo `description-`) | Igual que "Dirección larga" |
| Botón | `data-testid="shorten-button"`, `type="submit"` | Normal: `Acortar`. **Enviando:** texto `Acortando…`, rueda `aria-hidden="true"`, `aria-busy="true"` y `aria-disabled="true"`. **No** usa el atributo `disabled` (para que el foco se quede en el botón). Mientras envía, otro clic o Enter **no** manda otra petición |
| Aviso de repetida | `data-testid="duplicate-alert"`, `role="status"` | Desde P-8. `<strong>` con la primera frase |
| Error general | `data-testid="general-error-alert"`, `role="alert"` | — |
| Resultado | `data-testid="short-url-result"` | `h2` `Enlace creado` |
| Dirección corta | `data-testid="short-url"` | Texto exacto de `shortUrl` de la respuesta 201, sin espacios |
| Botón Copiar | `data-testid="copy-button"` | `Copiar`. Llama a `navigator.clipboard.writeText(shortUrl)` |
| Confirmación | `data-testid="copy-status"`, `role="status"` | `Dirección corta copiada.` solo si la escritura en el portapapeles se cumplió; si falla, no aparece nada |
| Descripción guardada | `data-testid="saved-description"` | `description` de la respuesta 201 |

**Comportamiento del envío (P-7 y P-8):**
1. Al enviar: desaparecen los errores, el aviso, el error general y el resultado anteriores, y el botón pasa a "enviando". Los campos conservan lo escrito.
2. **201** → resultado con `shortUrl` y `description`, los dos campos vacíos y el foco en **Copiar**.
3. **400 `VALIDATION_FAILED`** → mensaje bajo cada campo que trae `fields`, y el foco en el **primer** campo con error ("Dirección larga" antes que "Descripción").
4. **409** → aviso de repetida, sin resultado, y el foco en "Dirección larga".
5. Cualquier otra respuesta (401, 400 `INVALID_BODY`, 500) o un fallo de red → error general, y el foco **se queda en el botón Acortar**.
6. Los mensajes siguen visibles mientras el usuario escribe. Solo desaparecen con el siguiente envío. No hay validación mientras se escribe.

**Comportamientos con tiempo:** **ninguno**. No hay mensajes que desaparezcan solos. La confirmación de copiado sigue hasta el siguiente envío, y el estado "enviando" dura lo que tarde la respuesta.

**Páginas de mensaje** ("Acceso restringido", "Enlace no encontrado", "No se pudo abrir el enlace"): `data-testid="app-brand"`, `h1` y `data-testid="message-text"`. Sin enlaces (`<a>`).

### 5.6 Configuración de pruebas y scripts (la escribe el Manager en la preparación; P-5 agrega los de base de datos)
- **`web/vitest.config.mts`:** `test.environment: "node"`; `test.include: ["src/**/*.test.ts", "tests/acceptance/integration/**/*.test.ts"]`; `test.alias: { "@/": fileURLToPath(new URL("./src/", import.meta.url)) }`. Se usa `fileURLToPath` y no `.pathname`, porque en Windows `.pathname` deja la ruta como `/C:/…`.
- **`web/playwright.config.ts`:** carga `web/.env.local` con `process.loadEnvFile` si el archivo existe; `testDir: "tests/acceptance/e2e"`; `forbidOnly: !!process.env.CI`; `retries: 0`; `workers: 1`; `reporter: [["list"], ["html", { open: "never" }]]`; `use: { baseURL: process.env.BASE_URL ?? "http://localhost:3000", locale: "es-CO", timezoneId: "America/Bogota", trace: "retain-on-failure" }`, más `extraHTTPHeaders` con `x-vercel-protection-bypass` y `x-vercel-set-bypass-cookie: "true"` solo si existe `VERCEL_AUTOMATION_BYPASS_SECRET`; un proyecto `chromium-desktop` (`devices["Desktop Chrome"]`, `viewport: { width: 1366, height: 768 }`); `webServer` solo si **no** hay `BASE_URL`: `command: process.env.CI ? "npm run start" : "npm run dev"`, `url: "http://localhost:3000"`, `reuseExistingServer: !process.env.CI`.
- **Credenciales en las E2E:** las pruebas leen `process.env.ADMIN_USER` y `process.env.ADMIN_KEY` (las mismas variables que usa la app) y las pasan como `httpCredentials` solo en los contextos que deben entrar al panel.
- **Datos en las E2E:** ninguna E2E supone la base vacía. Cada dirección larga que crean es **única por corrida** (con marca de tiempo), porque la base de desarrollo y la de previsualización se reutilizan.
- **Scripts de `web/package.json`:** `"dev": "next dev"`, `"build": "next build"`, `"start": "next start"`, `"lint": "eslint"`, `"typecheck": "next typegen && tsc --noEmit"` (genera antes los tipos de rutas de Next 16, como `LayoutProps`; sin eso falla en una copia limpia), `"test": "vitest run"` (con `--passWithNoTests` solo hasta P-5), `"test:e2e": "playwright test"`. Desde P-5: `"db:generate": "drizzle-kit generate"`, `"db:migrate": "drizzle-kit migrate"` y `"vercel-build": "drizzle-kit migrate && next build"`.

---

## 6. Textos exactos

> Viven en **un solo archivo**: `web/src/ui/texts.ts` (y los usa también `renderMessagePageHtml`). Se copian **letra por letra**. Caracteres especiales: **"…"** es **un solo carácter** (U+2026, puntos suspensivos); **"·"** es el **punto medio** (U+00B7), con un espacio normal a cada lado. No hay espacios duros. Los iconos son `aria-hidden` y no forman parte del texto. Las pruebas comparan el texto visible con los espacios normalizados.

### 6.1 F-001 (panel y acceso)
| Dónde | Texto exacto |
|---|---|
| Título de la pestaña (panel) | `Acortar un enlace · ShortApp` |
| Marca y sección (`AppHeader`) | `ShortApp` · `Panel` |
| Título (h1) | `Acortar un enlace` |
| Texto de apoyo | `Escriba la dirección larga y una descripción. ShortApp le entrega una dirección corta para copiar y compartir.` |
| Etiqueta del campo 1 | `Dirección larga` |
| Ayuda del campo 1 | `Debe empezar por http:// o https://` |
| Etiqueta del campo 2 | `Descripción` |
| Ayuda del campo 2 | `Obligatoria, hasta 150 caracteres` |
| Botón | `Acortar` |
| Botón mientras envía | `Acortando…` (U+2026) |
| `longUrl` = `INVALID_FORMAT` (CA-5) | `La dirección larga no es válida. Debe empezar por http:// o https://, tener un dominio como ejemplo.com y no tener espacios.` |
| `longUrl` = `TOO_LONG` (CA-6) | `La dirección larga es demasiado larga. El máximo es 2048 caracteres.` |
| `description` = `REQUIRED` (CA-7) | `La descripción es obligatoria.` |
| `description` = `TOO_LONG` (CA-8) | `La descripción es demasiado larga. El máximo es 150 caracteres.` |
| Aviso de repetida (CA-9) | `Esta dirección larga ya está guardada. No se creó un enlace nuevo.` (en negrita: `Esta dirección larga ya está guardada.`) |
| Error general (estado 11) | `No se pudo crear el enlace. Revise su conexión e inténtelo de nuevo.` |
| Título del resultado (h2) | `Enlace creado` |
| Etiqueta de la dirección corta | `Dirección corta` |
| Botón del resultado | `Copiar` |
| Confirmación de copiado (CA-4) | `Dirección corta copiada.` |
| Etiqueta de la descripción guardada | `Descripción` |
| Título de la pestaña (acceso restringido) | `Acceso restringido · ShortApp` |
| Título (h1), acceso restringido | `Acceso restringido` |
| Texto, acceso restringido | `Para entrar al panel se necesitan el usuario y la clave. Recargue la página para volver a intentarlo.` |

### 6.2 F-002 (páginas públicas)
| Dónde | Texto exacto |
|---|---|
| Título de la pestaña | `Enlace no encontrado · ShortApp` |
| Marca (`AppHeader`) | `ShortApp` |
| Título (h1) — CA-17, C-007 | `Enlace no encontrado` |
| Texto de apoyo | `La dirección corta que abrió no existe. Revise que esté completa y escrita igual, con las mismas mayúsculas y minúsculas.` |
| Título de la pestaña (estado 3) | `No se pudo abrir el enlace · ShortApp` |
| Título (h1), estado 3 | `No se pudo abrir el enlace` |
| Texto, estado 3 | `Hubo un problema temporal. Inténtelo de nuevo en unos minutos.` |

### 6.3 Inicio (P-1; sin diseño aprobado propio, pregunta 2)
| Dónde | Texto exacto |
|---|---|
| Título de la pestaña | `ShortApp` |
| Marca (`AppHeader` sin sección) | `ShortApp` |

---

## 7. Trazabilidad

### 7.1 Casos de prueba → pasos
| TC | Paso | TC | Paso | TC | Paso |
|---|---|---|---|---|---|
| TC-001 | P-7 (y P-10 publicado) | TC-020 | P-6 | TC-039 | P-3 (clave), P-5 (conexión), P-10 (completo) |
| TC-002 | P-6 | TC-021 | P-6 | TC-040 | P-4 |
| TC-003 | P-6 | TC-022 | P-6 | TC-041 | P-9 (y P-10 publicado) |
| TC-004 | P-7 (y P-10 publicado) | TC-023 | P-6 | TC-042 | P-9 |
| TC-005 | P-3 (y P-10 publicado) | TC-024 | P-8 | TC-043 | P-9 |
| TC-006 | P-3 (y P-10 publicado) | TC-025 | P-8 | TC-044 | P-9 |
| TC-007 | P-6 | TC-026 | P-8 | TC-045 | P-9 |
| TC-008 | P-6 | TC-027 | P-8 | TC-046 | P-9 |
| TC-009 | P-6 | TC-028 | P-8 | TC-047 | P-6 |
| TC-010 | P-6 | TC-029 | P-8 | TC-048 | P-6 |
| TC-011 | P-6 | TC-030 | P-8 | TC-049 | P-8 |
| TC-012 | P-6 | TC-031 | P-8 | TC-050 | P-8 |
| TC-013 | P-7 | TC-032 | P-8 | TC-051 | P-6 |
| TC-014 | P-6 | TC-033 | P-8 | TC-052 | P-6 |
| TC-015 | P-6 | TC-034 | P-8 (base en P-5) | TC-053 | P-6 |
| TC-016 | P-6 | TC-035 | P-6 (base en P-5) | TC-054 | P-6 |
| TC-017 | P-7 | TC-036 | P-6 | TC-055 | P-6 |
| TC-018 | P-6 | TC-037 | P-6 | TC-056 | P-9 (y P-10 publicado) |
| TC-019 | P-6 | TC-038 | P-6 | TC-057 | P-9 |

Los 57 casos de F-001 (TC-001 a TC-040 y TC-047 a TC-055) y de F-002 (TC-041 a TC-046, TC-056 y TC-057) están cubiertos. Pruebas sin `TC`: `SMOKE-1` (P-1, P-2) y `JOURNEY-1` (P-10), que pide el esbozo.

### 7.2 Búsqueda de secretos (TC-039; la corre el Manager)
1. El Manager escribe en un archivo temporal **fuera del repositorio** (su carpeta de borradores) los valores reales de `ADMIN_USER`, `ADMIN_KEY` y `DATABASE_URL`, uno por línea, sin mostrarlos en pantalla.
2. Corre `git grep -n -F -f <archivo temporal>`: debe salir **sin resultados** (código de salida 1).
3. Revisa también **todo el historial**: en PowerShell, `git grep -F -f <archivo temporal> (git rev-list --all)`. Debe dar 0 resultados.
4. Borra el archivo temporal. Anota en `evidence/` solo "0 resultados" y la fecha, **nunca** los valores.

### 7.3 Archivos → pasos
| Archivo | Paso |
|---|---|
| `web/src/app/layout.tsx`, `web/src/app/page.tsx`, `web/src/ui/AppHeader.tsx`, `web/public/styles.css`, `web/eslint.config.mjs` | P-1 (estilos ampliados en P-3, P-4 y P-7) |
| `.github/workflows/ci.yml` | P-2 (ampliado en P-3 y P-5; lo escribe el Manager) |
| `web/src/server/admin-auth.ts`, `web/src/proxy.ts`, `web/src/ui/message-page-html.ts`, `web/src/ui/texts.ts`, `web/src/app/admin/page.tsx`, `web/.env.example` | P-3 |
| `web/src/ui/ShortenForm.tsx` | P-4 (envío en P-7, aviso en P-8) |
| `web/src/db/schema.ts`, `web/src/db/client.ts`, `web/src/db/test-db.ts`, `web/drizzle.config.ts`, migración `create_links` | P-5 |
| `web/src/server/links/validate-link-input.ts`, `short-code.ts`, `create-link.ts`, `create-link-handler.ts`, `web/src/app/api/links/route.ts` | P-6 |
| `web/src/ui/ShortUrlResult.tsx`, `web/src/ui/Alert.tsx` | P-7 |
| `web/src/server/links/normalize-long-url.ts` | P-8 |
| `web/src/server/links/open-short-link-handler.ts`, `web/src/app/[shortCode]/route.ts`, `web/src/server/links/reserved-paths.test.ts` | P-9 |
| `web/tests/acceptance/e2e/published-journey.spec.ts` | P-10 |

---

## 8. Página de avance (`_project/status.html`) — propuesta de publicación
**Recomendación: GitHub Pages**, publicada por un workflow propio (`.github/workflows/status-page.yml`, lo escribe el Manager) que sube **solo** `_project/status.html` cada vez que cambia en `main`. Dirección: `https://jdrodriguez1000.github.io/SHORTAPP/`.
- **Por qué:** el repositorio ya es público (D-001), así que Pages es gratis. No mezcla la página de avance con la app de Vercel ni ocupa una ruta de la app. Se actualiza sola con el `push` del cierre de sesión.
- **Contra:** la página es pública (no debe llevar datos personales ni secretos, igual que el repositorio, C-013). Las carpetas que empiezan por `_` no se publican con la configuración normal de Pages, por eso se usa el workflow que sube solo ese archivo.
- **Alternativas:** ruta `/status.html` dentro de la app en Vercel (mezcla el seguimiento del proyecto con el producto); proyecto de Vercel aparte (otra cuenta de despliegue que mantener).
- No es parte de VS-001: es de la cadena de entrega del proyecto. El Manager la hace cuando el usuario apruebe, sin pasos ni líneas de esta slice.

---

## 9. Riesgos y supuestos técnicos

| # | Riesgo o supuesto | Cómo se detecta | Qué se hace |
|---|---|---|---|
| R-1 | **La red de Vercel o el navegador guardan la redirección** (riesgo de la slice) | TC-057 (`Cache-Control: no-store`, 307) en integración; TC-056 en la E2E publicada (P-10) | Si TC-056 falla publicado, se revisan los encabezados que llegan de verdad con `curl -I` (lo corre el Manager) |
| R-2 | **Un código tapa una ruta de la app** (riesgo de la slice) | `reserved-paths.test.ts` (P-9) en cada corrida de la CI | Ver P-9, pedido 5 |
| R-3 | **Protección de Vercel en las previsualizaciones**: con la protección por defecto, ni el celular ni una persona sin cuenta de Vercel abren la previsualización, y el panel pediría dos ingresos | Al publicar en P-1 | Pregunta 3: recomendación, desactivarla (el panel ya tiene su clave y la redirección es pública por C-012). Si no, se usa `VERCEL_AUTOMATION_BYPASS_SECRET` en las E2E y la prueba del celular se hace en producción tras el PR |
| R-4 | **Portapapeles en Chromium sin pantalla**: Playwright advierte que los permisos (`clipboard-read`, `clipboard-write`) "pueden dejar de funcionar" entre versiones | **Prueba de humo del Manager** antes del lote 1: con `grantPermissions(["clipboard-read", "clipboard-write"])`, escribir y leer el portapapeles en una página local da el mismo texto; **control:** sin el permiso, la lectura falla | Si falla, TC-004 se reduce en la E2E a verificar la llamada a `writeText` con su texto (envolviendo la función del navegador), y la copia real queda para el dispositivo (P-10) |
| R-5 | **TC-056 debe distinguir "llegó a la app" de "salió de la caché"** | **Prueba de humo del Manager** antes del lote 1: con una sesión CDP de Chromium (`Network.requestWillBeSent`), una redirección **301 sin `no-store`** de control abierta dos veces marca `redirectResponse.fromDiskCache = true` la segunda vez | Si el control funciona, TC-056 afirma `fromDiskCache` distinto de `true` en las dos aperturas. Si no se puede distinguir, TC-056 queda en "las dos llegan a la `longUrl` con 307 visto" y la garantía la da TC-057 (se anota como límite de la prueba) |
| R-6 | **PGlite no es igual al PostgreSQL de Neon** en todo | Las mismas migraciones corren en PGlite (pruebas), en el PostgreSQL 17 de la CI y en Neon (despliegue); la E2E de la CI pasa por PostgreSQL de verdad | La tabla usa solo tipos básicos e índices únicos. PGlite procesa una consulta a la vez: TC-034 prueba la regla, y la garantía real ante peticiones simultáneas la da el índice único |
| R-7 | **Neon se suspende tras 5 minutos sin uso** (plan Free) y la primera consulta tarda más | Primera E2E publicada lenta | Tiempo de espera de las E2E por defecto (30 s). No afecta a la regla |
| R-8 | **Migración automática en `vercel-build`** aplicada a la base equivocada | `DATABASE_URL` distinta por entorno en Vercel (Production → `main`, Preview → `preview`) | El Manager revisa las variables en P-5 antes del primer despliegue con base de datos. Alternativa: migraciones a mano (pregunta 4) |
| R-9 | **Rutas de varios segmentos** (`/a/b`) muestran el 404 por defecto de Next.js, no "Enlace no encontrado" | Fuera de CA-17 (solo un segmento) | Se propone como borde que espera (reporte) |
| R-10 | **Bordes que esperan con un comportamiento provisional**: un tabulador o salto de línea **en medio** de la dirección se rechaza por formato (la regla "sin espacios en medio" usa cualquier espacio en blanco). En la descripción solo se quitan espacios (U+0020), no tabuladores. Un emoji cuenta como 1 carácter (punto de código). `https://ejemplo` (sin punto) y `localhost` se rechazan y las IP se aceptan. `/a//` quita una sola barra | **No** llevan prueba en esta slice (sus resultados no están definidos, F-001 "Bordes que esperan") | Se informan al usuario; VS-005 los define y sus pruebas fijan el resultado |
| R-11 | **El navegador recuerda el usuario y la clave** (no hay "salir" hasta VS-002) | — | Aceptado por D-003 (riesgo de la slice) |
| R-12 | **Lote 5 cerca del límite** (~170 líneas) | Autorrevisión del coder, punto 13 | Si pasa de 200, el coder lo avisa; no se parte P-6 sin aprobación del usuario |
| R-13 | **`create-link-handler` usa el origen de la petición** para `shortUrl` | TC-001 compara con `baseURL` en local y en la previsualización | Detrás de Vercel, el origen es el dominio público. Si un dominio propio llega después (fuera del roadmap), se revisa |
