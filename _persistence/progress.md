# Progreso del proyecto
**Última actualización:** 2026-12-14 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** entre slices. VS-001 y VS-002 en producción (`v0.006.000`). **T-018 (mantenimiento) terminado y fusionado** (PR #8, `bcfddf5`, sin cambio de versión, D-055). **T-021 (mini-lote de guardas, DT-034 a DT-037) también** (PR #9, `6e7604f`, 2026-12-14). Sigue VS-003 "Ver mis enlaces".
- **Producción:** https://shortapp-bice.vercel.app — sin cambios (T-018 no toca la app).
- **Carpetas:** solo la principal (`main`); las de T-018 y T-021 y sus ramas se borraron.

## Última sesión (2026-12-11, noche)
- **T-018 completo:** lote 2 (guardas: DT-025, DT-008, DT-007, DT-024) y ronda 2 (git sin rutas de fuera, gitleaks sin `--log-level`, knip sin arreglos, `.env*` negados en todo el disco con `//**/`, `env-breakers.sh` con prueba automática). La guarda de comandos revisa solo lo agregado tras el permiso (D-054). Revisión security ∥ reviewer en 2 rondas: al final 0 Crítica/Alta y 0 Bloqueantes; mutación de `tests/pg-env.ts` 8/8. CI en verde sobre `593fa10`. Criterios, evidencia, fichas y reportes en `_project/mant/T-018/`.
- **Deuda nueva** (D-055): DT-034 a DT-037 (antes de lanzar agentes en VS-003; la más importante DT-034, `git add -f` del coder) y DT-038, DT-039 (próximo mantenimiento). DT-007/008/024/025 atendidas; L-093/094/096/098 promovidas.
- `npm test` pasó completo 3 de 3 veces en la sesión (sin el corte de T-020).
- **VEGU (sin llevar todavía, decisión del usuario):** `_project/para-vegu.md` reúne todo lo que debe ir al molde: pilotos con evidencia cerrada (PV-P6 confirmado, ajuste de PV-CAP aplicado), las 57 marcas `→ VEGU` agrupadas por destino con texto genérico, T-004 y los 8 ajustes de `temp/my_notes.md` como propuestas sin probar (`8224d24`).

## En curso
- Nada abierto: sin paneles de agentes, sin ramas.

## Próximos pasos (desde tasks.md)
1. **T-019 — VS-003 "Ver mis enlaces":** lanzar al architect en la carpeta principal (fila de `roadmap.md`; llevar DT-017, BRK-U-3/4/5, Enter sin JavaScript en `/login`, sesión que vence al acortar, `/login` con sesión vigente). Al empezar, ficha de PV-P1A (hasta 3 agentes a la vez).
2. Mini-lote de guardas (T-021): hecho el 2026-12-14; ya no hay nada que atender antes de lanzar al coder o a los revisores.
3. T-020 (debugger, si el usuario lo aprueba) y T-004 (VEGU) cuando haya un hueco.

## Bloqueos / pendientes del usuario
- Opcional: borrar en Resend la clave "Full access" (`RESEND_READ_API_KEY`) y cambiar el `AUTH_HASH_SECRET` del portátil (SEC-2 de VS-002).
- Comprobar que Neon borró la rama `preview/feature/VS-002-entrar-con-codigo`.
- Sin decidir: "Atrás" después de entrar en la versión publicada (breaker-user de VS-002).
- Llevar a VEGU lo reunido en `_project/para-vegu.md` cuando el usuario lo decida (2026-12-11: "aún no"); ya incluye los 8 "Posibles ajustes" de `temp/my_notes.md` como propuestas sin probar.

## Por registrar (PV-P2)
- **Tarea:** T-021 terminada (mini-lote DT-034 a DT-037; `_project/mant/T-021/`): subir `Último ID usado` a T-021 y quitar de la nota de T-019 el mini-lote previo.
- **Decisión:** T-021 fusionado sin cambio de versión; nivel Alto con revisión recortada a solo security; SEC-1 a SEC-3 corregidos en el mismo PR (en `git diff` solo se nombra `.env.example`; `git commit` sin `-t`; `git switch` sin descartar cambios); SEC-4 descartado con prueba. → VEGU
- **Lección:** "git protege los archivos ignorados" solo vale para `git add`; y "git aborta" se prueba también con las demás opciones permitidas (el Manager lo dio por seguro en los criterios y security lo corrigió). → VEGU
- **Lección:** al extender una regla a otro comando se revisan sus supuestos (`-m` es mensaje en `git commit` y `--merge` en `git switch`). → VEGU
