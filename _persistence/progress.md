# Progreso del proyecto
**Última actualización:** 2026-12-07 · **Versión del producto:** 0.004.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** slice 1 de 6, **VS-001** "Acortar y abrir un enlace" (walking skeleton): **lotes 1 y 2 de 8 cerrados** (P-1, P-2, P-3). Sigue el lote 3 (P-4: formulario para acortar).
- **Carpeta de la slice:** `C:\Users\USUARIO\Documents\PROYECTOS\SHORTAPP-VS-001`, rama `feature/VS-001-acortar-y-abrir`, **subida a GitHub** (último commit `4b80a30`).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-07, tarde)
- Designer C lote 1: sin bloqueantes; 2 mejoras de proceso aprobadas por el usuario (D-019: capturas desde la app compilada y en 1366/1024/640/320).
- Tester A lote 2: `admin-access.spec.ts` (20 E2E, TC-005/TC-006) + `admin-access.captures.spec.ts` (16). Rojo verificado por el Manager (20 fallan por 404). Commits `5baa824` (rojo) y `ce0baae` (variables de prueba en la CI).
- Coder P-3: `9968147` test → `4c8e87c` feat (`isAuthorized`) → `862e1d4` feat (`proxy.ts`, panel, "Acceso restringido", textos, estilos). 144 líneas vs ~120.
- Manager: lint, tipos, 25/25 unitarias, 22/22 E2E locales; 16 capturas; búsqueda de secretos §7.2 = 0 (árbol e historial); CI verde (corrida 47843850432); previsualización con curl (401 sin clave, 200 con la clave real, título y `lang` correctos).
- Usuario: creó `ADMIN_USER` y `ADMIN_KEY` en Vercel (Production y Preview) y en `web/.env.local` **de la carpeta de la slice**; confirmó en portátil y celular los 4 puntos (`evidence/lote-2/previsualizacion.md`).
- Designer C lote 2: 16 capturas sin hallazgos (`4b80a30`).

## En curso
- T-002 (VS-001): lote 2 cerrado; lote 3 sin empezar. Ningún pane abierto.

## Próximos pasos (desde tasks.md)
1. Devolver `../SHORTAPP-VS-001-pending-tests/lote-3/admin-access-later.spec.ts` a `web/tests/acceptance/e2e/` y lanzar al **tester, trabajo A del lote 3** (`shorten-form.spec.ts`, P-4, con capturas del estado 3 según D-019).
2. Commit en rojo `test(acceptance)` y lanzar al **coder** (lote 3, P-4); el Manager corre las capturas (D-019) y sube la rama.
3. Designer C del lote 3 en paralelo con el tester A del lote 4.
4. Crear `_project/status.html` y publicarla en GitHub Pages (T-003, D-014).

## Bloqueos / pendientes del usuario
- Lote 4: crear cuenta Neon Free, proyecto `shortapp` y ramas `preview` y `dev`.
- Opcional: ampliación al 200 % (Ctrl +) de `/admin` en el portátil sin desplazamiento horizontal.
- `web/.env.local` existe **solo en la carpeta de la slice** (en `main` aún no hay `web/`): copiarlo a la carpeta principal antes de borrar la carpeta de la slice (L-019).
- Bordes que esperan: caracteres invisibles (VS-005); rutas de varios segmentos `/a/b` (VS-006).
- Marcadores aún sin decidir: base de pruebas de los breakers, herramientas del reviewer y del security, capturas del informe final.
- Nota: el despliegue de producción de `main` en Vercel falla ("Root Directory web does not exist") hasta fusionar VS-001: esperado (L-017).
