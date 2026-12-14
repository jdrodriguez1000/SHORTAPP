# Progreso del proyecto
**Última actualización:** 2026-12-14 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-003 "Ver mis enlaces" (slice 3 de 6) **definida, diseñada y planeada; construcción sin empezar**. VS-001 y VS-002 en producción (`v0.006.000`).
- **Producción:** https://shortapp-bice.vercel.app — sin cambios en esta sesión (solo documentos).
- **Carpetas:** solo la principal (`main`); la rama y la carpeta de VS-003 aún no existen. Sin paneles de agentes.

## Última sesión (2026-12-14, la segunda del día)
- **Definición** (architect, 1 corrección): F-005 y F-006, CA-45 a CA-67, TC-109 a TC-146, 10 pasos; Q-0 a Q-10 aprobadas (D-057).
- **Diseño** (designer): opción A, 12 estados del listado y 4 de cerrar sesión; 224 capturas de las maquetas medidas sin desbordes (D-058).
- **Plan** (planner, 1 corrección): 6 lotes de ~85 a ~175 líneas, sin dependencias ni cambios de tablas; QP-1 a QP-3 aprobadas (D-059).
- PV-P1A no se activa en esta slice (D-060). `roadmap.md`: VS-002 figura Terminada y VS-003 Definida.

## En curso
- Nada abierto.

## Próximos pasos (desde tasks.md)
1. **T-022 — lote 1 de VS-003 (P-1 y P-2):** leer el playbook; `git worktree add ../SHORTAPP-VS-003 -b feature/VS-003-ver-mis-enlaces main`, `npm ci` y copiar `web/.env.local` sin mostrarlo (plan §2.4); lanzar al tester (trabajo A, 15–30 min) y, con el rojo verificado y su commit, al coder.
2. **Antes del lote 2:** prueba de humo H-1 del Manager (plan §9, R-1): "Atrás" conserva lo escrito. Si falla, hay salida prevista en el plan.
3. Al cerrar VS-003: T-023 (entrada y formulario) y T-024 (proceso), antes de VS-004. T-004 y T-020, cuando haya un hueco.

## Bloqueos / pendientes del usuario
- En el lote 6: recorrido a mano en portátil y celular; confirmar que "Atrás" no muestra los enlaces tras cerrar sesión.
- Saber que las pruebas de pantalla cierran la sesión abierta en la app local.
- Opcional: borrar en Resend la clave "Full access" (`RESEND_READ_API_KEY`) y cambiar el `AUTH_HASH_SECRET` del portátil (SEC-2 de VS-002).
- Comprobar que Neon borró la rama `preview/feature/VS-002-entrar-con-codigo` y la de `chore/T-021-guardas` si se creó.
- Sin decidir: "Atrás" después de **entrar** en la versión publicada (breaker-user de VS-002); lanzar el debugger (T-020); cuándo llevar `para-vegu.md` a VEGU (recomendación: al cerrar VS-003).

## Por registrar (PV-P2)
- Nada: este cierre registró D-057 a D-060 y L-114 a L-118.
