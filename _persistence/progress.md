# Progreso del proyecto
**Última actualización:** 2026-12-10 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6). **Lotes 1 a 4 terminados**; sigue el **lote 5 (P-5, límite de envíos)**. VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci`, `resend` y `web/.env.local` con `RESEND_API_KEY`, `AUTHORIZED_EMAIL` y `AUTH_HASH_SECRET`), subida en `8c7abb7`, limpia. Último commit de código: `9a4eca7` (CI 48604458986 en verde: unitarias 424, E2E 135 + 181 omitidas de capturas).
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta el lote 8).

## Última sesión (2026-12-10, tarde)
- **DBG-002 (página de avance):** debugger → causa probable: `deploy-pages` consulta la lista de artefactos antes de que GitHub la actualice (6 de 19 fallos, 4 seguidos; relanzar ya no servía). Arreglo: dos jobs (`subir` → `publicar`), security sin Críticas ni Altas, PR #5 fusionado (`17fc9ad`, D-040). Primera publicación en verde (48590021182). SEC-1 y SEC-2 → DT-018 y DT-019.
- **Lote 4 (P-4) terminado:** tester (30 pruebas nuevas, 35 en rojo verificadas por el Manager) → P1 `||=` en Playwright y P2 foco con Enter (D-041) → coder (166 líneas; `b589bb8` test → `0f39e59` feat) → CI en verde → **el usuario recibió el código en Recibidos** desde la previsualización y con otro correo no llegó nada (`evidence/lote-4/dispositivo.md`) → TC-076 0/0 (`evidence/lote-4/tc076.md`) → 41 capturas del Manager → designer C: 0 hallazgos.
- Lecciones L-073 a L-078; decisiones D-040 y D-041.

## En curso
- Nada abierto: sin paneles de agentes; la rama queda limpia y subida.

## Próximos pasos (desde tasks.md)
1. **Página de avance:** confirmar que la publicación de este cierre sale en verde (D-040 es "probable"; llevar la cuenta). Si falla, el veredicto cae y se vuelve a investigar.
2. **T-015, lote 5 (P-5, límite de envíos):** tester trabajo A en `../SHORTAPP-VS-002` (`# Lote 5`, plan §3 P-5; vaciar también `access_code_requests`) → verificar 15 puntos y correr sus pruebas → commit en rojo → coder → CI → capturas → designer C.
3. Lotes 6 a 9 de VS-002 (plan), luego la revisión de cierre de la slice.
4. T-004 (propuesta VEGU) cuando convenga.

## Bloqueos / pendientes del usuario
- **Opcional:** en resend.com → Emails, confirmar que el 2026-12-10 solo salieron los correos pedidos a su Gmail y ninguno al correo inventado (la clave de la app no puede leer ese registro).
- Comprobar a mano en producción: acortar un enlace real en `/admin` y abrirlo en incógnito.
- **Autorizar el borrado** de las ramas de Neon `preview/feature/VS-001-acortar-y-abrir`, `preview/chore/DBG-001-hook-timeout`, `preview/chore/DBG-001-guardas` y `preview/chore/T-008-retrospectiva-agentes` (L-068), y revisar 4 ramas sin nombre o de prueba (`""`, `delete`, `delete-rw-endpoint`, `move-rw-endpoint-using-api`). Nueva: `preview/chore/DBG-002-pages-dos-jobs` (comprobar si la creó Vercel).
- Antes del lote 9: crear en Resend la clave "Full access" (`RESEND_READ_API_KEY`) para H-1 (b) y P-10. Antes de fusionar VS-002: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y otro `AUTH_HASH_SECRET` en Vercel **Production**.
- **Por clasificar con ficha (del coder, lote 4):** (a) Enter antes de que cargue el JavaScript envía el formulario por GET y deja el correo en la dirección (`/login?email=…`), viene de P-1, sin probar; (b) botón con rueda repetido en `ShortenForm` y `LoginScreen` (decidir en P-6/P-8); (c) ignorar `web/playwright-report/` en ESLint (L-076).
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-008, DT-010 a DT-012, DT-014, DT-015, DT-017 a DT-019.
