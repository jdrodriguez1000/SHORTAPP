# T-018 — Evidencia

> La escribe el Manager. Criterios en `criterios.md`. Fechas en hora de Colombia.

## Lote 1 — grupos 1 y 3 (2026-12-11)

| ID | Rojo (antes del cambio) | Verde (después) |
|---|---|---|
| CA-1 | `npm run lint` con `playwright-report/trace/x.js` y `test-results/x.js` (`var = ;`): exit 1, 2 errores "Parsing error" en esos archivos | Mismos archivos: exit 0, ninguno revisado |
| CA-2 | `CI=true CAPTURES=1 npx playwright test request-code.captures.spec.ts -g "f003-estado-2-enviando"` dos veces con la app compilada: **8 de 8** capturas con `sha256` distinto entre corridas | Con `animations: "disabled"`: **8 de 8 iguales**; la rueda se ve en la imagen (revisada `1366-claro`). Las capturas de VS-002 se restauraron con `git checkout` al terminar |
| CA-3 | `src/zz-spacing-probe.ts` con `{ a:"x" }` y `f(a: number,b: number)`: lint en verde, sin avisos | Lint en rojo: `key-spacing` (1) y `comma-spacing` (1) en la sonda. Casos viejos: **2** (`src/db/schema.ts` `pgTable,timestamp`; `src/server/links/create-link.test.ts` línea 74), corregidos; sonda borrada; lint exit 0 |
| CA-4 | — | `planner.md` §3, punto 7: prueba con peticiones a la vez contra la base real para reglas de "como máximo N" / "uno a la vez" |
| CA-5 | — | Playbook §2 ("Revisión visual por lote": las capturas las corre el Manager) y §4 (comandos con variables delante) |
| CA-6 | — | Playbook §8: `gh pr merge <n> --merge --match-head-commit <hash> --body-file <archivo>` |
| CA-7 | El script no existía en el repositorio | `.claude/scripts/env-breakers.sh` con archivos inventados: (1) normal, exit 0, destino con `AUTH_HASH_SECRET`, `AUTHORIZED_EMAIL` y la `DATABASE_URL` nueva, sin `RESEND_*`; la salida no contiene ningún valor (0 apariciones de la marca `SECRETO`); (2) sin argumentos, exit 2; (3) destino existente, exit 2; (4) conexión que no es `postgres(ql)://`, exit 2, sin archivo; (5) origen que falta, exit 2, sin archivo; (6) mismo archivo, exit 2. Playbook §8, paso 3 de los breakers |
| CA-8 | Condición vieja contra un reporte con `# Lote 3`, `__COLA__` y `STATUS: DONE`: **termina** | Condición nueva: **sigue** esperando; sin el hueco, termina; un `__VIEJO__` de una sección anterior no cuenta |
| CA-9 | — | `npm run lint` exit 0 (1 aviso preexistente: `LoginScreen.tsx:194`, `no-location-assign-relative-destination`) · `npm run typecheck` exit 0 · `npm test`: ver abajo |

### `npm test` (suite unitaria) — fallo intermitente preexistente
- **En la rama, antes de D-037:** 2 de 2 corridas en rojo (3 y 2 archivos, "Hook timed out in 60000ms"); `create-link.test.ts` y `open-link.test.ts` solos: 84 de 84 en verde.
- **Causa probable de esos dos:** eran los únicos archivos con varias bases de PGlite en un mismo `beforeAll` (3 y 2), lo que D-037 prohíbe. **Arreglo aprobado por el usuario** (ficha regla 3): una base por `beforeAll`.
- **En la rama, después de D-037:** 3 corridas: ✅ 600/600 (189 s) · ❌ 15 de 33 archivos con cortes de 60 s (213 pasaron, 384 sin correr) · ✅ 600/600 (181 s).
- **Medida de `main` sin T-018** (carpeta limpia `--detach`, `npm ci`, 3 corridas seguidas): ❌ 1 archivo (`create-link`) · ❌ **15 de 33** · ❌ 2 archivos (`create-link`, `open-link`). **0 de 3 en verde.**
- **Lectura:** el fallo existe en `main` (no lo trae T-018). D-037 en esos dos archivos sí ayuda (0 de 3 → 2 de 3), pero queda otro fallo intermitente que corta 15 archivos a la vez, en `main` y en la rama: causa sin probar.
- **Decisión del usuario (2026-12-11):** medir `main` (hecho) y hacer el commit del lote 1 con 2 de 3 en verde; decide la CI. El corte de 15 archivos queda como pendiente para el debugger.
- **CI de la rama** (run 48894932355, sobre `6ec4fd3`): ✅ lint, tipos, `npm test` 600/600, `test:pg` 19/19, E2E 210 en verde.

