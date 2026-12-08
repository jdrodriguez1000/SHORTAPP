# Lote 8 (P-10) — corridas contra la previsualización y TC-039

**Fecha:** 2026-12-08 · **Commit:** `a01b87f` · **Previsualización:** https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app (Vercel: success para `a01b87f`)

## Verificación 7a del Manager (trabajo A del tester)
- `zz-journey.temp.spec.ts` (prueba de las pruebas): **10 passed**, 9 líneas `RAZON:` (3 controles de clave, sin clave, portapapeles ×2, redirección ×2, sin `Authorization`). Temporal borrado: `zz-` en `web/tests` = 0.
- Local: `published-journey.spec.ts` + `open-link.spec.ts` → **5 passed**. `tsc --noEmit` y `eslint tests` limpios.
- Ningún valor real de usuario, clave ni base en los archivos del tester ni en las salidas.

## CI del commit
- Corrida 48156668727 (`a01b87f`): verde. Unitarias **231/231** (igual que el lote 7: el lote no trae código) · E2E **79 passed**, 132 saltadas (lote 7: 78 y 132; +1 = JOURNEY-1).

## Rojo de control (plan §3 P-10)
- `BASE_URL=<previsualización> ADMIN_KEY=<clave inventada> npx playwright test tests/acceptance/e2e/published-journey.spec.ts`
- Resultado: **1 failed** en el paso 2: `JOURNEY-1, entrada al panel … Expected: 200 / Received: 401`. No por tiempo de espera. Salida: `control-401-preview.txt`.

## E2E completa contra la previsualización
- `BASE_URL=<previsualización> npx playwright test tests/acceptance/e2e` (usuario y clave del entorno local = los de Vercel, T-006)
- Resultado: **79 passed, 132 skipped** (2,9 min). Las capturas, incluida `home.captures.spec.ts`, salieron saltadas: la carpeta quedó sin cambios. Salida: `e2e-preview.txt`.

## TC-039 (plan §7.2)
- 3 valores reales (`ADMIN_USER`, `ADMIN_KEY`, `DATABASE_URL`) en un archivo temporal fuera del repositorio, sin mostrarlos.
- `git grep -n -F -f` sobre la carpeta: **0 resultados** (código 1). Sobre todo el historial (78 commits, `git rev-list --all`): **0 resultados**. Archivo temporal borrado.
- Límite: la clave anterior a T-006 ya no está en ningún archivo local, así que no se buscó. Ningún archivo del repositorio la tuvo nunca (D-005: solo variables de entorno).

## Pendiente
- Lista del dispositivo real (`dispositivo.md`), que llena el usuario.
