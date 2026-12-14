# Progreso del proyecto
**Última actualización:** 2026-12-14 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-003 "Ver mis enlaces" (slice 3 de 6) **en construcción: lotes 1 y 2 de 6 terminados** (P-1 a P-3). VS-001 y VS-002 en producción (`v0.006.000`).
- **Producción:** https://shortapp-bice.vercel.app — sin cambios (la slice llega con su PR al final).
- **Carpetas:** la principal (`main`) y `../SHORTAPP-VS-003` (rama `feature/VS-003-ver-mis-enlaces`, subida; código en `685419f`, último commit `c4da59c`). Sin paneles de agentes.

## Última sesión (2026-12-14, la tercera del día)
- **Lote 1 (P-1, P-2):** `GET /api/links?page=N` (de a 10, solo activos, solo con sesión) y `formatDate` (hora de Bogotá). 102 líneas (~115). Ajuste del coder: una base por grupo e IDs de TC.
- **H-1 pasó** (D-061, `evidence/H-1.md`): "Atrás" conserva lo escrito; sin `layout.tsx`. La hizo un agente en una carpeta desechable, en paralelo con el tester.
- **Lote 2 (P-3):** "Mis enlaces" en el panel, con cargando, vacío, falla y 401 → entrada; `/admin` con `no-store`. 163 líneas (~175). CI verde en `b5e494d`: 730 · 19 pg · 247 E2E · 309 omitidas. 40 capturas; designer: 0 bloqueantes; DT-040 y DT-041 por decisión del usuario.
- **Configuración local:** a `web/.env.local` de las dos carpetas le faltaban `AUTH_HASH_SECRET` (el usuario agregó uno nuevo con un script) y `AUTHORIZED_EMAIL` (lo agregó a mano). L-119, L-120.

## En curso
- **T-022**, entre el lote 2 y el lote 3.

## Próximos pasos (desde tasks.md)
1. **Lote 3 (P-4 y P-5):** tester (`link-list-paging.spec.ts`, `link-list-create.spec.ts`, `expireTestSession` y las capturas de los estados 2, 3, 4, 6, 8, 10 y 12) → Manager verifica el rojo y hace el commit → coder → capturas (Manager) → designer. Afectadas en el cierre: `shorten.spec.ts` y `shorten-form.spec.ts`.
2. Lote 4 (P-6, P-7): se puede preparar en paralelo con el 3 (plan §4.1), solo si el usuario lo pide.
3. Al cerrar VS-003: T-023 y T-024, antes de VS-004. T-004 y T-020, cuando haya un hueco.

## Bloqueos / pendientes del usuario
- Decidir si se lanza el debugger para T-020: el corte de pruebas volvió a aparecer en el lote 2 (2.ª vez).
- Comprobar que `RESEND_API_KEY` está en `web/.env.local` si quiere recibir el código por correo en la app local (sin verificar; las pruebas no la usan).
- En el lote 6: recorrido a mano en portátil y celular. Confirmar que "Atrás" no muestra los enlaces tras cerrar sesión y que la dirección corta de producción cabe a 1024, 640 y 320 px.
- Las pruebas de pantalla cierran la sesión abierta en la app local.
- Opcional: borrar en Resend la clave "Full access" (`RESEND_READ_API_KEY`). Comprobar que Neon borró las ramas `preview/` de VS-002 y de `chore/T-021-guardas`.
- Sin decidir: "Atrás" después de **entrar** en la versión publicada; cuándo llevar `para-vegu.md` a VEGU (recomendación: al cerrar VS-003).

## Por registrar (PV-P2)
- Nada: este cierre registró D-061, L-119 a L-124, DT-040, DT-041 y las notas de T-020, T-022 y T-024.
