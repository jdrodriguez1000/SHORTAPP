# Progreso del proyecto
**Última actualización:** 2026-12-11 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6). **Lotes 1 a 8 terminados**; sigue la **prueba del lote 8 en la previsualización** y el **lote 9 (P-9 bloqueo, P-10 recorrido publicado)**. VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci`, `resend` y `web/.env.local`), subida en `25aaae5`, limpia. Último commit de código: `35b3d4d`; CI 48797554275 en verde: unitarias 567, E2E 203 + 261 omitidas de capturas. La clave temporal ya no existe en la rama (`admin-auth` y `ADMIN_*` de la CI retirados).
- **Previsualización de la rama:** https://shortapp-git-feature-vs-0-d0089e-jdrodriguez1000-8207s-projects.vercel.app (`/admin` ya pide el código por correo).
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta fusionar VS-002).

## Última sesión (2026-12-11)
- **Lote 6 (P-6, pantalla del código):** tester `93b71b5` → coder `4ed28c5`/`6495f0d` (100 líneas) → CI → 89 capturas, designer 0/0/0.
- **Lote 7 (P-7, validar el código y abrir sesión):** tester `3348756` → coder `978a628`/`2194da9`/`c7b9a96` (112 líneas) → CI 48784313970 en verde. Sin pantalla.
- **DBG-003** (demora de la base `dev`, 3 veces): no reproducido; arranque en frío descartado (~0,7 s); probado que `withDb` y `getDb` no tienen límite de conexión. Arreglo A hecho (10 s en `withDb`), B y C → DT-020, DT-021 (D-048). Reporte en `_project/debug/DBG-003/`; carpeta y rama de Neon borradas.
- **Lote 8 (P-8, panel con sesión):** tester `5ff0509` (160 de integración + 94 E2E en rojo; 14 pruebas viejas pasadas a la cookie) → plan §5.4 ajustado (`59128e2`) → coder `ac757d4`/`e532a2a`/`0bbf43a` (193 líneas) → Manager retira la clave temporal (`35b3d4d`) → CI en verde → 96 capturas, designer 0 bloqueantes (`25aaae5`). DT-004, 005, 006, 011 y 015 atendidas en la rama; DT-022 nueva.
- Rama de Neon sobrante `preview/chore/PV-pilotos` borrada (autorizado). Propuesta **PV-BIT** (bitácora contra la auto-compactación) en `para-vegu.md`, para T-018.

## En curso
- Nada abierto: sin paneles de agentes; las dos carpetas limpias y subidas.

## Próximos pasos (desde tasks.md)
1. **T-017 (1):** el usuario prueba en la previsualización: `/admin` → "Entrar al panel" → código del Gmail → panel → acortar → el enlace abre en incógnito. Lista punto por punto con lo esperado.
2. **T-017 (2), lote 9:** tester A (`# Lote 9`, plan §3 P-9 y P-10) → coder (`# Lote 9 — VS-002`) → CI → capturas (estado 6 de F-004) → designer C; P-10 lo corre el Manager con `RESEND_READ_API_KEY` y su rojo de control. Nivel esperado: Alto.
3. **T-017 (3):** revisión de cierre de VS-002 según el nivel real; aceptación y fusión. Luego T-018 (mantenimiento) antes de VS-003.

## Bloqueos / pendientes del usuario
- Antes del lote 9: crear en Resend la clave "Full access" (`RESEND_READ_API_KEY`) para P-10. Antes de fusionar VS-002: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y otro `AUTH_HASH_SECRET` en Vercel **Production**; quitar `ADMIN_USER`/`ADMIN_KEY` de Vercel Preview y de `web/.env.local` (TC-095).
- **Por clasificar con ficha:** (a) Enter antes de cargar el JavaScript envía por GET (`/login?email=…`), del lote 4; (c) `playwright-report/` en ESLint → va a T-018. (b) quedó decidido (D-048, DT-022).
- Mejora futura del designer (lote 8): "Cambiar correo" se ve igual mientras dice "Entrando…" (no responde); el diseño no lo pide y dura < 1 s → propuesta: descartar si el usuario no objeta.
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-003, DT-007, DT-008, DT-010, DT-012, DT-014, DT-017 a DT-022.

## Por registrar (PV-P2)
- Nada: el cierre completo del 2026-12-11 registró D-048, L-083 a L-090, T-017, T-018 y DT-020 a DT-022.
- **Pilotos:** después de cada lote, fila en `metrics-velocidad.md` §2 y evidencia en `_project/para-vegu.md` (D-042).
