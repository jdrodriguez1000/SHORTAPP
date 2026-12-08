# Deuda técnica
**Última actualización:** 2026-12-08
**Último ID usado:** DT-005

> **Reglas del archivo:**
> - Una fila por hallazgo aceptado como deuda (no bloqueante). Columnas: `ID (DT-XXX)` · `Hallazgo` · `Origen (agente, VS-XXX)` · `Severidad` · `Slice donde se atiende` · `Estado` (`Abierta` / `Atendida`). Los IDs no se reutilizan.
> - El Manager lo presenta y, si el usuario no objeta, queda registrado.
> - Se edita **solo en `main`**, para evitar choques entre ramas.
> - **Al atender una `DT`, su estado se cambia en el mismo commit** que la corrige (fecha, commit y quién).

| ID | Hallazgo | Origen | Severidad | Slice donde se atiende | Estado |
|---|---|---|---|---|---|
| DT-001 | La plantilla de `create-next-app@16.4.5` instala ESLint 9 (`eslint@^9`, hoy 9.39.5), que npm marca como versión sin soporte. Evaluar subir a ESLint 10 si `eslint-config-next` lo admite | Manager, VS-001 (preparación, 2026-12-07) | Baja | Revisar al cerrar VS-001 | Abierta |
| DT-002 | `drizzle-kit@0.31.11` trae `esbuild` <=0.24.2 (vía `@esbuild-kit/esm-loader`): 4 alertas moderadas de `npm audit` (GHSA-67mh-4wv8-2f99, solo afecta al servidor de desarrollo de esbuild, que el proyecto no usa; solo dependencia de desarrollo). Subir a `drizzle-kit` 1.0 cuando salga estable | Manager, VS-001 lote 4 (2026-12-07, aceptada por el usuario) | Baja | Al salir `drizzle-kit` 1.0 estable | Abierta |
| DT-003 | `pg` avisa al migrar que en pg 9 los modos SSL como `sslmode=require` cambiarán de significado; evaluar `sslmode=verify-full` en las cadenas de Neon (`dev` y las que pone Vercel) | Coder, VS-001 lote 4 (2026-12-07) | Baja | Al subir a `pg` 9 | Abierta |
| DT-004 | Las capturas de los estados con foco en un botón (F-001 estados 4, 11, 12 y 13) se toman tras un clic: el anillo de foco del botón no se ve. Llegar a esos estados con el teclado (Enter en Descripción, Enter sobre Copiar) | Designer, VS-001 lote 7 (2026-12-08, aceptada por el usuario; ficha regla 5) | Baja | Cuando una slice cambie esos botones o `shorten.captures.spec.ts` | Abierta |
| DT-005 | Sin `DATABASE_URL`, `web/src/app/[shortCode]/route.ts:7` y `web/src/app/api/links/route.ts:7` llaman a `getDb()` fuera del `try` del manejador: lanzan y Next muestra su 500 genérico en lugar de "Enlace no encontrado" / "No se pudo abrir el enlace" o el JSON del contrato (BRK-C-3) | breaker-code, VS-001 revisión de cierre (2026-12-08, aceptada por el usuario; ficha regla 5) | Baja | Al tocar esas rutas o la conexión a la base | Abierta |
