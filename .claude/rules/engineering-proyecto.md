# Principios de ingeniería — cómo se aplican en este proyecto

> Complementa `engineering.md` (genérico de VEGU, no se edita aquí). Si algo de abajo choca con el genérico, **manda este archivo** en este proyecto. Aprobado por el usuario el 2026-12-04. Máximo 30 líneas.

**Equivalencias** (cómo se llama o se hace aquí lo que el genérico nombra en abstracto)
- **"PR a `main`"** = repositorio en GitHub `jdrodriguez1000/SHORTAPP` (D-001); rama `feature/VS-XXX-<slug>` en su propia carpeta (`git worktree`); el PR se abre con `gh pr create` y, tras la aceptación del usuario, se fusiona con `gh pr merge <n> --merge --match-head-commit <hash>` (commit de fusión, nunca squash ni rebase). La CI es GitHub Actions (D-010); si GitHub no bloquea la fusión con la CI en rojo, el Manager lo verifica.
- **"Código de la app"** (límite de ~200 líneas por lote) = `web/src/` + `web/public/styles.css` (D-008). No cuentan las pruebas, `web/package-lock.json`, las migraciones generadas ni la configuración.
- **"Mensaje o código exacto" de una prueba de rechazo** = en pantalla, el texto exacto en español que ve el usuario; en el servidor, el código HTTP y el código de error exacto de la respuesta (el contrato lo fija el plan de la slice).

**Excepciones**
- Ninguna.

**Aclaraciones**
- Ninguna.
