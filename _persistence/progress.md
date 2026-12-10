# Progreso del proyecto
**Última actualización:** 2026-12-10 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6), **lote 3 de 9 terminado** (P-3, pedir un código), con la CI en verde. Sigue el lote 4 (P-4, el código llega al Gmail, riesgo Alto, ~165 líneas: el lote más cerca del límite). VS-001 en producción (`v0.005.000`).
- **Rama y carpeta:** `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (con `npm ci` y `web/.env.local`), subida en `18305b9`, limpia.
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta el lote 8).

## Última sesión (2026-12-10, noche)
- Tester trabajo A: 78 casos de `request-code.test.ts`. 3 preguntas aprobadas por el usuario con ficha (D-038, plan §5.4 en `d749641`) → 83 casos. Manager: rojo verificado con función vacía temporal (83/83 por la razón correcta); commit en rojo `41385e9`.
- Coder P-3: `6343e53` test → `681284e` feat → `2c47a32` refactor; 115 líneas (estimado ~130).
- Fallo sin explicar: `beforeAll` con 3 bases PGlite > 60 s en 2 de 3 `npm test` (2.º del tipo DBG-001). Debugger propuesto; el usuario eligió el arreglo directo (D-037): una base por `beforeAll` (`d4ea81a`). Manager: 3 de 3 `npm test` en verde (416/416).
- CI 48571775156 en verde sobre `ed8fd70` (21 archivos, 416/416; E2E 105). Notas del lote en `reports/clasificacion-9c.md` (`18305b9`).

## En curso
- Nada abierto: paneles de agentes cerrados; la rama de la slice queda en su carpeta, limpia y subida.

## Próximos pasos (desde tasks.md)
1. **T-014, preparación del lote 4 (plan §2.4 y §2.5):** el usuario crea la cuenta de Resend (Gmail autorizado, clave "Sending access") y genera los 3 `AUTH_HASH_SECRET` guiado por el Manager; guarda en Vercel **Preview** `AUTHORIZED_EMAIL`, `RESEND_API_KEY` y su `AUTH_HASH_SECRET`. El Manager: H-1 (§9, R-3); `npm view resend version` y, con la versión aprobada (D-035: 6.43.1), `npm audit` → `npm install` → `npm audit`; variables de prueba en `ci.yml` (§2.3); `playwright.config.ts` según §5.8; las 3 variables en `web/.env.local` de la carpeta de la slice, sin mostrarlas.
2. Tester trabajo A del lote 4: `web/tests/acceptance/e2e/request-code.spec.ts` (plan §3 P-4) + reemplazar las 6 pruebas de "Enviar no hace nada" de `login.spec.ts` + capturas (toca pantalla). Título `# Lote 4`.
3. Verificar 15 puntos → commit en rojo → coder P-4 → autorrevisión → push → CI → el usuario pide un código desde la previsualización y lo recibe; designer C de las capturas.
4. T-004 (propuesta VEGU) cuando convenga.

## Bloqueos / pendientes del usuario
- **Página de avance sin publicar:** el workflow "Página de avance" falló 2 de 2 sobre `ccc0e12` (`deploy-pages`: "No artifacts named github-pages were found"; ya había fallado igual en `8286676` y luego salió bien); githubstatus.com, todo operativo. Al iniciar: `gh workflow run "Página de avance"` una vez; si falla de nuevo, es disparador (d) de `debugging-method` (proponer el debugger). La página publicada sigue mostrando el lote 2.
- Crear la cuenta de Resend y su clave "Sending access" (antes del lote 4; no dictarla en el chat).
- Comprobar a mano en producción: acortar un enlace real en `/admin` y abrirlo en incógnito.
- **Autorizar el borrado** de las ramas de Neon `preview/feature/VS-001-acortar-y-abrir`, `preview/chore/DBG-001-hook-timeout`, `preview/chore/DBG-001-guardas` y `preview/chore/T-008-retrospectiva-agentes` (L-068). Hay además 4 ramas sin nombre o de prueba (`""`, `delete`, `delete-rw-endpoint`, `move-rw-endpoint-using-api`) por revisar.
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda abierta: DT-001 a DT-008, DT-010 a DT-012, DT-014, DT-015, DT-017.
