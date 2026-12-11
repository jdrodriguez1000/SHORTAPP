# Progreso del proyecto
**Última actualización:** 2026-12-11 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** **VS-002 "Entrar con código por correo" terminada y en producción** (`v0.006.000`, PR #7, fusión `21ccef5`). Slices 1 y 2 de 6 terminadas. Siguiente: lote de mantenimiento T-018 y después VS-003 "Ver mis enlaces".
- **Producción:** https://shortapp-bice.vercel.app — `/admin` pide el código por correo (Gmail autorizado), sesión de 7 días; la clave temporal ya no existe (D-050). El usuario entró en producción y sus enlaces viejos abren.
- **Carpetas:** principal (`main`) y `../SHORTAPP-T-018` (rama `chore/T-018-mantenimiento`, subida; sin PR todavía).

## Última sesión (2026-12-11, tarde)
- Lote 9 (P-9 bloqueo, P-10 JOURNEY-2 publicado con rojo de control) y pruebas a mano del usuario (lote 8: 10/10; lote 9: 9/9).
- Revisión de cierre, nivel Alto: los breakers hallaron 3 fallos con peticiones a la vez (A, B, C) → ronda 1, P-11 `withAccessLock` + grupo `pg` de Vitest en la CI (D-049). Reviewer 0 bloqueantes (mutación 86,67 %), security 0 Crítica/Alta; hallazgos menores → DT-023 a DT-032.
- Aceptación del usuario sobre `d1e19b6`; variables de Vercel listas (Production y Preview); fusión, etiqueta `v0.006.000`, prueba en producción ok.
- Métricas y retrospectiva de agentes en `_project/slices/VS-002/reports/clasificacion-9c.md` (15,1 h; 1 ronda).

## En curso (2026-12-11, noche)
- **Veredictos de los pilotos** al cerrar VS-002 aprobados y registrados (`1a98443`): adoptar PV-P2, PV-P6, PV-P7 (como opción); ajustar PV-CAP. El usuario no dejó de entender nada con el modo por hitos.
- **T-018: fichas aprobadas por el usuario.** Ahora: G1-a ESLint ignora `playwright-report/**` y `test-results/**`; G1-b capturas con `animations: "disabled"`; G1-c `key-spacing` y `comma-spacing` (reglas de ESLint 9 en retiro, sin dependencia; a deuda si marcan más de ~10 casos viejos); DT-025, DT-008, DT-007 (`settings.json` bloquea solo `.env.local`, `.env.production`, `.env.development`, no `.env.example`), DT-024; G3-a planner con pruebas de concurrencia (L-091), G3-b capturas las corre el Manager (playbook §4, L-093), G3-c `--body-file` (playbook §8, L-098), G3-d rehacer el script de variables de breakers (ya no existe; L-096), G3-e la espera busca `__X__` (L-089). Deuda: DT-018, DT-019 (disparadores nuevos), DT-033 = PV-BIT.

## Próximos pasos (desde tasks.md)
1. **T-018 lote 2** (en `../SHORTAPP-T-018`): guardas del grupo 2 (DT-025, DT-008, DT-007, DT-024), casos en `.claude/hooks/guards.test.mjs` primero, en rojo; criterios en `_project/mant/T-018/criterios.md`. Luego security ∥ reviewer (nivel Alto recortado, aprobado), PR con `--body-file`, aceptación.
   - **Lote 1 hecho** (2026-12-11): CA-1 a CA-9 en `_project/mant/T-018/evidencia.md`; CI 48894932355 en verde sobre `6ec4fd3`.
2. **T-019:** VS-003 "Ver mis enlaces" con el architect (llevar DT-017, BRK-U-3/4/5, Enter sin JavaScript y los bordes de `VS-002.md` §7 marcados VS-003).
3. T-004 (propuesta para VEGU) cuando haya un hueco.

## Bloqueos / pendientes del usuario
- Opcional: borrar en Resend la clave "Full access" (`RESEND_READ_API_KEY`, ya no se usa: su carpeta se borró) y cambiar el `AUTH_HASH_SECRET` del portátil (SEC-2).
- Comprobar que Neon borró la rama `preview/feature/VS-002-entrar-con-codigo` (la integración la borra sola; seguía al cerrar).
- Pendiente de VS-002 sin decidir: "Atrás" después de entrar en la versión publicada (sospecha del breaker-user; el usuario no lo reportó como fallo).

## Por registrar (PV-P2)
- Decisión: alcance de T-018 aprobado con fichas (lo de "En curso"); DT-018 y DT-019 siguen como deuda con disparador nuevo; PV-BIT → DT-033.
- Decisión: veredictos de los pilotos PV al cerrar VS-002 (`para-vegu.md`, `metrics-velocidad.md` §4).
- Decisión: nivel Alto de T-018 con revisión recortada a security + reviewer, construye el Manager; D-037 aplicada a `create-link.test.ts` y `open-link.test.ts` (ficha regla 3); commit del lote 1 con `npm test` 2 de 3 en verde porque `main` da 0 de 3 (elección del usuario: medir `main` y que decida la CI).
- Pendiente para el debugger (propuesto, sin lanzar): corte intermitente de 15 de 33 archivos ("Hook timed out") en el portátil, en `main` y en la rama; la CI pasa.
- Lecciones: (1) una decisión de pruebas (D-037) se aplica también a los archivos viejos, no solo a los nuevos; (2) medir `main` antes de culpar al cambio: separó el fallo heredado del nuevo; (3) `npx eslint` sin dependencias instaladas descarga otra versión (10.17) en vez de la del proyecto (9.39).
