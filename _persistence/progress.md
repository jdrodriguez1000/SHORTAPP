# Progreso del proyecto
**Última actualización:** 2026-12-08 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): lotes 1 a 7 de 8 cerrados (P-1 a P-9). Sigue el **lote 8 (P-10, E2E publicada)** y luego la revisión de cierre.
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`, subida hasta `8435dfc`, limpia. Previsualización: https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app (acorta, copia, avisa repetidas y redirige).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-08, tarde)
- Lote 7 (P-8, P-9): tester A (54 de integración + 10 E2E + 24 capturas nuevas; referencia + 81 daños) → rojo verificado y commit `9e451e2` → coder (+100 líneas, estimación ~110) → verificación: 231/231 unitarias (3 corridas), 78/78 E2E → 104 capturas (D-019) → CI verde `9a5f944` (231 unit., 78 E2E, 132 saltadas) → designer C: 56 capturas sin hallazgos → previsualización: 201/409/307 `no-store` (`X-Vercel-Cache: MISS`)/404 → usuario: 4/4 en el portátil. Aceptado.
- Fichas: DT-004 (capturas de botones con el teclado, en `main`); borde "filtro de forma sin prueba" → revisión de cierre; borde "puerto `:443`" → VS-005.
- Evidencia: `evidence/lote-7/cierre.md`. Lecciones L-037 a L-041.

## En curso
- T-002 (VS-001): lote 8 por arrancar; ningún pane abierto.

## Próximos pasos (desde tasks.md)
1. **Tester A del lote 8** (plan §3 P-10): `published-journey.spec.ts` (`JOURNEY-1`). Copiar en el paquete el **texto** de las lecciones (la memoria de la rama está atrasada, L-037). Luego el Manager corre el rojo de control (clave equivocada) y las E2E contra la previsualización (§3 P-10 "Cómo corre"), TC-039 (búsqueda de secretos §7.2) y la lista del celular del usuario (`evidence/lote-8/dispositivo.md`).
2. Revisión de cierre según el nivel de riesgo (Alto: breakers, reviewer con mutación, security); antes, decidir la base de pruebas de los breakers (candidata: una rama de Neon por breaker, D-020).
3. Aceptación del usuario en la previsualización, PR y producción; cierre de la slice (versión, métricas, retrospectiva con la propuesta para L-020, T-004).

## Bloqueos / pendientes del usuario
- Bordes que esperan: caracteres invisibles y puerto `:443` (VS-005); rutas `/a/b` (VS-006); filtro de forma de `openShortLinkHandler` (revisión de cierre).
- Marcadores sin decidir: base de pruebas de los breakers, herramientas del reviewer y del security, capturas del informe final.
- L-020 repetida: su arreglo de origen (guarda o punto de autorrevisión del coder) se propone en la retrospectiva de VS-001.
- Vigilar: el coder vio `npm test` agotar el tiempo en 2 de 6 corridas (PGlite en frío); el Manager 3/3 y la CI verdes. Si reaparece, proponer el debugger (obligatorio a la segunda vez).
- Nota: el despliegue de producción de `main` en Vercel falla ("Root Directory web does not exist") hasta fusionar VS-001: esperado (L-017).
