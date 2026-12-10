# Progreso del proyecto
**Última actualización:** 2026-12-10 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6), **lote 1 de 9 terminado** (P-1, pantalla `/login` sin envío), con la CI en verde. Sigue el lote 2 (P-2, datos, riesgo Alto). VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci` y `web/.env.local`), subida en `e0baced`.
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta el lote 8).

## Última sesión (2026-12-10, tarde)
- Rama y carpeta creadas; repositorio público, Actions sin cobro. DT-009 (`complexity` máx. 10 en ESLint) en `a4147e7`.
- Lote 1: tester A (`LOGIN-1` 16/16 en rojo por 404, 27 daños atrapados, DT-013 en `capture-support.ts`) → `9cbf4b0`; coder P-1 (`d0d5599` test → `19b3e68` feat, +121/−44 líneas, estimado ~120).
- El cierre local falló en 4 pruebas de VS-001 (límite propio de 20 s, también en `main`): DT-016 se adelantó (D-036); tester las pasó a `beforeAll` → `3b06b71`, 275/275 en 2 corridas del Manager.
- Capturas desde la app compilada: 8 nuevas de `/login`; las del formulario de acortar idénticas a VS-001 (mover `TextField` no cambió nada). Cierre `e0baced` (`git rm web/README.md`). CI 48552655674 en verde: 14/14 archivos de unitarias, E2E 105 en verde (140 capturas saltadas).
- La CI no tiene detector de secretos por diseño: gitleaks lo corre el security en la revisión de cierre (D-024).

## En curso
- Nada abierto: sin paneles de agentes; la rama de la slice queda en su carpeta, limpia y subida.

## Próximos pasos (desde tasks.md)
1. **T-012, lote 2 (P-2):** en `P-2` el tester **no** tiene tarea (paso de datos, L-023): lanzar directo al coder en `../SHORTAPP-VS-002` con plan §3 P-2, §5.1, §5.5 y §5.6; él escribe las pruebas primero, genera la migración `create_access_codes_and_sessions` y la aplica a `dev` (`npm run db:migrate`). En paralelo (máx. 2 agentes): **designer trabajo C** con las 8 capturas de `_project/slices/VS-002/evidence/capturas/lote-1/`.
2. Cierre del lote 2: verificar autorrevisión del coder, push, CI en verde y comprobar en la consola de Neon (rama de la previsualización) las tablas `access_codes`, `sessions` y el índice único (captura en `evidence/lote-2/`).
3. Lote 3 (P-3, pedir el código). Antes del lote 4: cuenta de Resend, secretos `AUTH_HASH_SECRET`, H-1 e instalar `resend` 6.43.1 con `npm audit` antes y después. En el paquete del tester del lote 4: reemplazar las 6 pruebas de "Enviar no hace nada" de `login.spec.ts`.
4. T-004 (propuesta VEGU) cuando convenga.

## Bloqueos / pendientes del usuario
- Crear la cuenta de Resend con su Gmail autorizado y una clave "Sending access" (antes del lote 4; no dictarla en el chat).
- Comprobar a mano en producción: acortar un enlace real en `/admin` y abrirlo en incógnito.
- Confirmar en la consola de Neon que la rama `preview/feature/VS-001-acortar-y-abrir` ya no está.
- La carpeta vacía `../SHORTAPP-VS-001-pending-tests` puede borrarse (pedir autorización).
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-008, DT-010 a DT-012, DT-014, DT-015, DT-017.
