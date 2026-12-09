# Progreso del proyecto
**Última actualización:** 2026-12-09 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6) **definida y aprobada** (etapa 1b). Sigue el **designer** (etapa 2). VS-001 en producción (`v0.005.000`).
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta VS-002).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-09, cuarta)
- **Guardas del debugger** llenas (D-031, PR #3 fusionado, `c660c54`).
- **DBG-001 (T-007) — causa confirmada:** el `hookTimeout` de 10 s de Vitest corta el primer arranque de PGlite cuando corre otra suite a la vez. Prueba en rojo verificada por el Manager. Reporte en `_project/debug/DBG-001/`. Arreglo: `hookTimeout: 60_000` (D-032) en el **PR #4**, con evidencia (6 de 6 suites en paralelo en verde). DT-016: límites de 20 s del tester.
- **VS-002 definida** por el architect (`_project/slices/VS-002.md`, F-003, F-004): CA-19 a CA-44, TC-058 a TC-108, esbozo de 10 pasos; P-1 a P-9 respondidas por el usuario (D-033). Resend como servicio de correo (D-030). Nuevos: C-019 (huellas), C-020 (límite de envíos), A-011 a A-013. T-005 resuelta.
- El usuario pidió **no lanzar al designer** en esta sesión.

## En curso
- **PR #4** (`chore/DBG-001-hook-timeout`, commit `631e8ca`): espera la CI y la **aprobación del usuario** para fusionar. Carpeta `../SHORTAPP-hook` (borrar tras fusionar).

## Próximos pasos (desde tasks.md)
1. **T-009:** con el visto bueno del usuario, fusionar el PR #4 (`gh pr merge 4 --merge --match-head-commit <hash>`), borrar `../SHORTAPP-hook` y la rama; D-027 pasa a reemplazada por D-032.
2. **T-010:** lanzar al designer para F-003 y F-004 (trabajo B), en la carpeta principal; luego etapa 2a (autorrevisión y capturas de la maqueta) y aprobación DoR.
3. Después: planner (librería de Resend, contratos de rutas, huella con secreto, D-029).
4. T-004 (propuesta VEGU) cuando convenga.

## Bloqueos / pendientes del usuario
- Aprobar la fusión del PR #4.
- Crear la cuenta de Resend con su Gmail autorizado (la necesita P-4 de VS-002).
- Comprobar a mano en producción: acortar un enlace real en `/admin` y abrirlo en incógnito.
- Confirmar en la consola de Neon que la rama `preview/feature/VS-001-acortar-y-abrir` ya no está.
- La carpeta vacía `../SHORTAPP-VS-001-pending-tests` puede borrarse (pedir autorización).
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005. Deuda: DT-005 a DT-016.
