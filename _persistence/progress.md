# Progreso del proyecto
**Última actualización:** 2026-12-09 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** **VS-001 "Acortar y abrir un enlace" terminada y en producción** (slice 1 de 6, `v0.005.000`, PR #1 fusionado como `553aede`). Sigue VS-002 "Entrar con código por correo" (por definir).
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales). Migración `create_links` aplicada en la rama `main` de Neon.
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-09, segunda)
- REV-11 y REV-12 → bordes que esperan en VS-005 (D-028); ejemplo del plan §5.1.2 corregido.
- Etapa 12 en verde: reportes, CI (`48324114439`, 271 + 89 E2E; las 132 saltadas son las capturas), 57 TC trazados, TDD visible, alcance, secretos 0 (la corrió el usuario), encabezados en la previsualización.
- Aceptación del usuario del commit `0d0d83d` (5 puntos ✓), del mensaje de fusión y de la versión → PR #1 → producción comprobada (200, 401, 404 con la base consultada).
- Cierre de la slice: estados "Terminada", `VERSION`/`CHANGELOG`, métricas y retrospectiva en `reports/clasificacion-9c.md`; carpeta y rama de la slice borradas.
- Error del Manager: comprobó producción en `shortapp.vercel.app` (es de otra persona) → L-058; dominio real anotado en `AGENTS.md`.

## En curso
- Nada en construcción.

## Próximos pasos (desde tasks.md)
1. **T-008:** presentar con ficha `change-triage` los 3 cambios de la retrospectiva (architect, designer, planner) y aplicar los aprobados.
2. **T-007:** lanzar el debugger de los tiempos de PGlite (45 min) sobre `main`, antes de construir VS-002.
3. **VS-002:** lanzar al architect con la fila del roadmap (D-003: retira la clave temporal) y T-005 como pregunta abierta. Luego T-004 (propuesta VEGU) cuando convenga.

## Bloqueos / pendientes del usuario
- Comprobar a mano en producción: acortar un enlace real en `/admin` y abrir su dirección corta en incógnito.
- Confirmar en la consola de Neon que la rama `preview/feature/VS-001-acortar-y-abrir` ya no está (al Manager no se le permitió correr `neonctl`).
- La carpeta vacía `../SHORTAPP-VS-001-pending-tests` puede borrarse (pedir autorización).
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005. Deuda: DT-005 a DT-015.
