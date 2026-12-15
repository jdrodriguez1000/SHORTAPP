# Decisiones del proyecto
**Última actualización:** 2026-12-15
**Último ID usado:** D-063

> **Reglas del archivo:**
> - Dos capas: (1) *Índice de decisiones vigentes*, una línea `D-XXX — decisión`, máx. ~30 líneas, se lee al inicio; (2) *Registro completo*, se consulta por demanda, siempre antes que el resto de la memoria fría.
> - Formato del registro: `### D-XXX — fecha — título` + `Decisión` · `Razón` · `Alternativas descartadas` · `Estado` (`Vigente` / `Reemplazada por D-YYY (fecha)`) · `Relacionada con`.
> - **Solo se agrega.** Única edición permitida: el campo `Estado`. Al reemplazar una decisión, sale del índice y entra la nueva.
> - **El agente propone durante la sesión y registra en el cierre lo no objetado, sin volver a preguntar.** Solo decisiones con impacto (alcance, modelo, metodología, herramientas, reglas de trabajo). Los IDs nunca se reutilizan.
> - Si el índice pasa de ~30 líneas, se resume agrupando decisiones del mismo tema en una línea.

## Índice de decisiones vigentes (memoria caliente — leer al inicio)
- D-001 — Repositorio en GitHub (`jdrodriguez1000/SHORTAPP`, público), rama `main`; cada cierre hace commit y push.
- D-002 — Los agentes se lanzan en paneles de Herdr.
- D-006 — El dispositivo principal es **siempre el portátil** (Windows, navegador) en todas las pantallas, incluida la redirección pública; el celular funciona sin desbordes desde 320 px.
- D-007 — Sistema de diseño = alternativa C "Grafito" (`_project/design-system.md` v1): modo claro y oscuro según el sistema, letra del sistema, trato de **usted**.
- D-008 — Stack confirmado: Next.js 16.4.5 (React + Node.js, TypeScript, App Router) en `web/`; código de la app = `web/src/` + `web/public/styles.css`; alojado en Vercel (Root Directory `web`).
- D-010 — Pruebas y CI: Vitest 5 + PGlite; Playwright 1.64 en Chromium de escritorio 1366×768; GitHub Actions con PostgreSQL 17. Mutación: se decide al cerrar VS-001.
- D-011 — Estilos con CSS propio (`web/public/styles.css`, tokens de "Grafito"), sin librería.
- D-012 — Contratos del servidor: código de error en inglés y texto en español solo en pantalla (`texts.ts`); redirección 307 + `Cache-Control: no-store`; `updatedAt` = `createdAt` al crear.
- D-013 — Publicación: `/` muestra solo la cabecera "ShortApp"; protección de Vercel desactivada en las previsualizaciones.
- D-014 — Página de avance en GitHub Pages (`https://jdrodriguez1000.github.io/SHORTAPP/`), publicada por un workflow que sube solo `_project/status.html`.
- D-015 — El coder no instala dependencias nuevas (su guarda solo permite `npm ci`); cada dependencia nueva es decisión del usuario y la instala el Manager.
- D-016 — Node.js 24 (LTS) como entorno: `@types/node@^24` en `web/` (Vitest 5 no admite el `^20` de la plantilla); en P-1 se fija `engines` y se confirma Node 24 en Vercel.
- D-017 — `typecheck` = `next typegen && tsc --noEmit`: genera los tipos de rutas de Next 16 antes de revisar (sin eso falla en la CI y en carpetas limpias).
- D-018 — `web/AGENTS.md`, que escribe `next dev`, se guarda en git.
- D-020 — Datos: PostgreSQL en Neon Free creado desde Vercel (integración Neon de Vercel, base `shortapp`, iad1): Production → rama `main`, cada previsualización → su propia rama `preview/<rama de git>`, portátil → rama `dev`; `DATABASE_URL` la pone Vercel. Drizzle ORM + drizzle-kit y `pg`; migraciones en cada despliegue (`vercel-build`).
- D-021 — Dependencias de P-5 aprobadas: drizzle-orm 0.45.4, pg 8.23.1, @vercel/functions 3.12.2; dev: drizzle-kit 0.31.11, @electric-sql/pglite 0.6.2, @types/pg 8.23.1 (4 alertas moderadas aceptadas como DT-002).
- D-019 — Capturas de revisión visual: desde la app compilada (`npm run build` + `CI=true CAPTURES=1`), en 1366, 1024, 640 y 320 px, claro y oscuro; las corre el Manager. → VEGU
- D-022 — La walking skeleton de un proyecto nuevo es un esqueleto mínimo sin reglas del negocio (página → servidor → escribir y leer en la base → CI → previsualización → producción, 3–4 pasos, 1–2 lotes); única excepción a "valor el mismo día". VS-001 no se recorta. → VEGU
- D-023 — Base de cada breaker: una rama de Neon copiada de `dev` (`break-uso`, `break-codigo`), creada y borrada por el Manager con `neonctl` 9.15.3; reproducciones en `web/tests/breakers`, solo en la carpeta del breaker (no se versionan).
- D-024 — Herramientas de la revisión de cierre: reviewer con jscpd 5.4.3, knip 6.53.0, complejidad de ESLint (máx. 10) por línea de comandos, `tsc` y Vitest, y **mutación con Stryker 10.1.1** (solo informe; instalado fuera del repositorio en `C:\Users\USUARIO\herramientas\stryker`); security con gitleaks 8.30.1 (siempre `--redact`), `npm audit` y `npm ls`. Cierra lo pendiente de D-010.
- D-025 — `POST /api/links` solo acepta `Content-Type: application/json` (otro tipo → 400 `INVALID_BODY`), contra envíos desde otros sitios (BRK-U-2); una dirección escrita de forma rara (`///`, `\`, `%2E`) se compara como la lee el navegador y da 409 (BRK-C-2).
- D-026 — Ronda 2 de VS-001: la dirección normalizada devuelve las tildes con `decodeURI` (REV-1); 4 encabezados de seguridad contra marcos en todas las respuestas (`next.config.ts`, SEC-1); pruebas que faltaban (REV-2, mutantes) y la marca desde `texts.ts` (REV-3); SEC-2 a SEC-7 y REV-4 a REV-10 como deuda DT-006 a DT-015.
- D-028 — VS-001 cierra sin ronda 3: REV-11 (`ñ` en el usuario de la dirección → 500) y REV-12 (`%252F` = `%2F` → 409 falso) son bordes que esperan para VS-005.
- D-029 — Retrospectiva de VS-001 aplicada (T-008, PR #2): architect pide formas equivalentes de la misma entrada; designer, el estado "texto largo sin espacios"; planner, tipo de contenido y encabezados de seguridad por ruta. Se comprueban en VS-002 y, con evidencia, se llevan a VEGU. → VEGU
- D-030 — Correo de VS-002 con **Resend**, plan gratuito (100/día desde medianoche UTC, 3.000/mes), remitente `onboarding@resend.dev` sin dominio propio: solo entrega al correo de la cuenta, que es el Gmail autorizado. La librería la instala el Manager (D-015).
- D-031 — Guardas del debugger: escribe en `web/tests/debug` (no se versiona) y `_project/debug`; corre `npx vitest run`, `npx tsc --noEmit`, `node -v`, `cd web` y git de solo lectura (PR #3).
- D-032 — `hookTimeout: 60_000` en `web/vitest.config.mts` por la causa de DBG-001 (PR #4, fusionado el 2026-12-10); reemplaza a D-027: el cierre local de un lote vuelve a `npx vitest run`.
- D-033 — Reglas de acceso de VS-002 (definición aprobada): respuesta igual para cualquier correo bien escrito; correo sin espacios ni mayúsculas, variantes de Gmail son otro correo; límites globales de envío (A-012, A-013) y de intentos (A-008); envío fallido no cuenta; cerrar sesión → VS-003; códigos y sesiones como huella (C-019).
- D-034 — Diseño de VS-002 aprobado: correo con `type="text"` + `inputmode="email"`; mensaje neutro como `Alert` `info` gris, con "revise Spam y Promociones"; límite diario "desde las 19:00, hora de Colombia"; código fuera del asunto; cabecera sin "Panel"; "Ya tengo un código" → DT-017 (VS-003).
- D-035 — Plan de VS-002 aprobado (9 lotes): huella HMAC-SHA256 con `AUTH_HASH_SECRET` distinto por entorno; cookie `shortapp_session` `HttpOnly` `SameSite=Lax` de 7 días; `/admin` falla cerrado; `RESEND_READ_API_KEY` solo en el portátil (P-10); `ADMIN_*` sale de Production tras fusionar; DT-005/015 en P-8; DT-009 antes del lote 1; dependencia `resend` 6.43.1.
- D-036 — DT-016 adelantada al lote 1 de VS-002: las pruebas de integración crean sus bases de PGlite en un `beforeAll` (cubierto por el `hookTimeout` de 60 s) y ninguna fija su propio límite por caso; P-8 ya no la lleva. → VEGU
- D-037 — Una base de PGlite por `beforeAll` (amplía D-036): varias bases en un mismo hook comparten un solo `hookTimeout`. En el lote 3 de VS-002 el usuario eligió este arreglo en lugar del debugger. → VEGU
- D-038 — `POST /api/login/code` (plan VS-002 §5.4): `AUTHORIZED_EMAIL` vacía o en blanco = falta (500 `INTERNAL_ERROR`); JSON que no es objeto → 400 `INVALID_EMAIL`; pedir con otro correo **no** anula el código pendiente del autorizado.
- D-039 — H-1 (a) hecha (llega a Recibidos como "ShortApp"; otro correo → 403 `validation_error`); H-1 (b) se pasa a antes del lote 9, con `RESEND_READ_API_KEY`. Los scripts que leen `web/.env.local` los corre el usuario con `!` (el Manager no puede).
- D-040 — DBG-002: la página de avance se publica en dos jobs (`subir` → `publicar` con `needs:`), PR #5 (`17fc9ad`); veredicto "probable" (demora de GitHub al listar artefactos). Revisión de ese arreglo reducida por el usuario a security + Manager.
- D-041 — Lote 4 de VS-002: `EMAIL_OUTBOX_DIR ||=` en `playwright.config.ts` (un valor vacío no manda correos reales); el foco "en el botón mientras envía" solo se exige con clic; `route.ts` pasa a `getEmailSender` las dos variables por nombre.
- D-042 — Pilotos de velocidad pedidos desde VEGU (`temp/changes.md`, local) con 5 ajustes: marca `PV-XX` en decisión, archivo y commit; medida de partida en `_project/metrics-velocidad.md`; lo que vuelve a VEGU va por `_project/para-vegu.md`; PV-P1A y PV-P1B esperan a VS-003; el piloto del modo auto se gestiona en VEGU. → VEGU
- D-043 a D-046 — Pilotos activos desde el 2026-12-10: PV-P2 checkpoint corto entre lotes (`AGENTS.md` §4), PV-P6 infraestructura congelada durante la slice (playbook §2), PV-P7 tutor **por hitos** (`AGENTS.md` §1), PV-CAP regla de capturas por hash cumplida tal cual (playbook §2). → VEGU
- D-047 — Forma de trabajo: 2 o 3 lotes por sesión con checkpoint `[PV-P2]` entre lotes; cierre completo al terminar el día, al terminar una slice o cuando el Manager avise que el contexto pesa (o antes si el equipo se queda sin memoria). → VEGU
- D-048 — 2026-12-11, VS-002 lote 8 y DBG-003: límite de conexión de 10 s en `withDb` de las E2E (hecho); `getDb` y la primera petición lenta quedan como DT-020 y DT-021; plan §5.4: la redirección de `/admin` como la emite Next y 500 `INTERNAL_ERROR` si la base falla al buscar la sesión; un solo botón con rueda en `LoginScreen` (`ShortenForm` → DT-022).
- D-049 — 2026-12-11, ronda 1 de cierre de VS-002: un solo candado `pg_advisory_xact_lock` (`withAccessLock`) para pedir y comprobar códigos (P-11); grupo `pg` de Vitest contra PostgreSQL real en la CI y el portátil (`npm run test:pg`); Enter sin JavaScript → VS-003; hallazgos de reviewer y security → DT-024 a DT-032.
- D-050 — 2026-12-11: VS-002 en producción (`v0.006.000`): el panel solo se abre con el código por correo; `ADMIN_USER`/`ADMIN_KEY` retirados de Vercel y del código; Production tiene `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y su propio `AUTH_HASH_SECRET`. Reemplaza a D-003 y D-005.
- D-051 — 2026-12-11: veredictos de los pilotos al cerrar VS-002: adoptar PV-P2, PV-P6 y PV-P7 (como opción del usuario); ajustar PV-CAP (capturas sin animaciones). Texto para VEGU en `para-vegu.md`. → VEGU
- D-052 — 2026-12-11: alcance de T-018 con fichas: grupo 1 (ESLint, capturas, uniones), grupo 2 (DT-025, DT-008, DT-007, DT-024), grupo 3 (planner con concurrencia, playbook §3, §4 y §8, script de breakers); DT-018 y DT-019 siguen como deuda con disparador nuevo; PV-BIT → DT-033. Nivel Alto con revisión recortada a security + reviewer; construye el Manager.
- D-053 — 2026-12-11: D-037 se aplica también a `create-link.test.ts` y `open-link.test.ts`; el lote 1 de T-018 se commitea con `npm test` 2 de 3 en verde porque `main` da 0 de 3 (decide la CI); el corte intermitente de 15 archivos queda para el debugger (T-020).
- D-054 — 2026-12-11: `guard-bash-allowlist.mjs` revisa las opciones prohibidas solo en lo que el agente agrega después del permiso más largo que coincide (así se prohíbe repetir `--redact` o `--reporters`); en comandos `git`, bloquea rutas que salen del proyecto; el tester conserva `--reporter`, los breakers no. → VEGU
- D-055 — 2026-12-11: T-018 fusionado (PR #8, `bcfddf5`) **sin cambio de versión** (la app no cambia); revisión cerrada en la ronda 2; los hallazgos de la ronda 2 (SEC-8, SEC-9, consejo `:/ruta`, bordes de `env-breakers.sh`) y SEC-5/SEC-6 pasan a deuda DT-034 a DT-039 por decisión del usuario (las fichas decían Ahora para 4). DT-034 a DT-037 se atienden antes de lanzar agentes en VS-003.
- D-056 — 2026-12-14: T-021 fusionado (PR #9, `6e7604f`) sin cambio de versión: DT-034 a DT-037 atendidas; en `git diff` los agentes solo nombran `.env.example`, `git commit` sin `-t`/`-F`, `git switch` sin descartar cambios; revisión de un cambio de guardas recortada a solo security. → VEGU
- D-057 — 2026-12-14: definición de VS-003 (F-005 y F-006, 10 pasos, Q-0 a Q-10): listado en la pantalla del formulario, fecha sin hora, **Abrir** en pestaña nueva, al crear se vuelve a la página 1, empate → primero el último guardado, página inválida → la primera; cerrar sesión solo en ese navegador y sin confirmación. Los demás pendientes de la entrada y el formulario → lote de mantenimiento entre VS-003 y VS-004 (T-023).
- D-058 — 2026-12-14: diseño de VS-003 = opción A (columna de 640 px, una sola forma de fila); dirección larga siempre completa; si falla al pasar de página, el aviso reemplaza la lista; ningún mensaje tras cerrar sesión; el control de página que no aplica no existe.
- D-059 — 2026-12-14: plan de VS-003 (6 lotes, sin dependencias ni cambios de tablas): el navegador pide el listado a `GET /api/links?page=N` ("Cargando…" al abrir); `POST /api/sign-out` borra la fila de la sesión y un rechazo nunca lleva `Set-Cookie`; las E2E con cantidades exactas usan una base en memoria y **nunca vacían `links` en la base real**.
- D-060 — 2026-12-14: PV-P1A (3 agentes a la vez) **no se activa en VS-003**: haría falta una base por agente y solo serviría desde el lote 4. → VEGU
- D-061 — 2026-12-14: H-1 pasó ("Atrás" conserva lo escrito): `AdminPanel` va en `admin/page.tsx`, sin `layout.tsx`. M-1 y P-1 del designer del lote 2 → DT-040 y DT-041 (el usuario eligió Deuda para P-1); P-2 → recorrido del lote 6.
- D-062 — 2026-12-15: VS-003 (T-022) **suspendida** en el lote 3, con el trabajo A del tester sin terminar ni verificar en disco (sin commit), para repensar VEGU: propuestas F, G y G.1 en `para-vegu.md`; se evalúa un método nuevo y liviano aparte. Se retoma con el mismo ID.
- D-063 — 2026-12-15: **un solo VEGU con niveles** Lite, Intermedio y Full, elegidos en la Fase 0 (no un método aparte); se rediseña en `C:\Users\USUARIO\Documents\VEGU`. Todo sigue como propuesta: borrador en `para-vegu.md`. → VEGU

## Registro completo (memoria fría — consultar por demanda)

### D-001 — 2026-12-04 — Repositorio en GitHub, rama main
- **Decisión:** el proyecto vive en `https://github.com/jdrodriguez1000/SHORTAPP.git` (público), rama `main`; cada cierre de sesión hace commit y `git push origin main --tags`.
- **Razón:** el protocolo de cierre usa git como memoria ultrafría; el usuario dio el remoto.
- **Alternativas descartadas:** solo repositorio local (sin respaldo).
- **Estado:** Vigente
- **Relacionada con:** C-013 (por ser público, sin secretos)

### D-002 — 2026-12-04 — Agentes en Herdr
- **Decisión:** el Manager lanza los subagentes en paneles de Herdr, según `orchestrator-playbook`.
- **Razón:** Herdr ya está instalado y la sesión corre en él (`HERDR_ENV=1`); el usuario ve cada agente trabajar.
- **Alternativas descartadas:** abrir agentes a mano en otras terminales.
- **Estado:** Vigente
- **Relacionada con:** —

### D-003 — 2026-12-04 — Clave temporal en VS-001
- **Decisión:** se divide la walking skeleton: VS-001 (acortar y abrir) protege el panel con autenticación básica y una clave en variable de entorno; VS-002 trae el acceso por código de correo y retira la clave. C-011 queda flexibilizada solo durante VS-001; la redirección sigue pública (C-012).
- **Razón:** la VS-001 con acceso por correo + toda la instalación pasaba de 10 pasos; el panel no puede quedar abierto en internet.
- **Alternativas descartadas:** VS-001 con todo (demasiado grande); panel sin protección (rompe C-012); protección de despliegue de Vercel (bloquearía también la redirección pública).
- **Estado:** Reemplazada por D-050 (2026-12-11)
- **Relacionada con:** C-011, C-012, C-013, roadmap VS-001 y VS-002

### D-004 — 2026-12-04 — Stack preferido (por confirmar)
- **Decisión:** preferencia del usuario: frontend React + TypeScript, backend Node.js + TypeScript, base de datos PostgreSQL, alojamiento en Vercel con subdominio gratuito. Se confirma o ajusta (con documentación vigente y planes gratuitos) al planear VS-001; ahí se llenan los `COMPLETAR AL DECIDIR:`.
- **Razón:** el usuario conoce o quiere aprender ese stack y ya usa Vercel.
- **Alternativas descartadas:** app local en el PC (no permite compartir enlaces ni abrirlos en el celular).
- **Estado:** Reemplazada por D-008 (2026-12-06)
- **Relacionada con:** D-001, C-013

### D-005 — 2026-12-06 — Usuario y clave temporales en el entorno
- **Decisión:** la protección temporal del panel en VS-001 (D-003) usa autenticación básica con usuario y clave; ambos valores viven solo en las variables de entorno.
- **Razón:** la autenticación básica pide los dos datos; tenerlos fuera del código cumple C-013 en un repositorio público.
- **Alternativas descartadas:** usuario fijo escrito en el código (queda visible en el repositorio).
- **Estado:** Reemplazada por D-050 (2026-12-11)
- **Relacionada con:** D-003, C-012, C-013, F-001

### D-006 — 2026-12-06 — Portátil como dispositivo principal
- **Decisión:** toda pantalla se diseña y se construye primero para el portátil (navegador en Windows); el celular es secundario y debe funcionar sin desbordes desde 320 px. Aplica también a la página pública "Enlace no encontrado".
- **Razón:** el usuario usa el panel sobre todo en el portátil (Fase 0) y lo confirmó al diseñar VS-001.
- **Alternativas descartadas:** celular primero (lo había escrito el architect en F-001 §5 y se corrigió).
- **Estado:** Vigente
- **Relacionada con:** D-007, `_project/design-system.md`

### D-007 — 2026-12-06 — Sistema de diseño "Grafito"
- **Decisión:** el sistema de diseño es la alternativa C "Grafito" tal cual: blanco, negro y grises; color solo para estados y foco; modo claro y oscuro según el sistema operativo (sin interruptor propio); letra del sistema y de ancho fijo para la dirección corta; la app trata al usuario de usted.
- **Razón:** el usuario pidió "sobria pero elegante", con claro y oscuro, y eligió entre tres maquetas concretas (A Azul tinta, B Piedra y petróleo, C Grafito).
- **Alternativas descartadas:** A (menos elegante), B (botón cercano al verde de éxito); letra descargada (agrega una descarga); trato de tú.
- **Estado:** Vigente
- **Relacionada con:** D-006, `_project/design-system.md`, `_project/design/sistema/`

### D-008 — 2026-12-06 — Stack confirmado de ShortApp
- **Decisión:** Next.js 16.4.5 (App Router, carpeta `src/`, TypeScript), que une el frontend en React + TypeScript y el backend en Node.js + TypeScript en un solo proyecto, dentro de la carpeta `web/`. "Código de la app" = `web/src/` (sin `*.test.ts`) + `web/public/styles.css`. Alojamiento en Vercel (plan Hobby, subdominio gratuito, Root Directory = `web`). Node.js: la LTS por defecto de Vercel, fijada en `engines` en P-1. Navegadores: las dos últimas versiones de Chrome y Edge (Windows), Chrome Android y Safari iOS. Versiones verificadas con Context7 por el planner (reporte de VS-001).
- **Razón:** cumple la preferencia del usuario (D-004) con un solo proyecto que Vercel publica sin configuración.
- **Alternativas descartadas:** Vite + React con funciones de Vercel aparte (dos proyectos); React Router 7; código en la raíz del repositorio.
- **Estado:** Vigente
- **Relacionada con:** D-004, D-001, plan de VS-001 §2.1

### D-009 — 2026-12-06 — Base de datos y migraciones
- **Decisión:** PostgreSQL en Neon (plan Free), con ramas `main` (producción), `preview` (previsualizaciones) y `dev` (portátil). Acceso con Drizzle ORM 0.45.x + drizzle-kit 0.31.x y el controlador `pg` con `attachDatabasePool` de `@vercel/functions`. Las migraciones se generan con etiqueta (`drizzle-kit generate --name=<etiqueta>`), se versionan en `web/drizzle/`, nunca se editan una vez aplicadas y se aplican solas en cada despliegue (`vercel-build`: `drizzle-kit migrate && next build`), cada entorno en su rama.
- **Razón:** gratis, bases separadas por entorno y migraciones SQL legibles para el usuario.
- **Alternativas descartadas:** Supabase, Prisma Postgres; Prisma, `node-pg-migrate`; migraciones a mano por el Manager.
- **Estado:** Reemplazada por D-020 (2026-12-07)
- **Relacionada con:** D-008, C-013, plan de VS-001 P-5

### D-010 — 2026-12-06 — Pruebas y CI
- **Decisión:** Vitest 5.0.3 para unitarias e integración, con PGlite 0.6.x (PostgreSQL en memoria, mismas migraciones que producción); Playwright 1.64.1 para E2E en un solo dispositivo, Chromium de escritorio 1366 × 768; CI en GitHub Actions con PostgreSQL 17 de servicio. La herramienta de mutación se decide al cerrar VS-001; mientras tanto, el reviewer aplica la prueba del saboteador.
- **Razón:** pruebas sin internet ni Docker en Windows; el portátil es el dispositivo principal (D-006); Actions es gratis en repositorio público.
- **Alternativas descartadas:** base de Neon para pruebas; Docker; varios navegadores en las E2E.
- **Estado:** Vigente
- **Relacionada con:** D-006, D-008, D-009

### D-011 — 2026-12-06 — Estilos con CSS propio
- **Decisión:** un solo archivo `web/public/styles.css` con los tokens de `design-system.md` como variables CSS, compartido por la pantalla de React y las páginas que arma el servidor; se apaga la regla de ESLint `@next/next/no-css-tags` con su explicación.
- **Razón:** una sola fuente de tokens, sin pasos de compilación de CSS.
- **Alternativas descartadas:** Tailwind; CSS Modules (no sirve para las páginas HTML del servidor).
- **Estado:** Vigente
- **Relacionada con:** D-007, D-008

### D-012 — 2026-12-06 — Contratos del servidor
- **Decisión:** las respuestas del servidor llevan código HTTP y un código de error en inglés (`UNAUTHORIZED`, `VALIDATION_FAILED`, `INVALID_FORMAT`, `TOO_LONG`, `REQUIRED`, `DUPLICATE_LONG_URL`, `INVALID_BODY`, `INTERNAL_ERROR`); el texto en español vive solo en la pantalla (`web/src/ui/texts.ts`). La redirección es 307 con `Cache-Control: no-store` (C-018). Al crear un enlace, `updatedAt` = `createdAt` (mismo instante). Detalle en el plan de VS-001 §5.4.
- **Razón:** cumple `engineering-proyecto.md` (código exacto en el servidor) y deja los textos en un solo archivo; 307 + `no-store` evita que la redirección se guarde.
- **Alternativas descartadas:** mensajes en español desde el servidor; 302 sin cabecera de caché; `updatedAt` vacío al crear.
- **Estado:** Vigente
- **Relacionada con:** C-010, C-018, F-001, F-002

### D-013 — 2026-12-06 — Página de inicio y protección de Vercel
- **Decisión:** la página de inicio (`/`) muestra solo la cabecera "ShortApp" (pestaña `ShortApp`), revisada por el designer en la revisión visual. La protección de Vercel (Deployment Protection) se desactiva en las previsualizaciones.
- **Razón:** que `/` lleve al panel mostraría la ventana de clave a cualquiera; con la protección activa, el celular no abre la previsualización y el panel pediría dos ingresos. El panel ya tiene su clave y la redirección es pública (C-012).
- **Alternativas descartadas:** `/` → `/admin`; mantener la protección con el secreto de bypass para las E2E.
- **Estado:** Vigente
- **Relacionada con:** D-003, D-005, C-012

### D-014 — 2026-12-06 — Página de avance en GitHub Pages
- **Decisión:** `_project/status.html` se publica en GitHub Pages (`https://jdrodriguez1000.github.io/SHORTAPP/`) con un workflow propio (`.github/workflows/status-page.yml`) que sube solo ese archivo cuando cambia en `main`. La app sigue en Vercel.
- **Razón:** gratis por ser repositorio público, separada del producto y se actualiza con el push del cierre.
- **Alternativas descartadas:** `/status.html` dentro de la app; proyecto de Vercel aparte.
- **Estado:** Vigente
- **Relacionada con:** D-001, C-013

### D-015 — 2026-12-06 — El coder no instala dependencias nuevas
- **Decisión:** la guarda del coder permite `npm ci` pero no `npm install`; toda dependencia nueva se aprueba como decisión y la instala el Manager, con auditoría antes y después.
- **Razón:** agregar dependencias es riesgo Alto (`risk-levels.md`); así ninguna entra sin aprobación.
- **Alternativas descartadas:** permitir `npm install` al coder (propuesta del planner).
- **Estado:** Vigente
- **Relacionada con:** D-008, plan de VS-001 §2.6

### D-016 — 2026-12-07 — Node.js 24 y sus tipos
- **Decisión:** el proyecto usa los tipos `@types/node@^24` (instalado 24.19.4) en `web/`, alineados con Node.js 24 (LTS), que es el del portátil (24.19.0). En P-1 se fija `engines` en `web/package.json` y se elige Node 24 en Vercel. De paso, en `create-next-app` se respondió **No** a la pregunta nueva de "agent feedback" (no enviar nada fuera del proyecto).
- **Razón:** `vitest@5.0.3` exige `@types/node` `^22.0.0 || >=24.0.0` y la plantilla de Next.js 16.4.5 trae `^20`; npm se negó a instalar (ERESOLVE). Los tipos deben describir el Node que corre de verdad.
- **Alternativas descartadas:** forzar con `--force` o `--legacy-peer-deps` (esconde el conflicto); `@types/node@^22` (describe una versión más vieja que la del portátil).
- **Estado:** Vigente
- **Relacionada con:** D-008, D-010, D-015, plan de VS-001 §2.1 (runtime de Node.js)

### D-017 — 2026-12-07 — typecheck genera antes los tipos de rutas
- **Decisión:** el script `typecheck` de `web/package.json` es `next typegen && tsc --noEmit` (plan de VS-001 §5.6 actualizado).
- **Razón:** en una copia limpia (la CI de GitHub) `LayoutProps` no existe y `tsc` falla (corrida 47825308326); Next 16 genera esos tipos solo con `dev`, `build` o `typegen` (documentación de Next 16).
- **Alternativas descartadas:** un paso `npx next typegen` solo en `ci.yml` (seguiría fallando en una carpeta nueva en local).
- **Estado:** Vigente
- **Relacionada con:** D-010, L-010, plan de VS-001 §3 P-2

### D-018 — 2026-12-07 — web/AGENTS.md en git
- **Decisión:** el archivo `web/AGENTS.md` que crea `next dev` se guarda en git (commit `60342c8` de la rama de VS-001).
- **Razón:** `next dev` lo vuelve a crear si se borra; guardarlo deja la carpeta limpia, y su aviso (leer la guía de Next 16 en `node_modules`) sirve al coder.
- **Alternativas descartadas:** ignorarlo en `.gitignore`.
- **Estado:** Vigente
- **Relacionada con:** L-005, L-012

### D-019 — 2026-12-07 — Capturas de revisión visual desde la app compilada y en los anchos mínimos de cada tramo
- **Decisión:** el archivo de capturas de cada lote cubre 1366, 1024, 640 y 320 px, en claro y oscuro, y se corre contra la app compilada: `npm run build` y luego `CI=true CAPTURES=1 npx playwright test <archivo>.captures.spec.ts` (la configuración usa `npm run start` con `CI`). El archivo comprueba que no exista `<nextjs-portal>`. Las corre el **Manager**, porque la guarda del coder no permite variables de entorno en el comando.
- **Razón:** en el lote 1 las capturas salieron de `next dev` (botón "N" de Next.js) y sin 1024 ni 640, que el sistema de diseño exige (designer, trabajo C del lote 1). Con el cambio, la revisión del lote 2 quedó completa sin pedir capturas de nuevo.
- **Alternativas descartadas:** capturar contra la previsualización de Vercel (depende del despliegue y de la red); desactivar el indicador en `next.config.ts` (archivo de riesgo Alto, sin necesidad).
- **Estado:** Vigente
- **Relacionada con:** D-006, D-010, L-018, `admin-access.captures.spec.ts` → VEGU

### D-020 — 2026-12-07 — Base de datos creada desde Vercel con una rama por previsualización
- **Decisión:** PostgreSQL en Neon plan Free, base `shortapp` (región iad1, Washington), creada desde la pestaña Storage del proyecto `shortapp` de Vercel (integración Neon administrada por Vercel; sin Managed Better Auth ni Realtime). Conectada a Production (rama `main`) y Preview con "Create database branch for deployment → Preview": cada previsualización recibe su propia rama `preview/<rama de git>`, que la integración borra con su despliegue. Prefijo de variables `DATABASE` → `DATABASE_URL` (marcada sensible). Rama `dev` creada a mano desde `main`, sin borrado automático, para el portátil (`web/.env.local`, cadena con pool). Se mantiene el resto de D-009: Drizzle ORM 0.45.x + drizzle-kit 0.31.x con `pg` y `attachDatabasePool`; migraciones con etiqueta, versionadas en `web/drizzle/`, nunca editadas tras aplicarse y aplicadas en cada despliegue (`vercel-build`).
- **Razón:** la cuenta de Neon del usuario es de tipo "Neon × Vercel" y no permite crear proyectos desde Neon; así la base queda en esa misma cuenta (como `bankapp`), sin copiar claves a mano, y cada slice prueba en una base aislada.
- **Alternativas descartadas:** integración Neon administrada por Neon (requiere una organización propia de Neon, que el usuario no tiene); rama fija `preview` copiada a mano (más pasos y claves manejadas a mano).
- **Estado:** Vigente
- **Relacionada con:** D-009, D-008, C-013, plan de VS-001 P-5, evidencia `evidence/lote-4/`

### D-021 — 2026-12-07 — Dependencias de P-5
- **Decisión:** en `web/`: `drizzle-orm@0.45.4`, `pg@8.23.1`, `@vercel/functions@3.12.2`; de desarrollo: `drizzle-kit@0.31.11`, `@electric-sql/pglite@0.6.2`, `@types/pg@8.23.1` (versiones vigentes en npm el 2026-12-07). Auditoría: antes 0, después 4 moderadas (esbuild <=0.24.2 vía `drizzle-kit`), aceptadas como DT-002.
- **Razón:** las pide el plan aprobado de VS-001 (§3 P-5, D-009); D-015 exige que el usuario apruebe cada dependencia nueva y que la instale el Manager.
- **Alternativas descartadas:** `drizzle-kit` 1.0 (todavía preliminar, con cambios que rompen compatibilidad).
- **Estado:** Vigente
- **Relacionada con:** D-015, D-020, DT-002, commit `8c06d94`

### D-022 — 2026-12-08 — Walking skeleton mínima, sin funcionalidad del dominio
- **Decisión:** en los próximos proyectos (y fases), la walking skeleton es un recorrido trivial que atraviesa todas las capas y termina **en producción**: una página publicada con un botón → una ruta del servidor que escribe y lee una fila de una tabla de prueba → migración, CI, previsualización con su base, variables de entorno y una E2E de punta a punta → fusión a `main`. Sin reglas del negocio; 3 a 4 pasos en 1 a 2 lotes. Es la única excepción a la regla 2 del roadmap ("valor el mismo día"): su valor es demostrar que las piezas se conectan. Cada pieza de infraestructura del dominio (acceso, etc.) entra justo a tiempo en la slice que la necesita. **VS-001 no se recorta** (va en el lote 6 de 8). Al cerrar VS-001 se mide instalación frente a funcionalidad por lote y se redacta la propuesta para VEGU (PI-4 de `engineering.md`, regla 2 del molde de `roadmap.md` y definición del architect).
- **Razón:** VS-001 se volvió una slice funcional completa (10 pasos, 8 lotes, varias sesiones desde el plan del 2026-12-06) y a 2026-12-08 aún no llega a producción (L-017); la regla "la walking skeleton ya deja algo usable" la empujó a crecer. Idea del usuario.
- **Alternativas descartadas:** recortar VS-001 ahora (cuesta más de lo que ahorra a esta altura); mantener la walking skeleton con funcionalidad.
- **Estado:** Vigente
- **Relacionada con:** PI-4, `_project/roadmap.md` regla 2, L-017, L-030, T-004 → VEGU

### D-023 — 2026-12-08 — Base de pruebas propia de cada breaker
- **Decisión:** cada breaker trabaja con una rama de Neon copiada de `dev` (`break-uso` para el breaker-user, `break-codigo` para el breaker-code), en su propia carpeta (`git worktree add --detach`). El Manager las crea y las borra con `npx -y neonctl@9.15.3` (organización Vercel `org-green-sun-30899257`, proyecto `green-queen-26688697`), escribe la conexión directo en `web/.env.local` de la carpeta sin mostrarla, y en esa carpeta (nunca en la rama) agrega `tests/breakers` a la configuración de Vitest y Playwright. Las reproducciones viven solo ahí; su código se copia en el reporte.
- **Razón:** el manual dejaba el punto en blanco; el usuario pidió dos ramas de Neon y que el Manager hiciera todo. Las ramas no tocan producción, la previsualización ni `dev`.
- **Alternativas descartadas:** PGlite para el breaker-code y una sola rama (mixta); crear las ramas a mano en la consola.
- **Estado:** Vigente
- **Relacionada con:** D-020, manual del Manager §8, commit `4e6ca12`

### D-024 — 2026-12-08 — Herramientas del reviewer y del security, con mutación
- **Decisión:** reviewer: `npx -y jscpd@5.4.3 src --min-lines 10`, `npx -y knip@6.53.0` (y `--production`), `npx eslint src --rule "complexity: [error, 10]"`, `npx tsc --noEmit`, `npx vitest run` y Stryker 10.1.1 con el runner de Vitest (`node C:/Users/USUARIO/herramientas/stryker/node_modules/@stryker-mutator/core/bin/stryker.js run --testRunner vitest --reporters clear-text,progress --concurrency 2 --mutate <archivos>`), solo informe. Security: `gitleaks git --redact --no-banner .`, `gitleaks dir --redact --no-banner .`, `npm audit` (y `--omit=dev`) y `npm ls`. Guardas y listas (`review-checklist`, `security-checklist`) llenadas en la rama de VS-001.
- **Razón:** D-010 dejó la mutación para el cierre de VS-001 y el usuario pidió mutación. Con `npx`, Stryker no encuentra `typescript`: se instaló con TypeScript 5.9.3 y Vitest 5.0.3 en una carpeta de herramientas, sin tocar `package.json` (D-015). Todas se probaron antes de dárselas a los agentes.
- **Alternativas descartadas:** Stryker en `package.json` (dependencia nueva del proyecto); sin mutación; solo la búsqueda manual de secretos.
- **Estado:** Vigente
- **Relacionada con:** D-010, D-015, L-046, commit `4e6ca12`

### D-025 — 2026-12-08 — Correcciones de la ronda 1 de VS-001 (breakers)
- **Decisión:** (1) `POST /api/links` rechaza todo cuerpo que no sea `Content-Type: application/json` con 400 `INVALID_BODY` (contrato §5.4 vigente), para que una página ajena no pueda crear enlaces con la clave que recuerda el navegador (BRK-U-2). (2) La normalización de la dirección larga lee la dirección como el navegador (`new URL`): `https:///ejemplo.com/a`, `https://ejemplo.com\a` y `https://ejemplo%2Ecom/a` cuentan como `https://ejemplo.com/a` → 409 `DUPLICATE_LONG_URL` (BRK-C-2, C-002/C-015). (3) Una palabra larga en la descripción o la dirección corta se parte dentro de su tarjeta (BRK-U-1). El resto de hallazgos: bordes que esperan (VS-003, VS-005) y DT-005.
- **Razón:** clasificación 9c con ficha de evaluación (`reports/clasificacion-9c.md`); el usuario aprobó las recomendaciones el 2026-12-08.
- **Alternativas descartadas:** rechazar las formas raras como inválidas (400); dejar BRK-U-1 como deuda.
- **Estado:** Vigente
- **Relacionada con:** C-002, C-012, C-015, D-012, DT-005

### D-026 — 2026-12-09 — Correcciones de la ronda 2 de VS-001 (reviewer y security)
- **Decisión:** (1) `normalizeLongUrl` aplica `decodeURI` (con `try/catch`) a lo que va después del dominio, para que una `ñ` no ocupe 6 caracteres y una dirección válida no pase de 2048 en su forma normalizada (REV-1, regresión de D-025). (2) Toda respuesta lleva `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` y `Referrer-Policy: strict-origin-when-cross-origin`, declarados en `web/next.config.ts` (SEC-1, clickjacking). (3) Pruebas nuevas para "sin Content-Type", credenciales en la dirección y clave sin `:` (REV-2, mutantes "Sería bloqueante"). (4) La marca y el título salen de `texts.brand` (REV-3). (5) Deuda aprobada: DT-006 a DT-015 (límite de intentos, guardas de los agentes, `--no-index`, complejidad en la CI, refactors).
- **Razón:** fichas de evaluación en `reports/clasificacion-9c.md`; el usuario aprobó el 2026-12-09.
- **Alternativas descartadas:** para REV-1, ampliar la columna con índice por resumen (cambio de esquema) o rechazar como `TOO_LONG` (rompe A-009).
- **Estado:** Vigente
- **Relacionada con:** D-025, A-009, A-010, C-002, C-015, DT-006 a DT-015

### D-027 — 2026-12-09 — Debugger después de VS-001
- **Decisión:** el fallo repetido de `npm test` en el portátil (tiempos agotados al crear PGlite con varios archivos a la vez; la CI siempre en verde) se investiga con el debugger después de cerrar VS-001, con DT-012 como pista. Hasta entonces, el cierre local de lote usa `npx vitest run --maxWorkers=2`.
- **Razón:** decisión del usuario el 2026-12-09; el manual exige proponer el debugger al repetirse un fallo, y el usuario eligió el momento.
- **Alternativas descartadas:** lanzarlo en paralelo con la revisión de cierre.
- **Estado:** Reemplazada por D-032 (2026-12-10)
- **Relacionada con:** D-010, DT-012, T-007

### D-028 — 2026-12-09 — REV-11 y REV-12 a VS-005, sin ronda 3
- **Decisión:** los hallazgos REV-11 y REV-12 del reviewer (ronda 2 de la revisión de cierre de VS-001) quedan como bordes que esperan en VS-005, junto con BRK-C-1 y BRK-C-4; VS-001 cierra sin ronda 3. Se corrige el ejemplo falso del plan §5.1.2.
- **Razón:** casos casi imposibles en el uso real (impacto alto o medio, probabilidad baja, sin urgencia); la ronda 3 era la última permitida y costaba una sesión más.
- **Alternativas descartadas:** ronda 3 con el arreglo del reviewer (decodificar solo las secuencias no ASCII, también en el usuario).
- **Estado:** Vigente
- **Relacionada con:** D-026, L-057, VS-005

### D-029 — 2026-12-09 — Retrospectiva de VS-001 en las definiciones de architect, designer y planner
- **Decisión:** se agregan tres frases genéricas: architect (punto Bordes y fila 9) revisa las formas equivalentes de escribir la misma entrada; designer (Estados y fila 2) incluye el estado "texto del usuario largo sin espacios"; planner (punto 5) fija por cada ruta del servidor el tipo de contenido aceptado y los encabezados de seguridad. La entrega se hizo con nivel de riesgo **Bajo** (documentos), bajado desde Alto con aprobación del usuario. Fusionado en el PR #2 (`8a2269d`). Se comprueban en la retrospectiva de VS-002 y, con evidencia, se llevan a VEGU junto con T-004.
- **Razón:** BRK-C-2, BRK-U-1, BRK-U-2 y SEC-1 se escaparon hasta la revisión de cierre por falta de esos puntos; VS-002 (correo y rutas nuevas de servidor) los vuelve a necesitar. Ficha `change-triage` en `_project/slices/VS-001/reports/clasificacion-9c.md`: los tres "Ahora" por urgencia.
- **Alternativas descartadas:** llevarlos directo a VEGU (evidencia de una sola slice); dejarlos como deuda (se perdía la prueba en VS-002); revisión de nivel Alto para tres frases de texto.
- **Estado:** Vigente
- **Relacionada con:** T-008, T-004, D-025, D-026

### D-030 — 2026-12-09 — Servicio de correo: Resend
- **Decisión:** VS-002 envía el código de acceso con Resend, plan gratuito (100 correos al día con reinicio a medianoche UTC, 3.000 al mes; documentación vigente consultada el 2026-12-09), desde el remitente de prueba `onboarding@resend.dev`, sin dominio propio. Ese remitente solo entrega al correo de la cuenta de Resend, que el usuario crea con su Gmail autorizado. La clave del servicio va en variables de entorno (C-013); la librería y su versión las fija el planner y las instala el Manager (D-015).
- **Razón:** la credencial no da acceso al correo personal; integración simple; el remitente de prueba no puede enviar a nadie más, lo que refuerza C-011.
- **Alternativas descartadas:** SMTP de Gmail con contraseña de aplicación (guarda una credencial del correo personal y Google puede bloquear envíos automatizados).
- **Estado:** Vigente
- **Relacionada con:** C-011, C-013, C-020, A-013, D-015, VS-002

### D-031 — 2026-12-09 — Guardas del debugger para ShortApp
- **Decisión:** se llenan los `COMPLETAR AL DECIDIR` de `.claude/agents/debugger.md`: escribe solo en `web/tests/debug` (experimentos, solo en su carpeta, no se versionan) y `_project/debug`; comandos `npx vitest run`, `npx tsc --noEmit`, `node -v`, `cd web`, Context7, nslookup y git de solo lectura; prohibidas `-u`, `--update`, `--update-snapshots`, `-c`, `--config`, `-o`, `--outputFile`. Sin E2E hasta que un fallo lo pida. Nivel Alto (cadena de entrega), probado a mano; PR #3 (`c660c54`).
- **Razón:** con los marcadores, el debugger no podía escribir experimentos ni correr pruebas (DBG-001 se habría bloqueado al primer minuto). Mismo molde que el breaker-code.
- **Alternativas descartadas:** lanzar al debugger sin guardas llenas.
- **Estado:** Vigente
- **Relacionada con:** D-023, L-052, DBG-001

### D-032 — 2026-12-09 — `hookTimeout` de Vitest a 60 s
- **Decisión:** `hookTimeout: 60_000` en `web/vitest.config.mts` (PR #4). Al fusionarse, reemplaza a D-027: el cierre local de un lote vuelve a correr `npx vitest run` sin `--maxWorkers=2`. Los límites propios de las pruebas del tester (20 s) quedan como DT-016.
- **Razón:** DBG-001 confirmó la causa: el primer arranque de PGlite tarda 10–25 s con otra suite a la vez y el límite por defecto de los hooks es 10 s. Evidencia: sin el cambio, la prueba en rojo falla a los 18 s; con él pasa, y 6 de 6 suites en paralelo en verde (~31–35 s).
- **Alternativas descartadas:** seguir con `--maxWorkers=2` (duplica el tiempo y no lo garantiza); límite en cada prueba (se repite y se olvida); atender solo DT-012 (no quita el fallo).
- **Estado:** Vigente
- **Relacionada con:** D-027, DBG-001, L-059, DT-012, DT-016

### D-033 — 2026-12-09 — Reglas de acceso de VS-002
- **Decisión:** definición de VS-002 aprobada (F-003, F-004, esbozo de 10 pasos). Reglas: (1) la pantalla responde igual a cualquier correo de formato válido; solo el formato inválido da error; (2) el correo se compara sin espacios al inicio y al final y sin distinguir mayúsculas; variantes de Gmail (`+algo`, puntos, `googlemail`) son otro correo; tildes, `ñ`, comillas y `<` `>` son formato inválido; (3) un solo conteo global para el límite de envíos (A-012, A-013; día desde 00:00 UTC) y para los 5 intentos (A-008), que vuelven a 0 al entrar o al terminar el bloqueo; lo que no sean 6 dígitos no cuenta; (4) un envío que falla muestra el error general, no cuenta para los límites y no deja código; (5) límites exactos ya cuentan como vencidos; sesión de 7 días fijos, varias a la vez; (6) la redirección responde igual con y sin sesión; (7) cerrar sesión pasa a VS-003; (8) T-005: las previsualizaciones siguen copiando producción (D-020) con C-019.
- **Razón:** no revelar cuál es el correo autorizado, proteger el cupo de Resend y mantener la slice en 10 pasos.
- **Alternativas descartadas:** mensaje distinto para el correo no autorizado (permite enumerar); límites por correo (revelan el autorizado); cerrar sesión en VS-002 (paso 11); previsualizaciones desde `dev` (más configuración).
- **Estado:** Vigente
- **Relacionada con:** C-011, C-012, C-016, C-019, C-020, A-005 a A-008, A-011 a A-013, D-020, D-030, VS-002

### D-034 — 2026-12-10 — Diseño de VS-002 aprobado
- **Decisión:** se aprueban F-003 y F-004 §5 y las maquetas (`_project/design/F-003`, `F-004`) con las propuestas del designer: (1) el campo del correo usa `type="text"` con `inputmode="email"` y sin `maxlength` (Chrome convierte dominios con tilde y dejaría pasar `dueno@gmáil.com`, contra CA-22); (2) el mensaje neutro es un `Alert` `info` sin color de estado y dice "Si no lo ve en la bandeja de entrada, revise Spam y Promociones."; (3) el aviso del máximo diario dice "Podrá pedir otro desde las 19:00, hora de Colombia."; (4) el código no va en el asunto del correo; (5) la cabecera de la entrada muestra solo "ShortApp". Componentes nuevos en `design-system.md`: `Alert` `info`, `Button` `link`, `SentToEmail`, icono de sobre; verbos Enviar, Entrar y Cambiar.
- **Razón:** no afirmar un envío que la app no puede confirmar (D-033), que el correo de prueba de Resend puede caer en Spam y que el día del límite cambia a las 19:00 de Colombia. Fichas en `_project/slices/VS-002/reports/fichas-diseno.md`.
- **Alternativas descartadas:** `type="email"`; mensaje neutro en verde; "por hoy"; código en el asunto (queda a la vista en notificaciones); enlace "Ya tengo un código" en VS-002 (→ DT-017, VS-003).
- **Estado:** Vigente
- **Relacionada con:** D-007, D-029, D-033, F-003, F-004, DT-017

### D-035 — 2026-12-10 — Plan de VS-002 aprobado
- **Decisión:** se aprueba `_project/slices/VS-002/plan.md` (10 pasos en 9 lotes) con las recomendaciones del Manager a las 10 preguntas del planner: (1) `RESEND_READ_API_KEY` de permiso total solo en `web/.env.local` del portátil, para que la prueba publicada (P-10) lea el código; la clave de la app es de solo envío; (2) `AUTH_HASH_SECRET` distinto en portátil, Preview y Production; (3) DT-005 y DT-015 se atienden en P-8; (4) el Manager agrega la regla de complejidad (DT-009) en un commit aparte antes del lote 1; (5) `ADMIN_USER` y `ADMIN_KEY` salen de Vercel Preview en P-8 y de Production justo después de fusionar; (6) `/admin` falla cerrado si la base falla; (7) cookie `shortapp_session` `HttpOnly`, `SameSite=Lax`, `Path=/`, 7 días, `Secure` en https; (8) con varios límites manda el más largo (día → hora → minuto); (9) `dueno@gmail.`, `dueno@.com` y la forma inválida durante el bloqueo quedan como bordes que esperan; (10) dependencia **`resend` 6.43.1** (npm, 2026-12-10), que instala el Manager antes del lote 4 con `npm audit` antes y después (D-015). Huella = HMAC-SHA256 en hexadecimal; las pruebas nunca envían correos reales salvo la corrida publicada (`EMAIL_OUTBOX_DIR`).
- **Razón:** C-019 (huella con secreto fuera de la base, que una previsualización copiada no pueda usar), mínimo permiso para la clave de la app y no dejar el panel de producción sin acceso antes de fusionar. Fichas en `_project/slices/VS-002/reports/fichas-plan.md`.
- **Alternativas descartadas:** SHA-256 sin secreto (un código de 6 dígitos se adivina en segundos); un solo secreto para todos los entornos; `SameSite=Strict` (pediría entrar de nuevo desde un enlace de Gmail); escribir el código a mano en la prueba publicada; quitar `ADMIN_*` de Production antes de fusionar.
- **Estado:** Vigente
- **Relacionada con:** C-011, C-013, C-019, C-020, D-003, D-015, D-020, D-030, D-033, DT-005, DT-009, DT-015, VS-002

### D-036 — 2026-12-10 — DT-016 adelantada: bases de prueba en beforeAll, sin límite propio por caso
- **Decisión:** en el lote 1 de VS-002 (y no en P-8, como decía el plan), el tester movió el arranque de las bases de PGlite de sus 5 archivos de integración (`create-link`, `duplicates`, `open-link`, `short-code`, `review-round-2`) a un `beforeAll` y quitó el límite propio de cada caso (`20_000` / `30_000`). Regla para toda prueba nueva: la base se crea en un hook, nunca dentro del caso. Nota en `plan.md` §3 de VS-002.
- **Razón:** el cierre local del lote 1 falló 7 de 7 veces: el primer caso de cada archivo tardaba 24–25 s (arranque en frío de PGlite con los archivos en paralelo) contra un límite de 20 s; con el código de `main` fallaba igual y la CI estaba en verde. Quitar solo el límite dejaba el de Vitest por defecto (5 s). Ficha: impacto Alto (cierre de cada lote roto), probabilidad Alta, costo Bajo (solo pruebas), urgencia sí → Ahora.
- **Alternativas descartadas:** aceptar el verde "de a un archivo" más la CI hasta P-8 (el mismo bloqueo en cada lote); `testTimeout` global en la configuración (el límite propio de cada caso lo anula y esconde pruebas lentas); el debugger (la causa ya estaba medida, DBG-001).
- **Estado:** Vigente
- **Relacionada con:** D-032, DT-016, DBG-001, L-059, L-064 → VEGU

### D-037 — 2026-12-10 — Una base de PGlite por beforeAll; arreglo directo en lugar del debugger
- **Decisión:** toda prueba que necesita varias bases de PGlite crea **una por `beforeAll`**, cada una con el `hookTimeout` de 60 s de la configuración, sin límites propios ni cambios en `vitest.config.mts`. En el lote 3 de VS-002 se aplicó a `request-code.test.ts` (tester, `d4ea81a`: 3 bases → 3 hooks) y a `request-access-code-handler.test.ts` (coder, `2c47a32`: 2 → 2). El debugger, de propuesta obligatoria por ser el 2.º fallo del tipo DBG-001, **no se lanzó** por decisión del usuario.
- **Razón:** con `npm test` completo, el `beforeAll` con 3 bases pasó de 60 s en 2 de 3 corridas (bajo carga cada base tarda 18–25 s, DBG-001: 3 × 18–25 = 54–75 s). Con una base por hook: 3 de 3 corridas seguidas en verde (416/416, 113–119 s, 0 cortes). Arreglo barato (solo pruebas) y con salida clara: si volvía a fallar, entraba el debugger. La causa queda como **muy probable**, no probada.
- **Alternativas descartadas:** debugger DBG-002 (una sesión más para una causa ya medida en DBG-001); limitar los procesos en paralelo en `vitest.config.mts` (toca la cadena de entrega, probado 1 vez); subir el `hookTimeout` (esconde cuelgues de verdad); aceptar el verde solo en la CI (el portátil seguiría fallando a ratos).
- **Estado:** Vigente
- **Relacionada con:** D-032, D-036, DBG-001, L-059, L-064, L-069 → VEGU

### D-038 — 2026-12-10 — Tres reglas más de "pedir un código" (plan VS-002 §5.4)
- **Decisión:** en `POST /api/login/code`: (1) `AUTHORIZED_EMAIL` vacía o con solo espacios o tabuladores cuenta como que falta → 500 `INTERNAL_ERROR`, nada guardado ni enviado; (2) un cuerpo JSON que no es objeto (`null`, `[]`, `5`, `"texto"`) se lee con `email = ""` → 400 `INVALID_EMAIL`; (3) pedir con otro correo de formato válido **no** anula el código pendiente del autorizado. Plan §5.4 en `d749641`; 5 casos nuevos y 4 más estrictos en `request-code-cases.ts`.
- **Razón:** preguntas 1 a 3 del tester del lote 3, con ficha de evaluación. (3) y (1): impacto Alto (un extraño anularía el código del dueño sin conocer su correo; con la variable vacía la app diría "revise su correo" y nunca llegaría nada, sin aviso), probabilidad Baja, costo Bajo → Ahora. (2): impacto Bajo, sale gratis con las otras dos y deja el contrato sin ambigüedad.
- **Alternativas descartadas:** dejar las tres sin definir (la prueba aceptaba dos respuestas y no cubría la anulación ni la variable vacía); `INVALID_BODY` para el JSON sin objeto (el plan §5.2, punto 1, ya trata un valor que no es texto como `""`).
- **Estado:** Vigente
- **Relacionada con:** C-011, C-016, D-033, D-035, VS-002

### D-039 — 2026-12-10 — Prueba de humo H-1: (a) hecha, (b) antes del lote 9
- **Decisión:** la parte (a) de H-1 (plan VS-002 §9, R-3) se hizo antes del lote 4: 1 correo con `from = "ShortApp <onboarding@resend.dev>"` llegó a la bandeja principal del Gmail autorizado, con remitente visible "ShortApp" y el código en su propia línea; el control a otra dirección fue rechazado con `validation_error` (403). La parte (b) (leer el `text` con `GET /emails/{id}` y la clave de permiso total; control con la de solo envío) se hace **antes del lote 9**, cuando el usuario cree `RESEND_READ_API_KEY` (plan §2.5, P-10). El script de H-1 lo escribió el Manager y lo corrió el usuario con `!`, porque el sistema de permisos no deja al Manager correr programas que lean `web/.env.local`; el script no imprime claves ni direcciones. Evidencia: `evidence/lote-4/h1.md` (`d47a2f5`).
- **Razón:** (b) solo la necesita P-10, y crear ahora la clave de permiso total dejaría antes de tiempo una clave más poderosa en el portátil. Si (b) falla, el plan ya tiene la alternativa: en la corrida publicada el código se escribe a mano.
- **Alternativas descartadas:** crear ya la clave de permiso total para hacer (b) (más riesgo sin necesidad); que el Manager lea `.env.local` (lo bloquea la regla de permisos y no debe saltarse).
- **Estado:** Vigente
- **Relacionada con:** D-030, D-035, C-013, L-062, L-072, VS-002 R-3

### D-040 — 2026-12-10 — DBG-002: página de avance en dos jobs y revisión reducida
- **Decisión:** `.github/workflows/status-page.yml` pasa de un job a dos: `subir` (checkout disperso de `status.html`, `configure-pages`, `upload-pages-artifact`) y `publicar` (`needs: subir`, entorno `github-pages`, `deploy-pages`). Rama `chore/DBG-002-pages-dos-jobs`, PR #5, aceptación del usuario del commit `69eb545`, fusión `17fc9ad`. Para este arreglo (riesgo Alto, cadena de entrega) el usuario aprobó **bajar la revisión** a security + verificación del Manager (sin breakers ni reviewer: no hay comportamiento de la app). Primera publicación tras la fusión: 48590021182, los dos jobs en verde.
- **Razón:** DBG-002 (`_project/debug/DBG-002/report.md`), causa **probable**: `deploy-pages` consulta una sola vez la lista de artefactos 0,3–0,5 s después de subirlo y GitHub a veces aún no la actualizó ("Found 0 artifact(s)"). El Manager comprobó con `gh api …/artifacts` que el artefacto sí existía, y un relanzamiento manual (48587390442) volvió a fallar: 6 de 19, 4 seguidas. Ficha: impacto Medio, probabilidad Alta, costo Medio, urgencia Sí → Ahora.
- **Alternativas descartadas:** relanzar a mano cuando falle (ya no era fiable); reintento acotado del despliegue dentro del mismo job (más líneas, misma idea); meter SEC-1 (permisos por job) en el mismo arreglo (permiso `pages: read` sin verificar: si fallaba no se sabría la causa; queda DT-018).
- **Estado:** Vigente. Un solo éxito no lo confirma: se lleva la cuenta en los próximos cierres; si vuelve a fallar, el veredicto "probable" cae.
- **Relacionada con:** D-014, DBG-002, DT-018, DT-019, L-073

### D-041 — 2026-12-10 — Lote 4 de VS-002: carpeta de correos de prueba, foco con Enter y llamada a `getEmailSender`
- **Decisión:** (1) P1 del tester: en `web/playwright.config.ts`, `process.env.EMAIL_OUTBOX_DIR ||= "test-results/outbox"` en lugar de `??=` (commit `515a861`, Manager). (2) P2 del tester: el foco "se queda en el botón" mientras envía (F-003 §5.2, estado 2) solo se exige cuando se envía con clic; con Enter puede quedar en "Correo". (3) Desviación del coder aceptada por el Manager: `route.ts` llama `getEmailSender({ EMAIL_OUTBOX_DIR, RESEND_API_KEY })` con las dos variables por nombre, porque `tsc` rechaza `process.env` contra la firma de §5.1 (TS2559); anotada en el plan (`9a4eca7`).
- **Razón:** (1) ficha: impacto Alto (las E2E mandarían correos reales y gastarían el cupo de 100/día si `.env.local` llevara `EMAIL_OUTBOX_DIR=` vacío, como en `.env.example`), probabilidad Baja, costo Bajo → Ahora. (2) ficha: impacto Bajo (dura menos de 1 s), probabilidad Media, regla 5 → no exigirlo. (3) mismo comportamiento, la firma pública no cambia.
- **Alternativas descartadas:** (1) dejar `??=` y confiar en no copiar la línea; (2) mover el foco al botón también con Enter (cambio de diseño sin beneficio visible).
- **Estado:** Vigente
- **Relacionada con:** D-030, D-035, VS-002 plan §5.1 y §5.8, L-074

### D-042 — 2026-12-10 — Pilotos de velocidad (2x → 5x) pedidos desde VEGU, con 5 ajustes
- **Decisión:** se adopta el plan de pilotos que la sesión de VEGU propuso en `temp/changes.md` (archivo local del usuario, fuera de git), con 5 ajustes del Manager aprobados por el usuario: (1) PV-P1B fusiona trayendo `main` a la rama con un **merge**, no con rebase (D-001/engineering-proyecto: commit de fusión, aceptación ligada al hash, sin `push --force`); (2) PV-P1A pone al tester del lote N+1 en **su propio worktree** para no dejar en rojo la suite del coder del lote N; (3) el piloto del modo auto y de las reglas `deny` se gestiona **en VEGU**, no aquí (decisión del usuario); (4) se crea `_project/para-vegu.md`; (5) los pilotos de riesgo bajo entran por una rama corta `chore/PV-pilotos` con PR **antes del lote 5 de VS-002**. Cada ajuste lleva la marca `PV-XX` (decisión, comentario `<!-- PILOTO PV-XX (D-XXX) -->` en el archivo y `[PV-XX]` en el commit). Medida de partida en `_project/metrics-velocidad.md`. PV-P3, PV-P4, PV-P5 y PV-P8 no se prueban todavía.
- **Razón:** una mejora no entra al molde de VEGU sin evidencia de un proyecto real; el análisis del 2026-12-10 mostró que el freno es el costo fijo por lote y el trabajo en fila (~60 % de los commits son memoria y documentos).
- **Alternativas descartadas:** aplicar `changes.md` sin ajustes (rebase y tester en la misma carpeta rompen reglas vigentes); esperar al final de VS-002 (el lote 5 no mediría nada).
- **Estado:** Vigente
- **Relacionada con:** D-043, D-044, D-045, D-046, T-004

### D-043 — 2026-12-10 — Piloto PV-P2 — checkpoint corto entre lotes
- **Decisión:** entre lotes de una misma sesión solo se reescribe `progress.md` (dónde quedamos, siguiente paso y lista **"Por registrar"**) y se hace commit y push (`docs: [PV-P2] checkpoint — …`). El cierre completo (8 pasos de `AGENTS.md` §4) se hace al terminar la sesión o la slice y vacía la lista. Desde el 2026-12-10. Medida de partida: 7 cierres completos el 2026-12-10 (ver `metrics-velocidad.md`).
- **Razón:** el cierre completo se corría como si fuera un checkpoint (6–7 por día).
- **Alternativas descartadas:** quitar el commit entre lotes (se perdería el punto de retorno).
- **Estado:** Vigente (piloto; se mide hasta el cierre de VS-002)
- **Relacionada con:** D-042

### D-044 — 2026-12-10 — Piloto PV-P6 — infraestructura congelada durante la slice
- **Decisión:** durante una slice, CI, guardas, hooks y definiciones de agentes solo se tocan si **bloquean** (veredicto de la ficha `change-triage`); lo demás va a `tech-debt.md` con la marca `PV-P6` y se atiende en un `MANT-XXX` entre slices. Regla en el playbook §2. Este mismo PR es la excepción de arranque de los pilotos.
- **Razón:** DBG-001, DBG-002 y T-008 se llevaron ~1 día dentro de las slices.
- **Alternativas descartadas:** prohibir todo cambio de infraestructura durante la slice (un bloqueo real tiene que poder arreglarse).
- **Estado:** Vigente (piloto)
- **Relacionada con:** D-042

### D-045 — 2026-12-10 — Piloto PV-P7 — tutor por hitos
- **Decisión:** el usuario eligió el nivel **por hitos**: el Manager explica a fondo solo lo nuevo; el usuario aprueba definición, diseño, plan, nivel de riesgo de cada entrega y aceptación; los lotes avanzan sin esperar su revisión, con un informe al terminar cada uno. Las decisiones de alcance, diseño o técnica (PI-1) y las pruebas en el dispositivo del usuario se siguen consultando en el momento. `AGENTS.md` §1.
- **Razón:** el modo tutor completo es el mayor costo deliberado por lote.
- **Alternativas descartadas:** completo (como antes); ejecutor (el usuario quiere seguir entendiendo lo nuevo).
- **Estado:** Vigente (piloto; se mide también si el usuario siente que dejó de entender algo)
- **Relacionada con:** D-042

### D-046 — 2026-12-10 — Piloto PV-CAP — cumplir la regla de capturas por hash
- **Decisión:** la regla del playbook §2 ("Revisión visual por lote") no cambia: desde el lote 5 de VS-002 se cumple tal cual. El designer (trabajo C) se lanza solo si el lote cambia pantallas y recibe solo las capturas que cambiaron frente al lote anterior (`md5sum`); su paquete dice cuántas recibe y cuántas se omitieron.
- **Razón:** en el lote 4 de VS-002 se tomaron 41 capturas y en VS-001 hubo lotes con 80 y 104; no quedó registrado cuántas recibió el designer.
- **Alternativas descartadas:** cambiar la regla (no hace falta: basta cumplirla).
- **Estado:** Vigente (piloto)
- **Relacionada con:** D-019, D-042

### D-047 — 2026-12-10 — Varios lotes por sesión; cierre completo solo en ciertos momentos
- **Decisión:** se trabajan 2 o 3 lotes por sesión. Entre lotes, solo el checkpoint `[PV-P2]` (`progress.md` + fila de métricas, commit y push). El cierre completo se hace (1) cuando el usuario termina el día, (2) al terminar una slice y (3) cuando el Manager avisa que el contexto de la sesión pesa. Si el equipo se queda sin memoria con dos agentes, se baja a 1 o 2 lotes por sesión.
- **Razón:** el lote 5 de VS-002 tomó ~1 h 15 min y el checkpoint ya deja todo listo para seguir (comprobado el 2026-12-10: nada sin subir). Un cierre completo por lote gasta tiempo sin aportar; la meta de los pilotos es más lotes en verde por día.
- **Alternativas descartadas:** cerrar la sesión después de cada lote (forma anterior: más tiempo en cierres); no cerrar hasta el fin de la slice (la página de avance y `tasks.md` quedarían días atrás).
- **Estado:** Vigente
- **Relacionada con:** D-043 (PV-P2), D-045 (PV-P7) → VEGU

### D-048 — 2026-12-11 — Arreglos de DBG-003 y ajustes del lote 8 de VS-002
- **Decisión:** (1) DBG-003 ("no reproducido": arranque en frío de Neon descartado, ~0,7 s; sin límite de conexión en `withDb` y `getDb`, con prueba en rojo): `withDb` de las E2E lleva `connectionTimeoutMillis` de 10 s (hecho por el tester en `5ff0509`); el límite en `getDb` de la app queda como DT-020 y "calentar" el servidor antes de las E2E como DT-021. (2) Plan §5.4: `GET /admin` sin sesión responde 307 a `/login` como lo emite Next 16.4.5 desde `proxy.ts` (`Location` relativo, destino como cuerpo); `POST /api/links` con cookie cuando la base falla al buscar la sesión → 500 `{"error":"INTERNAL_ERROR"}`, `no-store`, 0 enlaces. (3) "Enviar código" y "Entrar" comparten un solo botón con rueda dentro de `LoginScreen`; unir también `ShortenForm` queda como DT-022 (PI-3).
- **Razón:** fichas `change-triage` aprobadas por el usuario: (1) A regla 5 + urgencia, B y C regla 5; (2) pregunta 1 no es defecto (regla 1), pregunta 2 regla 4 con costo bajo; (3) regla 5 + urgencia solo en código de la slice.
- **Alternativas descartadas:** dejar las pruebas sin límite (cortes mudos de 30 s); forzar en `proxy.ts` un `Location` absoluto (Next no lo permite); unir también `ShortenForm` (toca código de VS-001 que funciona).
- **Estado:** Vigente
- **Relacionada con:** DBG-003, DT-020, DT-021, DT-022, L-083, L-085, D-035

### D-049 — 2026-12-11 — Ronda 1 de cierre de VS-002: peticiones a la vez
- **Decisión:** (1) Los hallazgos A, B y C de los breakers (con ráfagas se saltaban el bloqueo A-008, el límite C-020 y "solo el último código" C-016) se corrigen ahora con P-11: `withAccessLock(db, fn)` abre una transacción, toma un solo `pg_advisory_xact_lock` con clave constante y corre `fn(tx)`; pedir (desde el límite hasta anotar, con el envío dentro) y comprobar (bloqueo, código y conteo) pasan por él; dentro, toda consulta por `tx`. (2) Vitest con dos proyectos: `unit` (PGlite, `npm test`) y `pg` (`src/**/*.pg.test.ts` y `tests/acceptance/concurrency/`, contra `DATABASE_URL`, `npm run test:pg`), con su paso en la CI tras `db:migrate`. (3) Enter antes de cargar el JavaScript → borde de VS-003 (con BRK-U-4); dos cookies → descartado; falla de la base entre pasos → DT-023. (4) Hallazgos del security (SEC-1, SEC-2) y del reviewer (7) → DT-024 a DT-032, por decisión del usuario; VS-002 cierra sin ronda 2.
- **Razón:** fichas `change-triage`: A, B y C rompen restricciones duras (regla 2); lo demás, regla 5. PGlite atiende en serie y no puede mostrar estos fallos.
- **Alternativas descartadas:** un candado por regla o por correo (el tester mostró que deja pasar el caso mixto); anotar antes de enviar y deshacer si falla (más código, mismo resultado); probar la concurrencia solo con PGlite.
- **Estado:** Vigente
- **Relacionada con:** L-091, L-092, R-9 del plan de VS-002, DT-023 a DT-032 → VEGU

### D-050 — 2026-12-11 — VS-002 en producción y retiro de la clave temporal
- **Decisión:** VS-002 se fusiona (PR #7, `21ccef5`) con la aceptación del usuario sobre `d1e19b6`; versión `0.006.000`. El panel de producción solo se abre con el código por correo; `ADMIN_USER` y `ADMIN_KEY` salen de Vercel (Preview y Production), de `web/.env.local` y del código. Production tiene `AUTHORIZED_EMAIL`, `RESEND_API_KEY` (también en Preview) y un `AUTH_HASH_SECRET` distinto del de Preview.
- **Razón:** cierra lo previsto en D-003 (la clave temporal vivía solo hasta VS-002) y en el plan §2.4.
- **Alternativas descartadas:** mantener la clave temporal como respaldo (rompe C-011).
- **Estado:** Vigente
- **Relacionada con:** D-003, D-005, D-035, C-011, TC-095

### D-051 — 2026-12-11 — Veredictos de los pilotos de velocidad al cerrar VS-002
- **Decisión:** adoptar PV-P2 (checkpoint corto entre lotes), PV-P6 (infraestructura congelada durante la slice) y PV-P7 (tutor por hitos, como opción que elige cada usuario); ajustar PV-CAP: las capturas se toman con las animaciones desactivadas (se aplica en T-018). Para el molde, PV-P2 se mide en minutos por cierre, no en proporción de commits.
- **Razón:** datos de `metrics-velocidad.md`: cierres completos 7 → 2 por día sin perder nada; 4 lotes por día con más trabajo cabiendo en el día; VS-002 en 3 días frente a 4 de VS-001; 0 defectos en la aceptación; la animación cambió el hash en 3 de 3 lotes. El usuario no dejó de entender nada con el modo por hitos.
- **Alternativas descartadas:** esperar más slices para decidir (VEGU pidió el veredicto al cerrar VS-002).
- **Estado:** Vigente
- **Relacionada con:** D-042 a D-047, `_project/para-vegu.md`, `_project/metrics-velocidad.md` §4 → VEGU

### D-052 — 2026-12-11 — Alcance, nivel y forma de construir T-018
- **Decisión:** con una ficha `change-triage` por punto, el usuario aprobó: G1-a (ESLint ignora `playwright-report/**` y `test-results/**`), G1-b (`animations: "disabled"` en las capturas), G1-c (`key-spacing` y `comma-spacing` de ESLint 9, sin dependencia); DT-025, DT-008, DT-007 (en `settings.json` se bloquean solo `.env.local`, `.env.production` y `.env.development`, no `.env.example`) y DT-024; G3-a a G3-e (planner con pruebas de concurrencia contra la base real; capturas por el Manager; espera que rechaza huecos `__X__`; `--body-file`; script `env-breakers.sh`). DT-018 y DT-019 siguen como deuda con disparador nuevo; PV-BIT pasa a DT-033. Nivel **Alto**; revisión extra recortada a security + reviewer (sin breakers ni designer: no cambia la app); construye el Manager en `chore/T-018-mantenimiento`, en 2 lotes.
- **Razón:** lo que esperó durante VS-002 por PV-P6; las guardas las pide la próxima revisión de seguridad; el coder no tiene `.claude/` en su zona.
- **Alternativas descartadas:** `@stylistic` o Prettier para las uniones (dependencia nueva para impacto bajo); PV-BIT ahora (~1 lote, impacto Medio sin defecto conocido); los 4 revisores del nivel Alto.
- **Estado:** Vigente
- **Relacionada con:** D-037, D-040, D-044, D-046, T-018, DT-007, DT-008, DT-018, DT-019, DT-024, DT-025, DT-033

### D-053 — 2026-12-11 — D-037 en los archivos de VS-001 y commit con la suite intermitente
- **Decisión:** `create-link.test.ts` y `open-link.test.ts` pasan a una base de PGlite por `beforeAll` (ficha regla 3). El lote 1 de T-018 se commitea con `npm test` 2 de 3 en verde porque `main`, medido en una carpeta limpia, dio 0 de 3; decide la CI (48894932355, en verde). El corte intermitente de 15 de 33 archivos a la vez queda como T-020 para el debugger.
- **Razón:** el fallo es heredado (L-104) y D-037 lo reduce; el usuario prefirió medir `main` y seguir en vez de lanzar el debugger ahora.
- **Alternativas descartadas:** lanzar el debugger antes del commit (~1 h más).
- **Estado:** Vigente
- **Relacionada con:** D-032, D-036, D-037, L-103, L-104, T-020

### D-054 — 2026-12-11 — La guarda de comandos revisa solo lo agregado; rutas de git dentro del proyecto
- **Decisión:** `guard-bash-allowlist.mjs` elige el permiso más largo que coincide con el comando y revisa las opciones prohibidas **solo en las palabras que el agente agrega después**; el texto del permiso queda autorizado tal cual (p. ej. `gitleaks git --redact --no-banner --log-opts=main..HEAD`). En permisos que empiezan por `git `, bloquea toda palabra agregada que empiece por `/`, `\`, `~` o una unidad, que tenga `..` como tramo o que contenga `$` (git compara archivos de fuera sin `--no-index`). El tester conserva `--reporter` (lo usa para `dot`/`verbose` y su reporter propio); los breakers no.
- **Razón:** antes no se podía prohibir repetir una opción que el permiso ya trae (`--redact=0` mostraba el secreto; `--reporters` de jscpd no se podía prohibir porque Stryker lo necesita). La propuesta del security (token terminado en `=`) no cubría jscpd. El tester escribe y corre su propio código: el riesgo de `--reporter` ya estaba aceptado de fondo.
- **Alternativas descartadas:** parche del token terminado en `=` (dejaba `--reporters` como riesgo aceptado); prohibir `--reporter` también al tester (pierde la salida `dot`/`verbose`).
- **Estado:** Vigente
- **Relacionada con:** D-052, DT-007, DT-008, DT-025, L-056, L-106, T-018 → VEGU

### D-055 — 2026-12-11 — T-018 fusionado sin versión; hallazgos de la ronda 2 a deuda
- **Decisión:** T-018 se fusiona en `main` (PR #8, `bcfddf5`, aceptación del commit `593fa10`, CI en verde) sin subir la versión: la app no cambia, solo las herramientas del proceso. La revisión (security + reviewer, D-052) cierra en la ronda 2: lo "Ahora" de la ronda 1 quedó cerrado. SEC-8 (`git add -f` del coder), SEC-9 (`Read(//**/.env)`), el consejo `:/ruta` del mensaje de la guarda y los bordes de `env-breakers.sh` pasan a DT-034 a DT-037 aunque sus fichas decían Ahora; SEC-5 y SEC-6 a DT-038 y DT-039. DT-007, DT-008, DT-024 y DT-025 quedan atendidas; L-093, L-094, L-096 y L-098 promovidas.
- **Razón:** el usuario prefirió no abrir una ronda 3; ninguno es Crítico ni Alto y el disparador de DT-034 a DT-037 ("antes de lanzar agentes en VS-003") los ataja antes de que haya riesgo.
- **Alternativas descartadas:** ronda 3 corta con revisión solo del security (propuesta del Manager); subir la versión a 0.006.001.
- **Estado:** Vigente
- **Relacionada con:** D-052, D-054, DT-034 a DT-039, T-018, T-019

### D-056 — 2026-12-14 — T-021 fusionado; guardas de git cerradas por el efecto y revisión solo de security
- **Decisión:** el mini-lote T-021 (DT-034 a DT-037) se fusiona en `main` (PR #9, `6e7604f`, aceptación del commit `78533ca`, CI en verde) sin subir la versión. Nivel Alto con revisión recortada por el usuario a **solo security** (2 rondas). Sus hallazgos SEC-1 a SEC-3, preexistentes, se corrigen en el mismo PR: en `git diff` los cinco agentes solo pueden nombrar `.env.example`; `git commit` no admite `-t`/`--template` ni `-F`/`--file`; `git switch` no puede descartar cambios. En `git add`, `git commit` y `git switch` la guarda reconoce letras juntas y opciones abreviadas. SEC-4 (`git switch -mf`) se descarta: git rechaza la combinación.
- **Razón:** la app no cambia y todo el riesgo está en si queda otra vía para exponer `web/.env.local`; corregir antes de lanzar agentes en VS-003 evita depender de que cada agente obedezca una instrucción.
- **Alternativas descartadas:** breakers y reviewer (la app no cambia; unas 30 líneas de guarda); dejar SEC-1 a SEC-3 como deuda; prohibir `-t` en toda la lista del coder (lo usa a diario en Vitest).
- **Estado:** Vigente
- **Relacionada con:** D-054, D-055, DT-034 a DT-037, DT-039, L-106, L-110, L-111, T-021 → VEGU

### D-057 — 2026-12-14 — Definición de VS-003 y lote de mantenimiento de la entrada y el formulario
- **Decisión:** F-005 (Ver mis enlaces, CA-45 a CA-59) y F-006 (Cerrar sesión, CA-60 a CA-67), esbozo de 10 pasos y recomendaciones Q-0 a Q-10 del architect. Q-0: entran cerrar sesión y BRK-U-5 (lo resuelve el listado); esperan "Ya tengo un código" (DT-017), BRK-U-3, BRK-U-4 y su familia, la sesión que vence al acortar, abrir `/login` con sesión, pegar el correo completo y el aviso si copiar falla → un lote de mantenimiento entre VS-003 y VS-004. Las reglas del listado y del cierre están en las features.
- **Razón:** el núcleo más los 7 pendientes pasaba de 10 pasos; se recortó el alcance en lugar de juntar pasos. Cerrar sesión entra porque el panel pasa a mostrar todos los enlaces.
- **Alternativas descartadas:** slice de 8 pasos sin cerrar sesión; fecha con hora (chocaba con C-014); cerrar todas las sesiones a la vez.
- **Estado:** Vigente
- **Relacionada con:** C-009, C-012, C-014, C-018, A-004, D-033, DT-017, T-022, T-023

### D-058 — 2026-12-14 — Diseño de VS-003: opción A
- **Decisión:** el listado va debajo del formulario en la columna de 640 px (opción A). QD-2: la dirección larga se muestra completa aunque tenga 2048 caracteres. QD-3: si falla al pasar de página, el aviso reemplaza la lista. QD-4: se aceptan dos confirmaciones de copiado a la vez; se corrige en el lote de mantenimiento. QD-5: ningún mensaje tras cerrar sesión. Nuevos en el sistema de diseño: `Button` `secondary`, `LinkList`, `LinkRow`, `Pager`, `AppHeader` con acción; fechas `DD/MM/AAAA` con una sola función `formatDate`.
- **Razón:** una sola forma de fila en todos los anchos; la búsqueda de VS-004 será la forma rápida de encontrar un enlace.
- **Alternativas descartadas:** opción B (listado de 960 px en tres columnas: 10 enlaces en unos 1.060 px frente a unos 1.700, pero dos formas de fila por construir y probar); recortar la dirección larga con "Ver completa".
- **Estado:** Vigente
- **Relacionada con:** D-006, D-007, C-014, D-057

### D-059 — 2026-12-14 — Plan de VS-003: listado pedido por el navegador y cierre que borra la sesión
- **Decisión:** plan de 6 lotes aprobado. QP-1: el panel abre sin enlaces y el navegador los pide a `GET /api/links?page=N`, con "Cargando…" al abrir (estado agregado a F-005 §5.2); `/admin` responde con `no-store`. QP-2: cerrar sesión borra la fila de `sessions`. QP-3: DT-027 se atiende en P-8 y DT-022 va al mantenimiento. Las E2E con cantidades exactas usan los manejadores reales sobre una base en memoria; está prohibido vaciar `links` en la base real.
- **Razón:** pasar de página no puede borrar lo escrito en el formulario; una página sin enlaces dentro ayuda a que "Atrás" no los muestre tras cerrar sesión; los enlaces del dueño no se tocan en las pruebas.
- **Alternativas descartadas:** que el servidor mande la página con los enlaces; cerrar poniendo la hora en `expires_at` (guarda constancia, pero la columna significaría dos cosas); columna propia `closed_at` (exige una migración).
- **Estado:** Vigente
- **Relacionada con:** D-025, D-026, D-035, C-005, C-012, C-019, DT-022, DT-027, T-022

### D-060 — 2026-12-14 — PV-P1A no se activa en VS-003
- **Decisión:** se mantiene el máximo de 2 agentes a la vez durante VS-003.
- **Razón:** según el plan (§4.1), preparar el lote siguiente mientras se construye solo se puede para los lotes 4, 5 y parte del 6; dos agentes con pruebas de pantalla a la vez se borran las sesiones en la base `dev`, y el portátil ya corta pruebas con carga (T-020).
- **Alternativas descartadas:** activarlo desde el lote 4 con otra carpeta y otra rama de Neon.
- **Estado:** Vigente
- **Relacionada con:** D-042, T-020 → VEGU

### D-061 — 2026-12-14 — H-1 pasa y decisiones del designer del lote 2
- **Decisión:** (1) la prueba de humo H-1 (plan VS-003 §9, R-1) pasó: (a) y (b) 5 de 5, control 5 de 5, repetida por el Manager con 2 s de espera; `AdminPanel` se construye en `admin/page.tsx` y la salida con `layout.tsx` no se usa. La hizo un agente en una carpeta desechable, en paralelo con el tester del lote 2, a pedido del usuario. (2) Hallazgos del designer del lote 2: M-1 (`aria-busy` en "Cargando…") → DT-040; P-1 (datos distintos en las capturas del estado 11) → DT-041, aunque la ficha decía "Ahora solo si sale con el lote 3"; P-2 (la dirección corta de producción en 1024, 640 y 320 px) → recorrido a mano del lote 6.
- **Razón:** H-1 era el único riesgo del plan sin respuesta en la documentación; los hallazgos del designer son de impacto bajo.
- **Alternativas descartadas:** hacer H-1 antes de lanzar al tester (más espera); corregir P-1 con el tester del lote 3.
- **Estado:** Vigente
- **Relacionada con:** D-058, D-059, D-060, DT-040, DT-041, L-124

### D-062 — 2026-12-15 — Suspender VS-003 para repensar VEGU
- **Decisión:** T-022 (VS-003 "Ver mis enlaces") queda `Suspended` en el lote 3. El tester se detuvo a pedido del usuario a los ~60 min, sin reporte; sus archivos (`link-list-paging.spec.ts`, `link-list-create.spec.ts`, sus apoyos, `expireTestSession`, estados de capturas del lote 3 y 4 temporales `tmp-*`) quedan **sin commit** en `../SHORTAPP-VS-003`. Al retomar: un tester nuevo los revisa, termina el trabajo A del lote 3 y borra los temporales; luego sigue el plan (Manager verifica el rojo → coder). El debugger de T-020 no se lanzó (decisión del usuario del mismo día, 2.ª aparición del corte): se anota en el reporte de la slice al retomar.
- **Razón:** el usuario preguntó si el proceso es sobreingeniería; el Manager respondió que sí, en el proceso y no en el código (pruebas 7,3 veces la app, 59 % de commits de documentos). El usuario quiere centrarse en mejorar VEGU antes de seguir.
- **Alternativas descartadas:** terminar el lote 3 antes de suspender; hacer commit del trabajo sin verificar del tester.
- **Estado:** Vigente
- **Relacionada con:** D-059, T-020, T-023, T-024, `_project/para-vegu.md` (propuestas F, G, G.1)

### D-063 — 2026-12-15 — Un solo VEGU con niveles
- **Decisión:** no se crea un método aparte ("VEGU Lite" o "VEGU 3.0"). VEGU será uno solo y sabrá por dentro si un proyecto va en nivel **Lite**, **Intermedio** o **Full**. El rediseño se trabaja en una sesión propia en `C:\Users\USUARIO\Documents\VEGU` (carpeta creada por el usuario, vacía), que lee ShortApp solo como fuente. El contenido (preguntas para elegir el nivel, tabla por nivel, marcas en los archivos) es un **borrador sin aprobar** en `_project/para-vegu.md`, sección "Un solo VEGU con niveles", con las propuestas F, G y G.1 como insumos.
- **Razón:** el usuario no quiere desviarse manteniendo dos métodos; quiere que el mismo método se adapte al proyecto.
- **Alternativas descartadas:** método liviano aparte en otro repositorio (recomendación inicial del Manager); podar VEGU 2.0 sin niveles.
- **Estado:** Vigente
- **Relacionada con:** D-042, D-062, L-125 → VEGU