## Lote 2 — grupo 2, guardas (2026-12-11)

Decisiones del usuario al empezar: la guarda de comandos revisa solo lo que el agente agrega después del permiso; el tester conserva `--reporter`. Respaldo: `node --test .claude/hooks/guards.test.mjs` con los argumentos **reales** de cada agente.

| ID | Rojo (antes del cambio) | Verde (después) |
|---|---|---|
| CA-10 | `tool --a x` con `!--a` → bloqueado (exit 2): la guarda miraba también las palabras del permiso | Pasa; `tool --a x --a=0` y `tool --a --b --c` bloqueados; cuenta el permiso más largo |
| CA-11 | `gitleaks dir --redact --no-banner --redact=0 .` → **pasaba**. Antes de la revisión: `--log-opts=main..HEAD` (lo usó el security en DBG-002) quedaba bloqueado por la prohibición nueva (rojo) | Permitido como permiso exacto; otro `--log-opts` después sigue bloqueado. Bloqueados `--redact` repetido o con `=0`, `-v`, `--verbose`, `--log-opts`, `--diagnostics`, `--diagnostics-dir`, `--report-template`, `-i`, `--gitleaks-ignore-path`; pasan los 2 comandos de gitleaks del §2, `npm audit --omit=dev`, `npm ls resend`. `security-checklist` §2: "sin `-v`", ubicar por carpeta + `git status --short --ignored` |
| CA-12 | `git diff --no-index web/.env.local x` → **pasaba** en el security | Bloqueado en security, reviewer, breaker-code, coder y debugger; `git diff main...HEAD --name-only` pasa en los cinco |
| CA-13 | Stryker con `-b npm` → **pasaba** | Bloqueados en el reviewer: `-b`, `--buildCommand`, `--inPlace`, `--plugins`, `--appendPlugins`, `--tempDirName`, `--incremental`, `--incrementalFile`, `--reporters` agregado; ESLint `-f`/`--format`; knip `--reporter`/`--preprocessor`; jscpd `--reporters`/`-r`. Pasan jscpd `--min-lines 10`, knip, `eslint --rule` y el Stryker completo con `--timeoutMS`/`--dryRunTimeoutMinutes` |
| CA-14 | breaker-user con `--output=src` → **pasaba** | Bloqueados los 4 del breaker-user, los 4 del breaker-code y los 6 del tester; el tester sigue con `--reporter=dot` y `--reporter=verbose` |
| CA-15 | `breaker-user.md` no tenía hook `--direct-only` (la prueba no lo encontraba) | breaker-user y tester: `web/.env.local`, `.env.production`, `.env.development` bloqueados; `web/.env.example` y la búsqueda en `web` pasan. YAML de los 7 agentes válido (`yaml.safe_load`) |
| CA-16 | `settings.json` sin `Read(/**/.env.local)` | Agregadas `.env.local`, `.env.production`, `.env.development` bajo `/**/`; las 4 reglas viejas siguen; no hay `/**/.env.*` |
| CA-17 | Primer intento (prueba del grupo `pg` que exige `RESEND_*` vacías): **pasó antes del arreglo**, porque la copia de `.env.local` de esta carpeta no trae esas claves; descartada (no probaba nada). Prueba nueva `src/db/pg-env.test.ts` con un archivo inventado contra la función con el comportamiento viejo (`loadEnvFile`): **1 de 3 en rojo** ("toma del archivo solo DATABASE_URL") | `tests/pg-env.ts` con `parseEnv`: 3 de 3; `npm run test:pg` con el `.env.local` real: **19/19** (188 s) |
| CA-18 | — | `guards.test.mjs` 18/18 · `npm run lint` exit 0 (mismo aviso preexistente de `LoginScreen.tsx:194`) · `npm run typecheck` exit 0 · `npm test` **34 de 34 archivos, 603/603** (186 s, 1 corrida, sin el corte de T-020) · `npm run test:pg` 19/19 · CI de la rama (run 48899688764, sobre `63fb508`): ✅ lint, tipos, pruebas y E2E |

