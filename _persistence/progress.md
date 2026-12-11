# Progreso del proyecto
**Última actualización:** 2026-12-11 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** **VS-002 "Entrar con código por correo" terminada y en producción** (`v0.006.000`, PR #7, fusión `21ccef5`). Slices 1 y 2 de 6 terminadas. Siguiente: lote de mantenimiento T-018 y después VS-003 "Ver mis enlaces".
- **Producción:** https://shortapp-bice.vercel.app — `/admin` pide el código por correo (Gmail autorizado), sesión de 7 días; la clave temporal ya no existe (D-050). El usuario entró en producción y sus enlaces viejos abren.
- **Carpetas:** solo la principal (`main`, limpia). La carpeta y la rama de VS-002 se borraron.

## Última sesión (2026-12-11, tarde)
- Lote 9 (P-9 bloqueo, P-10 JOURNEY-2 publicado con rojo de control) y pruebas a mano del usuario (lote 8: 10/10; lote 9: 9/9).
- Revisión de cierre, nivel Alto: los breakers hallaron 3 fallos con peticiones a la vez (A, B, C) → ronda 1, P-11 `withAccessLock` + grupo `pg` de Vitest en la CI (D-049). Reviewer 0 bloqueantes (mutación 86,67 %), security 0 Crítica/Alta; hallazgos menores → DT-023 a DT-032.
- Aceptación del usuario sobre `d1e19b6`; variables de Vercel listas (Production y Preview); fusión, etiqueta `v0.006.000`, prueba en producción ok.
- Métricas y retrospectiva de agentes en `_project/slices/VS-002/reports/clasificacion-9c.md` (15,1 h; 1 ronda).

## En curso
- Nada abierto: sin paneles de agentes, sin ramas de slice.

## Próximos pasos (desde tasks.md)
1. **T-018 (mantenimiento MANT, antes de VS-003):** ficha `change-triage` por punto y aprobación del usuario (riesgo Alto): PV-BIT, guardas (DT-007, DT-008, DT-019, DT-024, DT-025), ESLint y `playwright-report`, capturas sin animación, cambios de la retrospectiva (planner con concurrencia, playbook §4 y §8, script de variables de breakers) y regla de lint de uniones (L-094).
2. **T-019:** VS-003 "Ver mis enlaces" con el architect (llevar DT-017, BRK-U-3/4/5, Enter sin JavaScript y los bordes de `VS-002.md` §7 marcados VS-003).
3. T-004 (propuesta para VEGU) cuando haya un hueco.

## Bloqueos / pendientes del usuario
- Opcional: borrar en Resend la clave "Full access" (`RESEND_READ_API_KEY`, ya no se usa: su carpeta se borró) y cambiar el `AUTH_HASH_SECRET` del portátil (SEC-2).
- Comprobar que Neon borró la rama `preview/feature/VS-002-entrar-con-codigo` (la integración la borra sola; seguía al cerrar).
- Pendiente de VS-002 sin decidir: "Atrás" después de entrar en la versión publicada (sospecha del breaker-user; el usuario no lo reportó como fallo).

## Por registrar (PV-P2)
- Nada: el cierre del 2026-12-11 (tarde) registró D-049, D-050, L-091 a L-102, T-019 y DT-023 a DT-032.
