# Progreso del proyecto
**Última actualización:** 2026-12-07 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): **lotes 1 a 4 de 8 cerrados** (P-1 a P-5). Sigue el lote 5 (P-6: acortar y guardar).
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`, **subida a GitHub** (último commit `84c5c01`).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-07, tarde)
- Base de datos: la cuenta de Neon del usuario es "Neon × Vercel" (no deja crear proyectos en Neon). El Manager, con Chrome y la aprobación del usuario, creó desde Vercel la base `shortapp` (Free, iad1, sin Better Auth ni Realtime), conectada a Production y Preview con prefijo `DATABASE` y **una rama de Neon por previsualización**; creó a mano la rama `dev` (sin borrado). El usuario pegó la cadena de `dev` en `web/.env.local` de la carpeta de la slice (D-020, reemplaza a D-009).
- Manager: dependencias de P-5 instaladas (D-021; auditoría 0 → 4 moderadas de esbuild vía drizzle-kit = DT-002), `ci.yml` con `postgres:17` y `db:migrate` (`8c06d94`); plan ajustado (`0e5517b`).
- Coder P-5: `91f285f` test → `721662b` feat (`schema.ts`, `client.ts`, `test-db.ts`, `drizzle.config.ts`, migración `0000_create_links`). 58 líneas vs ~65.
- Manager: atajo `@/` de Vitest arreglado con expresión regular (`85bbddb`, L-026); verificación: lint, tipos, 28/28 unitarias, `generate` sin cambios; CI verde (corrida 47868373251: 28 unitarias, migración, 38 E2E, 28 capturas saltadas); preview `shortapp-2u2i34aa5` aplicó la migración; tabla `links` con sus 2 índices únicos en las ramas de preview y `dev` (evidencia en `evidence/lote-4/`).
- T-003 terminada: página de avance `_project/status.html` (colores de Grafito, claro y oscuro, sin desborde a 320 px) y workflow `status-page.yml`; Pages activado con origen GitHub Actions (aprobado por el usuario); publicada y verificada (HTTP 200, corrida 47870526578).

## En curso
- T-002 (VS-001): lote 4 cerrado; lote 5 sin empezar. Ningún pane abierto.

## Próximos pasos (desde tasks.md)
1. **Tester A del lote 5 (P-6)** en la carpeta de la slice: pruebas de aceptación de P-6 (ver plan §3 P-6). Recordarle la prueba propia "Enter en Descripción envía igual que Acortar" para el lote 6 (aprobada 2026-12-07). El atajo `@/` ya funciona en Vitest.
2. Manager: prueba de las pruebas y commit en rojo; luego coder P-6.
3. En cada cierre: actualizar `_project/status.html` (estado, fecha, pendientes) y subirla a `main`; el workflow `status-page.yml` la publica en `https://jdrodriguez1000.github.io/SHORTAPP/`.

## Bloqueos / pendientes del usuario
- Aprobar (o no) que se actualice `orchestrator-playbook` §8: aún dice que la rama `preview` de Neon es fija y se reutiliza; desde D-020 Vercel crea una rama por previsualización (cambio de riesgo Alto: cadena de entrega).
- Opcional: pruebas manuales del lote 3 en la previsualización (Tab, Enter, teclado del celular, sin zoom al tocar, 200 %); el botón Acortar aún no hace nada (llega en P-7).
- `web/.env.local` existe **solo en la carpeta de la slice** (ahora con `ADMIN_USER`, `ADMIN_KEY` y `DATABASE_URL`): copiarlo a la carpeta principal antes de borrar la carpeta de la slice (L-019).
- Bordes que esperan: caracteres invisibles (VS-005); rutas de varios segmentos `/a/b` (VS-006).
- Marcadores aún sin decidir: base de pruebas de los breakers (con D-020, candidata: una rama de Neon por breaker), herramientas del reviewer y del security, capturas del informe final.
- Nota: el despliegue de producción de `main` en Vercel falla ("Root Directory web does not exist") hasta fusionar VS-001: esperado (L-017).
