# Progreso del proyecto
**Última actualización:** 2026-12-11 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6). **Los 9 lotes construidos**; en curso la **revisión de cierre, ronda 1, nivel Alto** (aprobado por el usuario). VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002`, subida en `e536feb`. Último commit de código: `d6bece3`; CI 48827522242 (`c897c2e`) en verde: unitarias 600, E2E 210 + 269 omitidas de capturas.
- **Previsualización:** https://shortapp-git-feature-vs-0-d0089e-jdrodriguez1000-8207s-projects.vercel.app (con bloqueo).
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta fusionar VS-002).

## Última sesión (2026-12-11, tarde)
- Prueba a mano del lote 8: 10 de 10 (`evidence/lote-8/dispositivo.md`).
- **Lote 9:** tester `c7cfbee` (27 integración + 7 E2E en rojo, verificados) → coder `1539651`/`e4629c4`/`d6bece3` (67 líneas, ~85) → capturas por el Manager `c897c2e` → CI en verde → designer C 0 hallazgos (`27dc9cf`).
- **P-10:** JOURNEY-2 contra la previsualización, rojo de control (`RESEND_READ_API_KEY_MISSING`) y verde en 11 s (`160b3f1`). TC-076: 0 en archivos y 220 commits (`12de7b6`). TC-095 nombres: 0.
- Usuario: celular 2a–2d bien; bloqueo 3a–3d bien; **3e (entrar a los 15 min) pendiente**.

## En curso
- **breaker-user** (pane `w65:p7`, carpeta `../SHORTAPP-VS-002-break-uso`, base Neon `break-uso`, puerto 3000) y **breaker-code** (pane `w65:p8`, `../SHORTAPP-VS-002-break-codigo`, base `break-codigo`, solo Vitest), en `12de7b6`. Reporte: sección `# VS-002 ronda 1` en `reports/breaker-*.md` de su carpeta. `.env.local` de cada uno: copia sin claves de Resend y con su base (script del usuario).

## Próximos pasos (desde tasks.md)
1. **T-017:** leer los dos reportes, reproducir, ficha `change-triage` por hallazgo y tabla 9c al usuario; copiar reportes y evidencia a la carpeta de la slice; borrar carpetas y ramas `break-uso`/`break-codigo`.
2. Reviewer ∥ security (nivel Alto) → verificación del Manager (playbook §7) → aceptación en la previsualización ligada a un commit → fusión, `v0.006.000` y cierre de la slice.
3. T-018 (mantenimiento) antes de VS-003.

## Bloqueos / pendientes del usuario
- Confirmar el paso 3e del bloqueo.
- Antes de fusionar: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y otro `AUTH_HASH_SECRET` en Vercel **Production**; quitar `ADMIN_USER`/`ADMIN_KEY` de Vercel Preview y de `web/.env.local` (TC-095).
- **Por clasificar con ficha:** (a) Enter antes de cargar el JavaScript envía por GET (`/login?email=…`), del lote 4; (c) `playwright-report/` en ESLint → T-018. Mejora del designer (lote 8, "Cambiar correo" durante "Entrando…") → propuesta: descartar.
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-003, DT-007, DT-008, DT-010, DT-012, DT-014, DT-017 a DT-022.

## Por registrar (PV-P2)
- **Lección:** el paquete del coder no debe pedirle comandos que su guarda no admite (`CI=true CAPTURES=1 …`): las capturas las corre el Manager (el coder quedó `BLOCKED` por eso en el lote 9).
- **Lección (coder, amplía L-082):** un Edit cuyo texto **viejo** termina en espacio también pierde el espacio; typecheck, lint y pruebas pasan igual: el control es leer el `git diff`.
- **Lección (tester):** para dejar "vacía" una variable desde PowerShell no sirve `""` (la borra y se toma la de `.env.local`); usar un espacio.
- **Lección:** los breakers reciben `.env.local` por un script que corre el usuario con `!` (la regla `Read(.env.*)` bloquea al Manager), sin claves de Resend.
- **Pilotos:** fila del lote 9 en `metrics-velocidad.md` §2 hecha.
