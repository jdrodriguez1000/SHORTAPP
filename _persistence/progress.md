# Progreso del proyecto
**Última actualización:** 2026-12-08 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): lotes 1 a 6 de 8 cerrados (P-1 a P-7). Sigue el **lote 7 (P-8 y P-9)**.
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`, subida hasta `cc2de7a`, limpia. Previsualización: https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app (`/admin` ya acorta y copia).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-08)
- `orchestrator-playbook` §8 alineada con D-020 (una rama de Neon por previsualización; riesgo Alto aprobado): `170f727` en `main`.
- Lote 5 (P-6, servidor `POST /api/links`): coder → 157/157; CI verde (`7a9e286`). 211 líneas, aceptado.
- Lote 6 (P-7, pantalla): tester A (30 E2E + 80 capturas; referencia + 70 daños 100/100) → coder → 66/66 E2E; capturas tomadas por el Manager (D-019); CI verde (`501e0fb`: 157 unit., 68 E2E, 108 saltadas); designer trabajo C: 72 capturas sin hallazgos; usuario: 5/5 pruebas en el portátil ok. +255 líneas netas, aceptado.
- Evidencia: `evidence/lote-5/cierre.md`, `evidence/lote-6/cierre.md`. Página de avance actualizada.
- Decisión D-022 (walking skeleton mínima → VEGU). Lecciones L-030 a L-036.

## En curso
- T-002 (VS-001): lote 7 por arrancar; ningún pane abierto.

## Próximos pasos (desde tasks.md)
1. **Tester A del lote 7** (P-8 "Sin direcciones repetidas" y P-9 "Abrir la dirección corta"; plan §3, §5.4): incluir (a) la prueba aprobada **foco en Acortar tras un error general enviado con Enter en Descripción** (ficha 2026-12-08, regla 4); (b) su propuesta "nuevo envío tras el aviso de repetida" con el estado 10; (c) capturas del estado 10 **sin el mouse encima** (L-036; si sale gratis, también las de lote 6). Verificar con referencia y daños; commit en rojo solo local.
2. Coder del lote 7 → verificación del Manager → capturas (D-019) → CI → designer (trabajo C).
3. Lote 8 (P-10, E2E publicada) y revisión de cierre según el nivel de riesgo (alto: breakers, reviewer, security).
4. Al cerrar VS-001: T-004 (propuesta VEGU de D-022, con métricas por lote) y métricas de tamaño (lotes 5 y 6 sobre el límite).

## Bloqueos / pendientes del usuario
- Bordes que esperan: caracteres invisibles (VS-005); rutas de varios segmentos `/a/b` (VS-006).
- Marcadores sin decidir: base de pruebas de los breakers (candidata: una rama de Neon por breaker, D-020), herramientas del reviewer y del security, capturas del informe final.
- L-020 se repitió (Edit convierte escapes en el carácter real; coder lote 6): por la regla de `lessons.md`, proponer atajarlo en el origen (guarda o punto de autorrevisión).
- Nota: el despliegue de producción de `main` en Vercel falla ("Root Directory web does not exist") hasta fusionar VS-001: esperado (L-017).
