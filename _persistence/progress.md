# Progreso del proyecto
**Última actualización:** 2026-12-11 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** entre slices. VS-001 y VS-002 en producción (`v0.006.000`). **T-018 (mantenimiento): lotes 1 y 2 hechos**, CI en verde; falta la revisión. Después VS-003 "Ver mis enlaces".
- **Producción:** https://shortapp-bice.vercel.app — sin cambios hoy.
- **Carpetas:** principal (`main`) y `../SHORTAPP-T-018` (rama `chore/T-018-mantenimiento`, subida en `a1e685e`; sin PR todavía).

## Última sesión (2026-12-11, noche — checkpoint)
- **T-018 lote 2 hecho** (CI 48899688764 en verde sobre `63fb508`): la guarda de comandos revisa solo lo agregado después del permiso; DT-025 (gitleaks sin `-v`), DT-008 (`--no-index` en 5 agentes), DT-007 (opciones de Stryker, ESLint, knip, jscpd, Playwright y Vitest; breaker-user y tester sin `.env.local`; `settings.json`), DT-024 (`tests/pg-env.ts` con `parseEnv`). Portátil: guardas 18/18, lint, tipos, `npm test` 603/603 (1 corrida), `test:pg` 19/19. Criterios CA-10 a CA-18 y evidencia en `_project/mant/T-018/`.

## En curso
- T-018: falta la revisión (security ∥ reviewer), PR y aceptación. Sin paneles de agentes abiertos.

## Próximos pasos (desde tasks.md)
1. **Revisión de T-018:** leer el playbook; security ∥ reviewer en `../SHORTAPP-T-018` (nivel Alto recortado, D-052); PR `chore/T-018-mantenimiento` → `main` con `--body-file`; aceptación del usuario; fusión con `--body-file`; marcar DT-007/008/024/025 `Atendida` y L-093, L-096, L-098, L-094 `Promovida`.
2. **T-019:** VS-003 "Ver mis enlaces" con el architect; ficha de PV-P1A.
3. T-020 (debugger, si el usuario lo aprueba) y T-004 (VEGU) cuando haya un hueco.

## Bloqueos / pendientes del usuario
- Opcional: borrar en Resend la clave "Full access" (`RESEND_READ_API_KEY`) y cambiar el `AUTH_HASH_SECRET` del portátil (SEC-2).
- Comprobar que Neon borró la rama `preview/feature/VS-002-entrar-con-codigo`.
- Sin decidir: "Atrás" después de entrar en la versión publicada (breaker-user de VS-002).
- Decidir qué hacer con los 8 "Posibles ajustes" de `temp/my_notes.md` (propuesta: pasarlos a `para-vegu.md`).

## Por registrar (PV-P2)
- **Decisión (D-054 propuesta):** T-018 lote 2: `guard-bash-allowlist.mjs` revisa las opciones prohibidas solo en lo que sigue al permiso más largo que coincide (reemplaza la propuesta del security de "token terminado en `=`", que no cubría jscpd `--reporters`); el tester conserva `--reporter` (lo usa; mismo riesgo de fondo aceptado), los breakers no. → VEGU
- **Lección (propuesta):** una prueba que depende de un archivo local de secretos (`.env.local`) puede pasar antes del arreglo porque la copia de esa carpeta no trae las claves; probar con un archivo inventado. Categoría Pruebas.
- **Lección (propuesta):** la propuesta de corrección de un agente revisor se verifica contra el mecanismo real antes de aplicarla (el arreglo de jscpd de SEC-4 no funcionaba: las guardas aceptan opciones agregadas al final). Categoría Herramienta y guardas. → VEGU
