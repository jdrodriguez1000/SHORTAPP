# Progreso del proyecto
**Última actualización:** 2026-12-15 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-003 "Ver mis enlaces" (slice 3 de 6) **suspendida** (D-062) en el lote 3 de 6, para repensar VEGU. Lotes 1 y 2 terminados (CI verde en `b5e494d`). VS-001 y VS-002 en producción (`v0.006.000`).
- **Producción:** https://shortapp-bice.vercel.app — sin cambios.
- **Carpetas:** la principal (`main`) y `../SHORTAPP-VS-003` (rama `feature/VS-003-ver-mis-enlaces`, último commit `c4da59c`). En esa carpeta hay **trabajo del tester sin commit ni verificar**: `link-list-paging.spec.ts`, `link-list-create.spec.ts`, `link-list-paging-checks.ts`, `link-list-create-checks.ts`, `link-list-capture-states-lote3.ts`, cambios en `link-list-checks.ts`, `link-list-support.ts`, `link-list.captures.spec.ts`, `session-support.ts`, y 4 temporales `tmp-*` que se borran. Sin sección `# Lote 3` en su reporte. Panel del tester (`w65:p4`) detenido.

## Última sesión (2026-12-15)
- Se lanzó al tester del lote 3 (P-4, P-5); el usuario decidió no lanzar el debugger de T-020.
- El usuario preguntó si hay sobreingeniería. Respuesta: sí, en el proceso, no en el código (app 1.873 líneas, pruebas 13.702, documentos de `_project/` 12.935, 59 % de commits de documentos o cierres).
- Se escribieron en `_project/para-vegu.md` la **propuesta F** (perfil Ligero/Completo), la **G** (proceso mínimo que crece por evidencia, con vencimiento de controles; la recomendada) y la **G.1** (nivel de referencia: tabla de metas por pieza). Commits `b373b30`, `8cc6988`, `8ff20e8`.
- El usuario detuvo al tester (~60 min) y suspendió VS-003 (D-062).

## En curso
- Nada en construcción. Pendiente la decisión sobre un método nuevo y liviano.

## Próximos pasos
1. **Diseñar VEGU con niveles** (decisión del usuario 2026-12-15: un solo VEGU, niveles Lite, Intermedio y Full; nada de método aparte). Borrador en `para-vegu.md`, sección "Un solo VEGU con niveles": revisar con el usuario las 5 preguntas, la tabla por nivel y marcas frente a archivos por nivel.
2. Decidir si ShortApp pasa a nivel Lite al retomar VS-003 (el borrador lo clasifica Lite).
3. Al retomar VS-003 (T-022, mismo ID): tester nuevo revisa y termina el trabajo A del lote 3 en disco, borra los `tmp-*`; Manager verifica el rojo y hace el commit → coder. Anotar en el reporte de la slice que el debugger de T-020 no se lanzó (2.ª aparición, decisión del usuario del 2026-12-15).

## Bloqueos / pendientes del usuario
- Aprobar o ajustar el borrador de niveles de VEGU.
- Debugger de T-020: sin lanzar por decisión del usuario; se vuelve a proponer si el corte reaparece.
- Comprobar `RESEND_API_KEY` en `web/.env.local` si quiere el código por correo en la app local.
- Opcional: borrar en Resend la clave "Full access"; comprobar que Neon borró las ramas `preview/` de VS-002 y de `chore/T-021-guardas`.

## Por registrar (PV-P2)
- D-063 (2026-12-15): un solo VEGU con niveles Lite, Intermedio y Full, elegidos en la Fase 0; se descarta un método aparte. Insumos: propuestas F, G y G.1.
- Lección candidata: preguntar el nivel de proceso adecuado al tamaño del proyecto en la Fase 0 (relacionada con las propuestas F y G).
