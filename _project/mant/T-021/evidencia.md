# T-021 — Evidencia

Comando: `node --test .claude/hooks/guards.test.mjs .claude/scripts/env-breakers.test.mjs` (2026-12-14, portátil).

| Momento | Resultado | Detalle |
|---|---|---|
| Rojo (solo pruebas) | 21 pasan, **4 fallan** | CA-29 `Read(//**/.env)` falta · CA-27 `git add -f web/.env.local` pasaba · CA-28 el mensaje decía `:/ruta` · CA-30 se copiaba `## RESEND_…` |
| Verde (con el arreglo) | **25 pasan, 0 fallan** | — |

- **CA-28, en git de verdad:** desde `web/`, `git diff main...HEAD --stat -- ":(top)_project"` lista `_project/mant/T-021/criterios.md`; `":/_project"` da `fatal: Unimplemented pathspec magic '_'`.
- **CA-27, por qué también letras juntas y abreviaturas:** ver la tabla de `criterios.md`. La regla nueva de la guarda solo actúa en `git add` y `git commit`, que hoy solo tiene el coder: los demás agentes no cambian. `-f`/`--force` también quedan prohibidas en `git switch` (descartaba cambios sin guardar).
- **CA-31, CI:** corre en el PR sobre el commit final. La CI no ejecuta las suites de guardas: su verde demuestra que la app sigue igual; las guardas se comprueban en el portátil.

## Ronda 2 (SEC-1 a SEC-3)
**Hallazgos reproducidos por el Manager** (repositorio temporal, clave inventada, git 2.50.1): `git diff HEAD:<archivo> .env.local` mostró la clave. `git commit -t .env.local` solo abortó; con `--cleanup=verbatim`, `--trailer` o `--allow-empty-message` la clave quedó en el mensaje (los agentes corren con `GIT_EDITOR=true`). `git switch --discard-changes` borró un cambio sin guardar.

| Momento | Resultado |
|---|---|
| Rojo (solo pruebas) | 25 pasan, **2 fallan** (CA-32, y CA-33 con CA-34) |
| Verde | **27 pasan, 0 fallan** |
