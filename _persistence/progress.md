# Progreso del proyecto
**Última actualización:** 2026-12-10 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6), **lote 2 de 9 terminado** (P-2, tablas `access_codes` y `sessions` con huella HMAC), con la CI en verde. Sigue el lote 3 (P-3, pedir un código, riesgo Alto). VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci` y `web/.env.local`), subida en `55a9cab`, limpia.
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta el lote 8).

## Última sesión (2026-12-10, tarde 2)
- Designer trabajo C del lote 1 (8 capturas de `/login`): **0 bloqueantes, 0 menores**.
- Coder P-2: `3d3195e` test → `5074b65` feat (sin refactor), 93 líneas de la app (estimado ~100), 290/290 unitarias; migración `0001_create_access_codes_and_sessions` aplicada a `dev`. Autorrevisión verificada con git (puntos 1, 4, 6, 7, 13).
- Reportes `bc3c3df`; CI 48556620372 en verde (17/17 archivos, `db:migrate` ok, E2E 105 en verde, 140 capturas saltadas).
- Previsualización: tablas, columnas e índice único `sessions_token_hash_unique` comprobados por consulta a la rama de Neon `preview/feature/VS-002-entrar-con-codigo` (evidencia de texto en `evidence/lote-2/neon-preview.md`, `55a9cab`, en lugar de captura de consola).
- Hallazgo: las ramas de Neon `preview/*` de ramas ya fusionadas **no** se borraron solas (L-068).

## En curso
- Nada abierto: sin paneles de agentes; la rama de la slice queda en su carpeta, limpia y subida.

## Próximos pasos (desde tasks.md)
1. **T-013, lote 3 (P-3):** tester trabajo A en `../SHORTAPP-VS-002` → `web/tests/acceptance/integration/request-code.test.ts` (plan §3 P-3, §5.1, §5.2, §5.4, §6.3; L-035, L-055, L-029). Sin pantalla nueva: sin capturas, sin designer C. Título de su sección: `# Lote 3`.
2. Verificar los 15 puntos del tester (correr sus pruebas y leer cada rojo) → commit en rojo → coder P-3 (E2E afectada: `shorten-form.spec.ts`, porque `create-link-handler.ts` pasa a importar `json.ts`) → autorrevisión → push → CI en verde.
3. Antes del lote 4: cuenta de Resend, secretos `AUTH_HASH_SECRET`, H-1, instalar `resend` 6.43.1 con `npm audit` antes y después; en el paquete del tester del lote 4, reemplazar las 6 pruebas de "Enviar no hace nada" de `login.spec.ts`.
4. T-004 (propuesta VEGU) cuando convenga.

## Bloqueos / pendientes del usuario
- Crear la cuenta de Resend con su Gmail autorizado y una clave "Sending access" (antes del lote 4; no dictarla en el chat).
- Comprobar a mano en producción: acortar un enlace real en `/admin` y abrirlo en incógnito.
- **Autorizar el borrado** de las ramas de Neon `preview/feature/VS-001-acortar-y-abrir`, `preview/chore/DBG-001-hook-timeout`, `preview/chore/DBG-001-guardas` y `preview/chore/T-008-retrospectiva-agentes` (siguen vivas; L-068). Hay además 4 ramas sin nombre o de prueba de Neon (`""`, `delete`, `delete-rw-endpoint`, `move-rw-endpoint-using-api`) por revisar.
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-008, DT-010 a DT-012, DT-014, DT-015, DT-017.
