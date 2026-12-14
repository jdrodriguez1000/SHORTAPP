# T-021 — Mini-lote de guardas antes de VS-003: criterios de aceptación

> Escritos **antes** de cambiar nada (PI-5), el 2026-12-14. Alcance: DT-034 a DT-037 (D-055). Nivel de riesgo esperado: **Alto** (cadena de entrega: guardas y definiciones de agentes). Construye el Manager en `chore/T-021-guardas`. La app no cambia. Los `CA` siguen la numeración de T-018.

## Efecto → todas las vías (L-106)
Efecto que se impide: **que el contenido de un archivo ignorado (`web/.env.local`) entre en un commit o salga en pantalla por `git add` / `git commit`**. Comprobado el 2026-12-14 con git 2.50.1 en un repositorio temporal con un archivo inventado:

| Vía | Qué hace git | Queda |
|---|---|---|
| `git add web/.env.local` | Se niega (archivo ignorado) | Permitida: git ya protege |
| `git add -f`, `--force` | Lo agrega | Bloqueada |
| `git add -vf` (letras juntas), `--forc`, `--fo` (abreviadas) | Lo agrega | Bloqueada; DT-034 no la nombraba |
| `git commit -F`, `-qF`, `--file`, `--fil=` | El contenido queda como mensaje del commit | Bloqueada |
| `--pathspec-from-file`, `--pathspec-from` | El error muestra la línea del archivo | Bloqueada |
| `git commit -t` / `--template` | Solo, aborta; con `--cleanup=verbatim`, `--trailer` o `--allow-empty-message` el contenido queda como mensaje (corregido en la ronda 2, SEC-2) | Bloqueada solo en `git commit`: `-t` es una opción diaria de Vitest |
| `git diff <commit>:<archivo> web/.env.local` | Muestra el archivo del disco aunque git no lo tenga registrado (ronda 2, SEC-1) | Bloqueada en los cinco agentes |
| Opción partida con comillas, `\`, llaves o comodines | — | Sigue en DT-039 |

## Criterios
| ID | Deuda | Criterio de aceptación | Cómo se comprueba (rojo antes, verde después) |
|---|---|---|---|
| CA-27 | DT-034 | La guarda real del coder bloquea todas las vías "Bloqueada" de la tabla. Siguen pasando `git add web/src`, `git add -A`, `git commit -m "feat(P-1): …"`, `git commit -m"feat(P-1): …"`, `git commit -am "fix: …"` y `npx vitest run -t "nombre"` | Caso en `guards.test.mjs` con los argumentos reales de `coder.md` |
| CA-28 | DT-035 | El mensaje de bloqueo por ruta aconseja `":(top)ruta"` y no `:/ruta`; `git diff main...HEAD -- ":(top)_project"` pasa en los cinco agentes con `git diff` | Caso que lee el mensaje; permitido nuevo en CA-19; el comando corre de verdad en git |
| CA-29 | DT-036 | `settings.json` niega además `Read(//**/.env)` y sigue sin negar `.env.example` | Caso CA-16 ampliado |
| CA-30 | DT-037 | `env-breakers.sh` no copia claves `RESEND_*` ni `DATABASE_URL` comentadas con varios `#` (`## X=`, `# # X=`); el supuesto "valores de una sola línea" queda escrito en el script | Caso en `env-breakers.test.mjs`; lectura |
| CA-31 | Base | Las dos suites de guardas en verde y CI en verde sobre el commit final | Salidas y enlace en `evidencia.md` |

## Ronda 2 (hallazgos de security, ronda 1)
Escritos el 2026-12-14 antes de cambiar nada. El usuario aprobó con ficha corregir los tres ahora y repetir solo security sobre lo nuevo.

| ID | Hallazgo | Criterio de aceptación | Cómo se comprueba |
|---|---|---|---|
| CA-32 | SEC-1 | En `git diff`, los cinco agentes no pueden nombrar un archivo `.env*` (tampoco en mayúsculas: Windows no las distingue), salvo `.env.example`. Siguen pasando `git diff main...HEAD -- web/.env.example` y `git diff main...HEAD -- web/src` | Caso con las cinco definiciones reales |
| CA-33 | SEC-2 | `git commit -t`, `-qt`, `--template` y `--templ=` se bloquean; `npx vitest run -t "nombre"`, `git commit -m "test: x"` y `git commit -m"test: x"` siguen pasando | Caso con `coder.md` |
| CA-34 | SEC-3 | `git switch` bloquea `-f`, `--force`, `--forc`, `--discard-changes` y `--discard`; `git switch main` y `git switch -c feature/x` siguen pasando | Caso con `coder.md` |
