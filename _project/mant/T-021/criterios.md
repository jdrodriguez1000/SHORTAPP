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
| `git commit -t` / `--template` | Aborta si nadie edita el mensaje | Sin cambio: `-t` es una opción diaria de Vitest |
| Opción partida con comillas, `\`, llaves o comodines | — | Sigue en DT-039 |

## Criterios
| ID | Deuda | Criterio de aceptación | Cómo se comprueba (rojo antes, verde después) |
|---|---|---|---|
| CA-27 | DT-034 | La guarda real del coder bloquea todas las vías "Bloqueada" de la tabla. Siguen pasando `git add web/src`, `git add -A`, `git commit -m "feat(P-1): …"`, `git commit -m"feat(P-1): …"`, `git commit -am "fix: …"` y `npx vitest run -t "nombre"` | Caso en `guards.test.mjs` con los argumentos reales de `coder.md` |
| CA-28 | DT-035 | El mensaje de bloqueo por ruta aconseja `":(top)ruta"` y no `:/ruta`; `git diff main...HEAD -- ":(top)_project"` pasa en los cinco agentes con `git diff` | Caso que lee el mensaje; permitido nuevo en CA-19; el comando corre de verdad en git |
| CA-29 | DT-036 | `settings.json` niega además `Read(//**/.env)` y sigue sin negar `.env.example` | Caso CA-16 ampliado |
| CA-30 | DT-037 | `env-breakers.sh` no copia claves `RESEND_*` ni `DATABASE_URL` comentadas con varios `#` (`## X=`, `# # X=`); el supuesto "valores de una sola línea" queda escrito en el script | Caso en `env-breakers.test.mjs`; lectura |
| CA-31 | Base | Las dos suites de guardas en verde y CI en verde sobre el commit final | Salidas y enlace en `evidencia.md` |
