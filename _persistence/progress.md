# Progreso del proyecto
**Última actualización:** 2026-12-07 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): **lotes 1, 2 y 3 de 8 cerrados** (P-1 a P-4). Sigue el lote 4 (P-5: lugar donde se guardan los enlaces).
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`, **subida a GitHub** (último commit `9ea4e40`).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-07, noche)
- Tester A lote 3: `shorten-form.spec.ts` (14 E2E: TC-040, estado 3, textos, atributos §5.5, Enter, 5 anchos), `shorten-form-checks.ts`, `shorten-form.captures.spec.ts` (8). `admin-access-later.spec.ts` devuelto y renombrado `admin-access-form.spec.ts` (aprobado por el usuario). Manager: prueba de las pruebas repetida (12 referencias + 69 daños en verde), rojo 15 fallan / 1 pasa justificada. Commit en rojo `608c13f`.
- Coder P-4: `d630c10` feat (`ShortenForm.tsx`, `admin/page.tsx`, textos, estilos). 128 líneas vs ~140.
- Manager: lint, tipos, 25/25 unitarias, 38/38 E2E locales; 8 capturas desde la app compilada (D-019); CI verde (corrida 47857922519: 25 unitarias, 38 E2E, 28 capturas saltadas).
- Designer C lote 3: sin hallazgos (`9ea4e40`).
- Previsualización del último commit: `https://shortapp-8a5zr6b10-jdrodriguez1000-8207s-projects.vercel.app/admin` (`/` 200, `/admin` 401 sin clave, verificado con curl).

## En curso
- T-002 (VS-001): lote 3 cerrado; lote 4 sin empezar. Ningún pane abierto.

## Próximos pasos (desde tasks.md)
1. Usuario: crear Neon (proyecto `shortapp`, ramas `preview` y `dev`) y poner `DATABASE_URL` en Vercel (Preview) y en `web/.env.local` de la carpeta de la slice (el Manager puede guiarlo).
2. Lote 4 (P-5): el Manager instala las dependencias del plan (§3 P-5, con auditoría antes y después) y ajusta `ci.yml` (servicio `postgres:17`, `db:migrate`); luego lanza al **coder** (P-5). **Sin tester A**: P-5 solo tiene prueba del coder (L-023).
3. Tester A del lote 5 (P-6) después del lote 4; recordarle la prueba propia "Enter en Descripción envía igual que Acortar" para el lote 6 (aprobada por el usuario 2026-12-07).
4. Crear `_project/status.html` y publicarla en GitHub Pages (T-003, D-014).

## Bloqueos / pendientes del usuario
- Lote 4: cuenta de Neon (arriba).
- Opcional: pruebas manuales del lote 3 en la previsualización (Tab, Enter, teclado del celular, sin zoom al tocar, 200 %); el botón Acortar aún no hace nada (llega en P-7).
- Opcional: ampliación al 200 % de `/admin` en el portátil sin desplazamiento horizontal.
- `web/.env.local` existe **solo en la carpeta de la slice** (en `main` aún no hay `web/`): copiarlo a la carpeta principal antes de borrar la carpeta de la slice (L-019).
- Bordes que esperan: caracteres invisibles (VS-005); rutas de varios segmentos `/a/b` (VS-006).
- Marcadores aún sin decidir: base de pruebas de los breakers, herramientas del reviewer y del security, capturas del informe final.
- Nota: el despliegue de producción de `main` en Vercel falla ("Root Directory web does not exist") hasta fusionar VS-001: esperado (L-017).
