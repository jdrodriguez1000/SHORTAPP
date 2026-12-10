# Progreso del proyecto
**Última actualización:** 2026-12-10 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6). **Lotes 1 a 4 terminados**; sigue el **lote 5 (P-5, límite de envíos)**. VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci`, `resend` y `web/.env.local` con `RESEND_API_KEY`, `AUTHORIZED_EMAIL` y `AUTH_HASH_SECRET`), subida en `8c7abb7`, limpia. Último commit de código: `9a4eca7` (CI 48604458986 en verde: unitarias 424, E2E 135 + 181 omitidas de capturas).
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta el lote 8).

## Última sesión (2026-12-10, cierre del día)
- **Análisis de velocidad (2x → 5x) para VEGU:** sin cambios al proceso de ShortApp. Datos de la semana: 136 commits, ~60 % memoria y documentos (54 `docs` + 27 cierres) frente a 17 `feat` y 18 `test`; de ~2 lotes por día (VS-001) a 4 (VS-002). Freno: el costo fijo de cada lote y que todo va en fila.
- **`my_notes.md`** en la raíz: 8 propuestas (P1 a P8) para que el usuario las lleve a la sesión de VEGU. **Fuera de git** a pedido del usuario (`/my_notes.md` en `.gitignore`); solo existe en este equipo.
- **Página de avance:** las 3 publicaciones desde D-040 salieron en verde (48590021182, 48607714384, 48609479031).
- Sesión anterior del mismo día: DBG-002 (PR #5, D-040) y lote 4 terminado (el código llega al Gmail); lecciones L-073 a L-078, D-041.

## En curso
- Nada abierto: sin paneles de agentes; la rama queda limpia y subida.

## Próximos pasos (desde tasks.md)
1. **Página de avance:** seguir la cuenta de D-040 (3 de 3 en verde). Si una falla, el veredicto cae y se vuelve a investigar.
2. **T-015, lote 5 (P-5, límite de envíos):** tester trabajo A en `../SHORTAPP-VS-002` (`# Lote 5`, plan §3 P-5; vaciar también `access_code_requests`) → verificar 15 puntos y correr sus pruebas → commit en rojo → coder → CI → capturas → designer C.
3. Lotes 6 a 9 de VS-002 (plan), luego la revisión de cierre de la slice.
4. T-004 (propuesta VEGU) cuando convenga; el usuario lleva aparte `my_notes.md` (velocidad 2x → 5x) a VEGU.

## Bloqueos / pendientes del usuario
- **Hecho el 2026-12-10:** borradas en Neon (autorizado por el usuario) las 5 ramas de previsualización de PR ya fusionados (VS-001, T-008, DBG-001 ×2, DBG-002); quedan `main`, `dev` y `preview/feature/VS-002-entrar-con-codigo`. Las 4 "ramas raras" no existían. Prueba manual en producción: el usuario ya la había hecho. Panel de Resend: no hace falta (su prueba ya lo cubrió).
- Antes del lote 9: crear en Resend la clave "Full access" (`RESEND_READ_API_KEY`) para H-1 (b) y P-10. Antes de fusionar VS-002: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y otro `AUTH_HASH_SECRET` en Vercel **Production**.
- **Por clasificar con ficha (del coder, lote 4):** (a) Enter antes de que cargue el JavaScript envía el formulario por GET y deja el correo en la dirección (`/login?email=…`), viene de P-1, sin probar; (b) botón con rueda repetido en `ShortenForm` y `LoginScreen` (decidir en P-6/P-8); (c) ignorar `web/playwright-report/` en ESLint (L-076).
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-008, DT-010 a DT-012, DT-014, DT-015, DT-017 a DT-019.
