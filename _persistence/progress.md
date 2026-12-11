# Progreso del proyecto
**Última actualización:** 2026-12-11 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** entre slices. VS-001 y VS-002 terminadas y en producción (`v0.006.000`). En curso **T-018, lote de mantenimiento** (1 de 2 lotes hecho); después VS-003 "Ver mis enlaces".
- **Producción:** https://shortapp-bice.vercel.app — `/admin` pide el código por correo, sesión de 7 días. Sin cambios hoy.
- **Carpetas:** principal (`main`) y `../SHORTAPP-T-018` (rama `chore/T-018-mantenimiento`, subida, con `npm ci` y `web/.env.local`; sin PR todavía).

## Última sesión (2026-12-11, noche)
- **Pilotos de velocidad:** veredictos aprobados (D-051): adoptar PV-P2, PV-P6, PV-P7 (como opción); ajustar PV-CAP. Texto genérico para VEGU en `_project/para-vegu.md`; cifras en `metrics-velocidad.md` §4.
- **T-018:** fichas `change-triage` de los 3 grupos aprobadas, nivel Alto con revisión recortada a security + reviewer (D-052). DT-018 y DT-019 con disparador nuevo; PV-BIT → DT-033.
- **T-018 lote 1 hecho** (rama, CI 48894932355 en verde sobre `6ec4fd3`): ESLint ignora los reportes de Playwright y marca uniones sin espacio (2 casos viejos corregidos); capturas sin animaciones (8 de 8 hashes iguales); planner con pruebas de concurrencia; playbook §2/§3/§4/§8; script `.claude/scripts/env-breakers.sh`; D-037 en `create-link` y `open-link` (D-053). Evidencia: `_project/mant/T-018/evidencia.md`.
- **Suite unitaria intermitente en el portátil:** `main` limpio 0 de 3 en verde, la rama 2 de 3; corte de 15 archivos a la vez sin causa probada → T-020 (debugger propuesto, sin lanzar).

## En curso
- T-018: falta el lote 2 y la revisión. Nada más abierto: sin paneles de agentes.

## Próximos pasos (desde tasks.md)
1. **T-018 lote 2** en `../SHORTAPP-T-018`: escribir en `_project/mant/T-018/criterios.md` los criterios del lote 2; casos nuevos en `.claude/hooks/guards.test.mjs` en rojo primero; luego DT-025 (`!-v`, `!--verbose` en gitleaks + `security-checklist` §2), DT-008 (`!--no-index` en security, reviewer, breaker-code, coder, debugger), DT-007 (opciones de gitleaks, Stryker, Playwright y Vitest; `.env.local` oculto para breaker-user y tester; `settings.json` con `Read` de `.env.local`, `.env.production`, `.env.development`) y DT-024 (`pg-env.setup.ts` lee solo `DATABASE_URL` con `parseEnv`).
2. **Revisión de T-018:** security ∥ reviewer en la carpeta de T-018; PR `chore/T-018-mantenimiento` → `main` con `--body-file`; aceptación del usuario; fusión con `--body-file`; marcar DT y lecciones (nota de T-018 en `tasks.md`).
3. **T-019:** VS-003 "Ver mis enlaces" con el architect; al empezar, ficha de PV-P1A (hasta 3 agentes a la vez).
4. T-020 (debugger, si el usuario lo aprueba) y T-004 (VEGU) cuando haya un hueco.

## Bloqueos / pendientes del usuario
- Opcional: borrar en Resend la clave "Full access" (`RESEND_READ_API_KEY`, ya no se usa) y cambiar el `AUTH_HASH_SECRET` del portátil (SEC-2).
- Comprobar que Neon borró la rama `preview/feature/VS-002-entrar-con-codigo`.
- Sin decidir: "Atrás" después de entrar en la versión publicada (sospecha del breaker-user de VS-002).
- Decidir qué hacer con los 8 "Posibles ajustes" de `temp/my_notes.md` (fuera de git); propuesta del Manager: pasarlos a `para-vegu.md` como propuestas sin probar.

## Por registrar (PV-P2)
- Nada: el cierre del 2026-12-11 (noche) registró D-051 a D-053, L-103 a L-105, T-020 y DT-033.
