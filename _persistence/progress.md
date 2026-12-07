# Progreso del proyecto
**Última actualización:** 2026-12-07 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): lotes 1 a 4 de 8 cerrados (P-1 a P-5). **Lote 5 (P-6: acortar y guardar) en curso:** pruebas de aceptación escritas y en rojo; falta el coder.
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`. En GitHub está hasta `84c5c01`; el commit en rojo `24f850a` está **solo en local** (se sube al cerrar el lote 5, para no dejar la CI en rojo).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-07, noche)
- Tester A del lote 5: 89 pruebas de integración (`web/tests/acceptance/integration/`: `create-link.test.ts`, `short-code.test.ts` y sus módulos `*-cases.ts`, `create-link-support.ts`) que cubren los 28 TC de P-6. Sin capturas (no hay pantallas) y sin archivo para pasos posteriores.
- Manager verificó: referencia del tester 4/4 (referencia 89/89 verde, versión vacía 0/89, 68 daños en rojo); temporal `zz-reference.temp.test.ts` borrado (búsqueda de restos: 0); rojo real = "Cannot find package" de `create-link-handler` y `short-code` (el esperado); `eslint tests` limpio; `tsc` solo 3 TS2307 por los módulos que faltan. Commit en rojo `24f850a`. Pane del tester cerrado.
- `web/.env.local` copiado de la carpeta de la slice a la principal (`SHORTAPP/web/.env.local`, idéntico, ignorado por git). Pendiente resuelto.
- Lecciones L-028 (una base PGlite por archivo) y L-029 (casos como lista para probar las pruebas).

## En curso
- T-002 (VS-001): lote 5 con las pruebas en rojo; ningún pane abierto.

## Próximos pasos (desde tasks.md)
1. **Coder P-6** en la carpeta de la slice (pane nuevo): construir con TDD `validate-link-input.ts`, `short-code.ts`, `create-link.ts`, `create-link-handler.ts` y `app/api/links/route.ts` (plan §3 P-6, §5.1, §5.4) hasta que las 89 pruebas del tester (`24f850a`) pasen sin tocarlas. Avisarle: es el lote más cercano al límite (~170 de 200 líneas); `typecheck` pasa solo cuando existan los módulos.
2. Manager: verificar el cierre del lote (reporte y autorrevisión del coder; lint, tipos, `npm test`), subir la rama y confirmar la CI en verde.
3. Tester A del lote 6 (P-7, pantalla): incluir la prueba propia aprobada "Enter en Descripción envía igual que Acortar" y el archivo de capturas de todos los estados.
4. En cada cierre: actualizar `_project/status.html` y subirla a `main` (la publica `status-page.yml`).

## Bloqueos / pendientes del usuario
- Aprobar (o no) que se actualice `orchestrator-playbook` §8: aún dice que la rama `preview` de Neon es fija y se reutiliza; desde D-020 Vercel crea una rama por previsualización (cambio de riesgo Alto: cadena de entrega).
- Opcional: pruebas manuales del lote 3 en la previsualización (Tab, Enter, teclado del celular, sin zoom al tocar, 200 %); el botón Acortar aún no hace nada (llega en P-7).
- Bordes que esperan: caracteres invisibles (VS-005); rutas de varios segmentos `/a/b` (VS-006).
- Marcadores aún sin decidir: base de pruebas de los breakers (con D-020, candidata: una rama de Neon por breaker), herramientas del reviewer y del security, capturas del informe final.
- Nota: el despliegue de producción de `main` en Vercel falla ("Root Directory web does not exist") hasta fusionar VS-001: esperado (L-017).