## Lote 3 — ronda 2 (2026-12-11)

Hallazgos de la ronda 1 (reportes en `reports/`, fichas en `clasificacion.md`). Las dos herramientas de respaldo: `node --test .claude/hooks/guards.test.mjs` y `node --test .claude/scripts/env-breakers.test.mjs` (nueva).

| ID | Rojo (antes del cambio) | Verde (después) |
|---|---|---|
| CA-19 | Reproducido por el Manager: `git diff C:/Windows/win.ini web/.env.local` pasaba la guarda real de security, reviewer y coder (exit 0), y git compara un archivo de fuera sin `--no-index` (`git diff --stat <scratchpad>/fuera.txt VERSION` → 1 archivo cambiado). En la prueba: el primer caso del security, rojo | Bloqueados `C:/…`, `C:\…`, `/etc/…`, `~/…`, `../…`, `web/../../…` y `$HOME/…` en los 5 agentes; pasan `git diff main...HEAD -- web/src`, `main..HEAD --name-only`, `git log --oneline -5` y `git show HEAD:…` (este último donde existe el permiso: el coder no tiene `git show`; el primer intento del caso lo exigía y era un error de la prueba, corregido) |
| CA-20 | `--log-level=trace` pasaba | Bloqueadas `--log-level=trace`, `--log-level trace`, `-l trace`, `-ltrace`; `security-checklist` §2 las nombra |
| CA-21 | `knip --fix-type exports` pasaba | Bloqueados `--fix-type` y `--allow-remove-files` (reviewer) y `git diff … --output=…` (breaker-code, coder, debugger) |
| CA-22 | `settings.json` sin `Read(//**/.env.local)` | 4 reglas `//**/…` agregadas (documentación vigente de permisos, Context7 `/websites/code_claude`: `//` = todo el disco; en Windows, todas las unidades); sin `.env.*` amplio |
| CA-23 | `env-breakers.test.mjs` con archivos inventados: 1 de 2 en rojo (la clave `# RESEND_OLD_KEY=…` comentada se copiaba). Aparte: con un valor de dos líneas, el script viejo imprimía 1 línea con `SECRETO`, el nuevo 0 | 2 de 2: sin claves `RESEND_*` ni `DATABASE_URL` comentadas, salida sin valores, solo nombres con `=`; los 6 casos de CA-7 automatizados (sin argumentos, origen y conexión que faltan, conexión que no es postgres, mismo archivo, destino existente sin cambiar). Variables en inglés; la línea que nunca se ejecutaba se quitó (comentario en su lugar) |
| CA-24 | Con `if (url)` quitado (el mutante que sobrevivía), el caso nuevo "does not create DATABASE_URL if the file lacks it" en rojo (1 de 4) | Código restaurado sin cambios: 4 de 4; títulos en inglés; `afterAll` borra la carpeta temporal |
| CA-25 | (a) `agentGuardArgs` nuevo con las definiciones de hoy: falla en breaker-user ("argumentos sin comillas … `--direct-only .env …`") | (a) Los 7 hooks `--direct-only` con todos los argumentos entre comillas; CA-15 prueba `read(".env.local")` → 2, `search(".")` → 0 con la marca y 2 sin ella; CA-10 con `!--b`. (b) Mensaje "puede modificar, escribir, ejecutar o mostrar de más"; comentarios de tester y breaker-user con los 4 nombres |
| CA-26 | — | `guards.test.mjs` **21/21** · `env-breakers.test.mjs` 2/2 · lint exit 0 (aviso preexistente `LoginScreen.tsx:194`) · typecheck exit 0 · `npm test` 34 de 34 archivos, **604/604** (164 s) · CI: abajo |

**CI de la ronda 2** (run 48905082259, sobre `8531bb2`): ✅ lint, tipos, pruebas y E2E. Revisión de la ronda 2: security 0 Crítica/Alta (todo lo "Ahora" cerrado; SEC-8 Media y SEC-9 Baja nuevas), reviewer 0 Bloqueantes (mutación de `tests/pg-env.ts` 8 de 8). Los hallazgos nuevos pasan a deuda por decisión del usuario (`clasificacion.md`).
