# Deuda técnica
**Última actualización:** 2026-12-07
**Último ID usado:** DT-001

> **Reglas del archivo:**
> - Una fila por hallazgo aceptado como deuda (no bloqueante). Columnas: `ID (DT-XXX)` · `Hallazgo` · `Origen (agente, VS-XXX)` · `Severidad` · `Slice donde se atiende` · `Estado` (`Abierta` / `Atendida`). Los IDs no se reutilizan.
> - El Manager lo presenta y, si el usuario no objeta, queda registrado.
> - Se edita **solo en `main`**, para evitar choques entre ramas.
> - **Al atender una `DT`, su estado se cambia en el mismo commit** que la corrige (fecha, commit y quién).

| ID | Hallazgo | Origen | Severidad | Slice donde se atiende | Estado |
|---|---|---|---|---|---|
| DT-001 | La plantilla de `create-next-app@16.4.5` instala ESLint 9 (`eslint@^9`, hoy 9.39.5), que npm marca como versión sin soporte. Evaluar subir a ESLint 10 si `eslint-config-next` lo admite | Manager, VS-001 (preparación, 2026-12-07) | Baja | Revisar al cerrar VS-001 | Abierta |
