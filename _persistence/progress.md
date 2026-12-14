# Progreso del proyecto
**Última actualización:** 2026-12-14 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** entre slices. VS-001 y VS-002 en producción (`v0.006.000`). Mantenimientos T-018 (PR #8) y T-021 (PR #9, `6e7604f`) fusionados sin cambio de versión. Sigue VS-003 "Ver mis enlaces", **sin empezar**.
- **Producción:** https://shortapp-bice.vercel.app — misma app; `/` y `/login` responden 200 después de la fusión del 2026-12-14.
- **Carpetas:** solo la principal (`main`); sin ramas ni paneles de agentes.

## Última sesión (2026-12-14)
- **T-021 completo** (mini-lote de guardas, D-056): DT-034 a DT-037 atendidas. Security en 2 rondas (revisión recortada por el usuario): 0 Crítica/Alta; SEC-1 a SEC-3 corregidos en el mismo PR y SEC-4 descartado con prueba. 27 de 27 pruebas de guardas, también en `main`; CI en verde sobre `78533ca`. Detalle en `_project/mant/T-021/`.
- **Qué cambia para los agentes:** en `git diff` solo pueden nombrar `.env.example`; el coder no puede usar `git add -f`, `git commit -F`/`-t` ni descartar cambios con `git switch`.
- **VEGU:** `_project/para-vegu.md` quedó al día: estado, lo nuevo de T-021 y los pasos para llevarlo. **Todavía no se ha llevado nada.**

## En curso
- Nada abierto.

## Próximos pasos (desde tasks.md)
1. **T-019 — VS-003 "Ver mis enlaces":** leer el playbook y lanzar al architect en la carpeta principal (15–30 min; fila de `roadmap.md`; llevar DT-017, BRK-U-3/4/5, Enter sin JavaScript en `/login`, sesión que vence al acortar, `/login` con sesión vigente). Al empezar, ficha de PV-P1A (hasta 3 agentes a la vez). Ya no hay mantenimiento previo pendiente.
2. Ficha para llevar al playbook §3 la espera que también mira el estado del agente (L-113); mientras tanto, hacerlo a mano.
3. T-020 (debugger, si el usuario lo aprueba) y T-004 (VEGU) cuando haya un hueco. DT-038 y DT-039 esperan al próximo mantenimiento.

## Bloqueos / pendientes del usuario
- Opcional: borrar en Resend la clave "Full access" (`RESEND_READ_API_KEY`) y cambiar el `AUTH_HASH_SECRET` del portátil (SEC-2 de VS-002).
- Comprobar que Neon borró la rama `preview/feature/VS-002-entrar-con-codigo` y, ahora, la de `chore/T-021-guardas` si se creó.
- Sin decidir: "Atrás" después de entrar en la versión publicada (breaker-user de VS-002).
- Decidir cuándo llevar `_project/para-vegu.md` a VEGU (recomendación del Manager: al cerrar VS-003).

## Por registrar (PV-P2)
- Nada: este cierre registró D-056 y L-110 a L-113.
