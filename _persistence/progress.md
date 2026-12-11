# Progreso del proyecto
**Última actualización:** 2026-12-11 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6). **Lotes 1 a 7 terminados**; sigue el **lote 8 (P-8, panel con sesión y retiro de la clave temporal)**. **DBG-003 en curso** (demora de la base `dev`). VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci`, `resend` y `web/.env.local`), subida en `ff1dec9`, limpia. Último commit de código: `c7b9a96`; CI 48784313970 de `ff1dec9` en verde: unitarias 558, E2E 190 + 229 omitidas de capturas. Migración `0002_create_access_code_requests` aplicada en `dev`.
- **Previsualización de la rama:** https://shortapp-git-feature-vs-0-d0089e-jdrodriguez1000-8207s-projects.vercel.app
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta el lote 8).

## Última sesión (2026-12-11, en curso)
- **Lote 6 (P-6, pantalla para escribir el código) terminado:** tester A (`93b71b5`, 22 E2E en rojo, verificadas por el Manager: 22 rojas por `sent-to-email-value`, 75 verdes) → coder (`4ed28c5` feat → `6495f0d` refactor, 100 líneas contra ~140) → CI en verde → 89 capturas (`472579d`; al designer 39, omitidas 50 por hash) → designer C 0/0/0 (`4283c69`). Fila en `metrics-velocidad.md` §2 y evidencia en `para-vegu.md`.
- La pregunta del tester (`SentToEmail` dentro de la tarjeta del formulario) la resolvió el diseño aprobado (F-004 §5.1); pasó como nota al coder.
- **Lote 7 (P-7) terminado:** tester A (`3348756`: 71 de integración + 4 E2E en rojo, verificadas) → coder (`978a628` test → `2194da9` feat → `c7b9a96` refactor; 112 líneas contra ~145; `export` de `OUTER_BLANKS` y `MIN_SECRET_LENGTH` fuera del mapa, aceptado: evita duplicar) → CI en verde. Cuerpo JSON no objeto → 400 `INVALID_CODE_FORMAT` (sale de §5.1).
- **DBG-003 aprobado por el usuario** (3.ª vez la demora de la base `dev`): carpeta `../SHORTAPP-DBG-003` (detach en `ff1dec9`, `vitest.config.mts` con `tests/debug`), rama de Neon `debug-003`; lanzado 07:41, máx. 45 min. Al terminar: copiar `report.md` y evidencia citada a `main`, borrar carpeta y rama de Neon.
- Un aviso de memoria baja del equipo detuvo una espera en segundo plano; el usuario dijo "continúa" y se relanzó.

## En curso
- Debugger DBG-003 en su panel. Rama de Neon sobrante: `preview/chore/PV-pilotos` (L-068), borrar con autorización.

## Próximos pasos (desde tasks.md)
1. Leer el veredicto de DBG-003, verificar su tabla y su prueba en rojo; según el veredicto, arreglo (Manager si es entorno) y limpieza.
2. **Lote 8 (P-8):** tester A (`# Lote 8`; copiar L-074, L-075, L-080, L-081, L-037) → coder (`# Lote 8 — VS-002`, L-082) → CI → capturas por hash contra `lote-6/` → designer C. Decidir con ficha el botón con rueda repetido (b). Nivel esperado: Alto.
3. Lote 9, luego la revisión de cierre de la slice.

## Bloqueos / pendientes del usuario
- Antes del lote 9: crear en Resend la clave "Full access" (`RESEND_READ_API_KEY`) para H-1 (b) y P-10. Antes de fusionar VS-002: `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y otro `AUTH_HASH_SECRET` en Vercel **Production**.
- **Por clasificar con ficha (del coder, lote 4):** (a) Enter antes de cargar el JavaScript envía por GET (`/login?email=…`); (b) botón con rueda repetido en `ShortenForm` y `LoginScreen` → propuesto decidir en el lote 8 (Entrar lo usará); (c) ignorar `web/playwright-report/` en ESLint (L-076).
- **Observación (3 veces, → DBG-003):** la base `dev` remota demora: lote 5, un `beforeEach` de TC-072 pasó 30 s limpiando; lote 6, la primera petición real con servidor recién arrancado pasó de 5 s (1 de 4, coder). No se repitió en la CI. Si vuelve, proponer el debugger (`debugging-method`).
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-008, DT-010 a DT-012, DT-014, DT-015, DT-017 a DT-019.

## Por registrar (PV-P2)
- Lección (tester, lote 6): una prueba de "en celular el botón baja debajo" debe usar un contenido que cabría al lado; con uno largo pasa sin la regla.
- Lección (coder, lote 6): en Chromium, un campo con valor que recibe el foco al aparecer ya deja el cursor al final; esa prueba no distingue si la app lo puso (`setSelectionRange` sin prueba que lo proteja).
- Lección (coder, lote 7): las carpetas generadas por las pruebas se excluyen también en ESLint (2.ª vez de L-076).
- Lección (tester, lote 7): `--repeat-each=N` + `repeatEachIndex` para correr muchos daños de un E2E en una corrida.
- Observación (PV-CAP, 2 de 2 lotes): la rueda animada cambia el hash del estado 2 sin cambio visible; candidata a ficha (desactivar animaciones en capturas).
- **Pilotos:** después de cada lote, fila en `metrics-velocidad.md` §2 y evidencia en `_project/para-vegu.md` (D-042).
