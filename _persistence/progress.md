# Progreso del proyecto
**Última actualización:** 2026-12-10 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6). **Lotes 1 a 5 terminados**; sigue el **lote 6 (P-6, pantalla para escribir el código)**. VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci`, `resend` y `web/.env.local` con `RESEND_API_KEY`, `AUTHORIZED_EMAIL` y `AUTH_HASH_SECRET`), subida en `0538617`, limpia. Último commit de código: `a29ee04`; CI 48660097433 de `9fa72c9` en verde: unitarias 459, E2E 164 + 205 omitidas de capturas. Migración `0002_create_access_code_requests` aplicada en `dev`.
- **Previsualización de la rama:** https://shortapp-git-feature-vs-0-d0089e-jdrodriguez1000-8207s-projects.vercel.app
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta el lote 8).

## Última sesión (2026-12-10, tarde)
- **Lote 5 (P-5, límite de envíos) terminado**, primer lote con los pilotos PV: tester A (`b3e2cf2`: 24 de integración + 29 E2E en rojo) → coder (`69a56bd` test → `a29ee04` feat, 105 líneas contra ~95) → CI en verde → 65 capturas (`aae1d9f`; al designer 30, omitidas 35 por hash) → designer C 0/0/0 (`0538617`). ~1 h 15 min (16:08 → 17:22). Fila en `_project/metrics-velocidad.md` §2.
- Prueba del usuario en la previsualización (`0538617`): 1 correo, aviso amarillo de espera al segundo pedido, sin segundo correo — 3 de 3 ok.
- Lote 6: el tester arrancó a las 17:27 y se detuvo a pedido del usuario a los pocos segundos, sin cambios; panel cerrado.
- Nueva forma de trabajo (D-047): 2 o 3 lotes por sesión con checkpoint entre lotes; cierre completo al final del día, de la slice o cuando el contexto pese.
- Un aviso de memoria baja del equipo detuvo una espera en segundo plano; tras cerrar programas, siguió normal.

## En curso
- Nada abierto: sin paneles de agentes; las dos carpetas limpias y subidas.

## Próximos pasos (desde tasks.md)
1. **T-016, lote 6 (P-6):** tester trabajo A en `../SHORTAPP-VS-002` (`# Lote 6`, plan §3 P-6; copiar L-074, L-075, L-080, L-081) → verificar 15 puntos y correr sus pruebas → commit en rojo → coder (`# Lote 6 — VS-002`, copiar L-082) → CI → capturas por hash contra `lote-5/` → designer C → checkpoint `[PV-P2]`. Nivel esperado: Normal.
2. Lotes 7 a 9 de VS-002 (plan), luego la revisión de cierre de la slice. Página de avance: seguir la cuenta de D-040.
3. T-004 (propuesta VEGU) cuando convenga; los pilotos vuelven por `_project/para-vegu.md`.

## Bloqueos / pendientes del usuario
- Antes del lote 9: crear en Resend la clave "Full access" (`RESEND_READ_API_KEY`) para H-1 (b) y P-10. Antes de fusionar VS-002: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y otro `AUTH_HASH_SECRET` en Vercel **Production**.
- **Por clasificar con ficha (del coder, lote 4):** (a) Enter antes de que cargue el JavaScript envía el formulario por GET y deja el correo en la dirección (`/login?email=…`), viene de P-1, sin probar; (b) botón con rueda repetido en `ShortenForm` y `LoginScreen` (decidir en P-6/P-8); (c) ignorar `web/playwright-report/` en ESLint (L-076).
- **Observación:** 1 vez (1 de 2) un `beforeEach` de TC-072 pasó 30 s limpiando la base `dev` remota (tester, lote 5); no se repitió en el cierre del coder ni en la CI. Si vuelve, proponer el debugger.
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-008, DT-010 a DT-012, DT-014, DT-015, DT-017 a DT-019.

## Por registrar (PV-P2)
- Nada: el cierre completo del 2026-12-10 (tarde) registró D-047 y L-080 a L-082. `para-vegu.md` ya tiene la evidencia del lote 5 de PV-P2, PV-P6, PV-P7 y PV-CAP, y liga D-047 a PV-P2.
- **Pilotos:** después de cada lote, además de la fila en `metrics-velocidad.md` §2, completar la evidencia de cada piloto en `_project/para-vegu.md` (D-042).
