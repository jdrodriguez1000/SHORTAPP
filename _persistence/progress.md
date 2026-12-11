# Progreso del proyecto
**Última actualización:** 2026-12-11 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6). **Lotes 1 a 6 terminados**; sigue el **lote 7 (P-7, validar el código e iniciar sesión)**. VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci`, `resend` y `web/.env.local`), subida en `4283c69`, limpia. Último commit de código: `6495f0d`; CI 48778301245 de `ff017fb` en verde: unitarias 459, E2E 186 + 229 omitidas de capturas. Migración `0002_create_access_code_requests` aplicada en `dev`.
- **Previsualización de la rama:** https://shortapp-git-feature-vs-0-d0089e-jdrodriguez1000-8207s-projects.vercel.app
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta el lote 8).

## Última sesión (2026-12-11, en curso)
- **Lote 6 (P-6, pantalla para escribir el código) terminado:** tester A (`93b71b5`, 22 E2E en rojo, verificadas por el Manager: 22 rojas por `sent-to-email-value`, 75 verdes) → coder (`4ed28c5` feat → `6495f0d` refactor, 100 líneas contra ~140) → CI en verde → 89 capturas (`472579d`; al designer 39, omitidas 50 por hash) → designer C 0/0/0 (`4283c69`). Fila en `metrics-velocidad.md` §2 y evidencia en `para-vegu.md`.
- La pregunta del tester (`SentToEmail` dentro de la tarjeta del formulario) la resolvió el diseño aprobado (F-004 §5.1); pasó como nota al coder.
- Un aviso de memoria baja del equipo detuvo una espera en segundo plano; el usuario dijo "continúa" y se relanzó.

## En curso
- Nada abierto: sin paneles de agentes; las dos carpetas limpias y subidas.

## Próximos pasos (desde tasks.md)
1. **Lote 7 (P-7):** tester trabajo A (`# Lote 7`, plan §3 P-7; copiar L-074, L-075, L-080, L-081, L-037) → verificar 15 puntos y correr sus pruebas → commit en rojo → coder (`# Lote 7 — VS-002`, copiar L-082) → CI. Nivel esperado: **Alto** (servidor, sesión, cookie). Sin pantalla nueva en P-7 → sin capturas salvo que el plan las pida.
2. Prueba del lote 6 en la previsualización (opcional; el usuario decide): pedir código, ver el correo y Cambiar correo.
3. Lotes 8 y 9 de VS-002, luego la revisión de cierre de la slice.

## Bloqueos / pendientes del usuario
- Antes del lote 9: crear en Resend la clave "Full access" (`RESEND_READ_API_KEY`) para H-1 (b) y P-10. Antes de fusionar VS-002: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y otro `AUTH_HASH_SECRET` en Vercel **Production**.
- **Por clasificar con ficha (del coder, lote 4):** (a) Enter antes de cargar el JavaScript envía por GET (`/login?email=…`); (b) botón con rueda repetido en `ShortenForm` y `LoginScreen` → propuesto decidir en el lote 8 (Entrar lo usará); (c) ignorar `web/playwright-report/` en ESLint (L-076).
- **Observación (2 veces):** la base `dev` remota demora: lote 5, un `beforeEach` de TC-072 pasó 30 s limpiando; lote 6, la primera petición real con servidor recién arrancado pasó de 5 s (1 de 4, coder). No se repitió en la CI. Si vuelve, proponer el debugger (`debugging-method`).
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-008, DT-010 a DT-012, DT-014, DT-015, DT-017 a DT-019.

## Por registrar (PV-P2)
- Lección (tester, lote 6): una prueba de "en celular el botón baja debajo" debe usar un contenido que cabría al lado; con uno largo pasa sin la regla.
- Lección (coder, lote 6): en Chromium, un campo con valor que recibe el foco al aparecer ya deja el cursor al final; esa prueba no distingue si la app lo puso (`setSelectionRange` sin prueba que lo proteja).
- Observación (PV-CAP, 2 de 2 lotes): la rueda animada cambia el hash del estado 2 sin cambio visible; candidata a ficha (desactivar animaciones en capturas).
- **Pilotos:** después de cada lote, fila en `metrics-velocidad.md` §2 y evidencia en `_project/para-vegu.md` (D-042).
