# Progreso del proyecto
**Última actualización:** 2026-12-09 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace": construcción terminada (8 de 8 lotes). **Revisión de cierre (nivel Alto): rondas 1 y 2 hechas**, sin bloqueantes abiertos; falta una decisión del usuario sobre REV-11/REV-12, luego la etapa 12 (verificación del Manager).
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`, subida hasta `a996feb`, limpia. Último código: `61d9f74` (CI `48315574018` verde: 271/271 unitarias, 89 E2E passed / 132 skipped). Previsualización: https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-09)
- **Ronda 1 (D-025):** plan actualizado; tester A (E2E BRK-U-1, BRK-U-2, rojo verificado `1d7c3a8`); coder R1-1 a R1-3 (+11/−11). Capturas repetidas: sin cambios en estados aprobados (designer C y tester B saltados).
- **Reviewer ∥ security, ronda 1:** 3 bloqueantes (REV-1 regresión de R1-1 con tildes → 500; REV-2 prueba que no prueba; REV-3 marca fuera de `texts.ts`), 3 mutantes "Sería bloqueante", SEC-1 clickjacking; el resto a deuda **DT-006 a DT-015** (en `main`, `46bce58`). Todo reproducido por el Manager.
- **Ronda 2 (D-026):** `decodeURI` en la normalizada, 4 encabezados de seguridad en `next.config.ts`, pruebas faltantes, `texts.brand`. Reviewer y security ronda 2: 0 bloqueantes, 0 Crítica/Alta, mutación 97,17 %.
- **Fallo repetido:** `npm test` local agota tiempos de PGlite → **debugger después de VS-001** (D-027, T-007); mientras, `npx vitest run --maxWorkers=2`.
- A-010: clave temporal de 15–18 caracteres aleatorios (confirmada por el usuario).

## En curso
- T-002 (VS-001): revisión de cierre terminada salvo REV-11/REV-12 → etapa 12.

## Próximos pasos (desde tasks.md)
1. **Decisión del usuario** sobre REV-11 (400 `ñ` en el usuario de la dirección → 500) y REV-12 (`/a%252Fb` da 409 falso frente a `/a%2Fb`), con ficha en `reports/clasificacion-9c.md` (sección "Ronda 2 — resultado"): **recomendado bordes que esperan → VS-005**; alternativa: ronda 3 (la última) con el arreglo del reviewer. En cualquier caso, **corregir el ejemplo falso del plan §5.1.2** (`/%2541` = `/%41`; L-057) en la rama.
2. **Etapa 12, verificación del Manager** (manual §7) sobre la rama: CI del commit de la preview, trazabilidad TC, TDD visible, alcance, secretos (`git grep -F -f`), DoD de F-001 y F-002. Mirar en la previsualización los 4 encabezados del 401 de `/admin` (pedido del security).
3. **Aceptación del usuario** en la previsualización (commit exacto) + borrador del mensaje de fusión → PR → producción → cierre de la slice (versión, métricas, retrospectiva, T-004), luego T-007 (debugger).

## Bloqueos / pendientes del usuario
- La decisión de REV-11/REV-12 (arriba).
- Al terminar la etapa 12: aceptación en la previsualización y del mensaje de fusión.
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4 → VS-005. Deuda: DT-005 a DT-015.
- Nota: el despliegue de producción de `main` en Vercel falla ("Root Directory web does not exist") hasta fusionar VS-001: esperado (L-017).
