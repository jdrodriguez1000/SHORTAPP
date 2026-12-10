# Progreso del proyecto
**Última actualización:** 2026-12-10 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6). Lote 3 terminado; **lote 4 (P-4, el código llega al Gmail) con la preparación hecha**, falta construirlo (tester → coder). VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci`, `resend` instalado y `web/.env.local` con `RESEND_API_KEY`, `AUTHORIZED_EMAIL` y `AUTH_HASH_SECRET`), subida en `d47a2f5`, limpia.
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta el lote 8).

## Última sesión (2026-12-10, noche — dos partes)
- **Lote 3 cerrado:** P-3 (pedir un código) con 83 pruebas de aceptación; D-038 (3 reglas de §5.4); D-037 (una base de PGlite por `beforeAll`, debugger no usado por decisión del usuario). CI 48571775156 en verde.
- **Preparación del lote 4** (plan §2.4 y §2.5):
  - El usuario ya tenía cuenta de Resend con su Gmail: creó la clave "Sending access" y cargó `RESEND_API_KEY` y `AUTHORIZED_EMAIL` en Vercel **Preview** y en `web/.env.local`.
  - `AUTH_HASH_SECRET`: el de Preview lo cargó el Manager con `vercel env add --sensitive` sin mostrarlo; el del portátil lo agregó el usuario con un comando `!` (L-072).
  - `resend` 6.43.1 (`npm audit` igual antes y después: 4 moderadas, DT-002), `ci.yml` con valores de prueba y `playwright.config.ts` §5.8 → `034e7ca`, CI 48580490956 en verde (E2E 105).
  - **H-1 (a)** (D-039, `evidence/lote-4/h1.md`): el correo llegó a **Recibidos** con remitente **ShortApp** y el código en su propia línea; otro correo → 403 `validation_error`. H-1 (b) → antes del lote 9.

## En curso
- Nada abierto: sin paneles de agentes; la rama queda limpia y subida.

## Próximos pasos (desde tasks.md)
1. **Página de avance sin publicar (3 fallos seguidos):** el workflow "Página de avance" falló en `ccc0e12` (2 intentos) y en `02e3052`, siempre en `deploy-pages` con "No artifacts named github-pages were found" (githubstatus.com: todo operativo; antes había fallado en `8286676` y luego salió bien). Cumple el disparador (b)/(d) de `debugging-method`: **proponer el debugger** al iniciar. La página publicada sigue mostrando el lote 2.
2. **T-014, lote 4:** tester trabajo A en `../SHORTAPP-VS-002` → `web/tests/acceptance/e2e/request-code.spec.ts` (plan §3 P-4) + reemplazar las 6 pruebas de "Enviar no hace nada" de `login.spec.ts` + capturas de los estados que toca. Título `# Lote 4`. Comprobar las rutas del paquete con `git ls-files` (L-070).
3. Verificar 15 puntos → commit en rojo → coder P-4 (E2E afectadas: `login.spec.ts`, `shorten-form.spec.ts`) → autorrevisión → push → CI → TC-076 → el usuario pide un código desde la previsualización y lo recibe → designer C.
4. T-004 (propuesta VEGU) cuando convenga.

## Bloqueos / pendientes del usuario
- Comprobar a mano en producción: acortar un enlace real en `/admin` y abrirlo en incógnito.
- **Autorizar el borrado** de las ramas de Neon `preview/feature/VS-001-acortar-y-abrir`, `preview/chore/DBG-001-hook-timeout`, `preview/chore/DBG-001-guardas` y `preview/chore/T-008-retrospectiva-agentes` (L-068). Hay además 4 ramas sin nombre o de prueba (`""`, `delete`, `delete-rw-endpoint`, `move-rw-endpoint-using-api`) por revisar.
- Antes del lote 9: crear en Resend la clave "Full access" (`RESEND_READ_API_KEY`) para H-1 (b) y P-10. Antes de fusionar VS-002: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y otro `AUTH_HASH_SECRET` en Vercel **Production**.
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-008, DT-010 a DT-012, DT-014, DT-015, DT-017.
