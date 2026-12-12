# T-018 ronda 2

# Revisión de calidad — T-018 — ronda 2
**Fecha:** 2026-12-11 · **Rama revisada:** `chore/T-018-mantenimiento` (`8531bb2`) vs. `main` · **Desde:** `d35c23e`

## Resumen
**0 Bloqueantes.** Todo lo que se marcó "Ahora" de mis hallazgos quedó cerrado: 1, 2, 3, 4 (b), 5, 6, 7 y las 2 pegas. La corrección dejó **2 Refactor futuro** nuevos, ambos del cambio:
- **Conviene corregir ya el hallazgo 1**, que es de una línea: el mensaje de la guarda aconseja `:/ruta`, y esa forma falla con `_project`, donde están los reportes. Me pasó en esta revisión. El security lo anotó también en su reporte.
- El hallazgo 2 son dos casos raros de `env-breakers.sh`.

**No corrí** `guards.test.mjs` ni `env-breakers.test.mjs`, porque mi guarda no lo permite: los leí completos en lo que cambió. Su verde (21/21 y 2/2) es el de `evidencia.md`. La CI del commit final la verifica el Manager.

## Hallazgos de rondas anteriores
| # anterior | Estado | Nota |
|---|---|---|
| 1 (Bloqueante): nombres en español | **Corregido** | `env-breakers.sh:15` y `:22` usan `source_file`, `target_file`, `connection_file` y `connection`. Los 4 títulos de `pg-env.test.ts` y los 2 de `env-breakers.test.mjs` están en inglés |
| 2: `git diff` con una ruta de fuera | **Corregido** | `guard-bash-allowlist.mjs:84-91`. Lo vi actuar en mi sesión: bloqueó tres comandos míos con `../`. Hay 7 formas bloqueadas y 3 o 4 permitidas, probadas en los cinco agentes. `security-checklist` §2 ya explica las dos vías. Si quedan otras salidas de datos, lo dice el security |
| 3: comprobaciones que pasan siempre | **Corregido** | (a) `agentGuardArgs` falla si hay argumentos sin comillas (`guards.test.mjs:45-46`) y los 7 hooks `--direct-only` los llevan todos entre comillas. CA-15 prueba `.env.local` → 2 y `search(".")` → 0 con la marca y 2 sin ella. (b) Con `!--b`, `tool --a --b x` se bloquearía si contara el permiso corto: ahora sí prueba la regla |
| 4 (b): archivo sin `DATABASE_URL` | **Corregido** | Caso nuevo en `pg-env.test.ts:38-45`. El mutante que sobrevivía ahora muere (8 de 8) |
| 4 (a): la preparación del grupo `pg` no tiene prueba propia | Sigue abierta, sin bloquear | No estaba en "Ahora". Verifiqué por lectura que `pg-env.setup.ts` no cambió en esta ronda y usa `loadDatabaseUrl`. Basta una frase en CA-17 |
| 5: línea que nunca se ejecutaba | **Corregido** | Se quitó, y `env-breakers.sh:19` explica por qué no hace falta. El caso "mismo archivo" sigue probado |
| 6: textos que no coinciden | **Corregido** | El mensaje dice "puede modificar, escribir, ejecutar o mostrar de más". Los comentarios de breaker-user y tester nombran los 4 archivos |
| 7: claves comentadas | **Corregido en el caso reportado** | `env-breakers.sh:31` quita `# RESEND_…=` y `#DATABASE_URL=`, con prueba. Queda un borde: hallazgo 2 de esta ronda |
| Pega: carpeta temporal | **Corregida** | `afterAll` en `pg-env.test.ts:17` |
| Pega: ayudas arriba | **Corregida** | `blocked` y `STRYKER` están en `guards.test.mjs:31-34` |

## Resultado de las herramientas
| Revisión | Comando | Resultado |
|---|---|---|
| 1 Duplicación | `npx -y jscpd@5.4.3 src --min-lines 10` | Los mismos 2 clones preexistentes (DT-012 y DT-030) |
| 2 Complejidad | `npx eslint src --rule "complexity: [error, 10]"` | 0 errores; el mismo aviso preexistente de `LoginScreen.tsx:194`. No cubre `.claude/`: la guarda la revisé por lectura, y el cambio agrega una sola condición |
| 3 Código sin uso | `npx -y knip@6.53.0 --production` | Igual que en la ronda 1 |
| 4 Fuera de alcance | `git diff d35c23e..HEAD --name-only` contra CA-19 a CA-26 | Los 19 archivos tienen criterio o son documentos |
| 5 Tipos | `npx tsc --noEmit` | Sin errores |
| 6 Calidad de las pruebas | `npx vitest run --project unit` y lectura | **604/604** en 34 archivos, 200 s. No repetí el grupo `pg`: nada de lo que usa cambió en esta ronda |
| 7 TDD visible | `git log` y `evidencia.md` | No aplica la secuencia del coder. El rojo está documentado y es creíble para cada guarda. Los criterios se subieron antes que el código (`9c5a412` → `b285dff`), pero ese mismo commit ya trae la evidencia en verde: git no prueba el orden |
| 8 Reglas del proyecto | Lectura | Idioma corregido. Sin secretos en el diff: los valores de prueba son inventados |
| 9 Legibilidad | Lectura | La condición nueva tiene nombre claro (`LEAVES_PROJECT`) y un comentario que explica el porqué. Hallazgo 1 |
| 10 Mutación | Stryker con `--mutate tests/pg-env.ts --testFiles src/db/pg-env.test.ts` | 8 de 8 muertos, 14 s |

## Mapa de archivos
| Archivo | Paso(s) según los commits | ¿En el plan? | Nota |
|---|---|---|---|
| `.claude/hooks/guard-bash-allowlist.mjs` | `b285dff` · CA-19, CA-25 | Sí | — |
| `.claude/hooks/guards.test.mjs` | `b285dff` · CA-19 a CA-22, CA-25 | Sí | — |
| `.claude/agents/security.md` | `b285dff` · CA-20, CA-25 | Sí | — |
| `.claude/agents/reviewer.md`, `breaker-code.md`, `coder.md`, `debugger.md` | `b285dff` · CA-21, CA-25 | Sí | — |
| `.claude/agents/breaker-user.md`, `tester.md` | `b285dff` · CA-25 | Sí | — |
| `.claude/settings.json` | `b285dff` · CA-22 | Sí | — |
| `.claude/skills/security-checklist/SKILL.md` | `b285dff` · CA-19, CA-20 | Sí | — |
| `.claude/scripts/env-breakers.sh`, `env-breakers.test.mjs` | `b285dff` · CA-23 | Sí | — |
| `web/src/db/pg-env.test.ts` | `8531bb2` · CA-24 | Sí | — |
| `_project/mant/T-018/` (`clasificacion.md`, `criterios.md`, `evidencia.md` y los 2 reportes) | `9c5a412` | Sí | Documentos |

**Archivos del plan que no aparecen en el diff:** ninguno.

## Hallazgos
| # | Tipo | Origen | Archivo:línea | Qué pasa (tipo de fallo) | Por qué importa | Sugerencia |
|---|---|---|---|---|---|---|
| 1 | Refactor futuro (paso 3) | Del cambio | `.claude/hooks/guard-bash-allowlist.mjs:89` | **Consejo que no funciona.** El mensaje dice "desde web/, escribe :/ruta". **Caso:** `git diff d35c23e...HEAD -- :/_project/mant/T-018/criterios.md` responde `fatal: Unimplemented pathspec magic '_'`, porque git lee el `_` como una orden especial. Con `:/.claude/…` sí funciona | El agente sigue el consejo y choca con otro error justo en la carpeta de los reportes y planes | Cambiar el texto a `":(top)ruta"`, con comillas: lo probé con `_project` y pasa la guarda. Agregar `git diff main...HEAD -- ":(top)_project"` a los comandos permitidos del caso CA-19 |
| 2 | Refactor futuro (paso 3) | Del cambio | `.claude/scripts/env-breakers.sh:31` y `:37-38` | **Filtro con dos bordes sin cubrir** (por lectura; no lo ejecuté). (a) Solo acepta un `#`: `## RESEND_API_KEY=re_x` se copia con su valor. (b) En un valor de varias líneas, una línea que termine en `=`, como `QUJDRA==`, parece una clave y el script imprime `QUJDRA`. La prueba solo cubre una segunda línea sin `=`, y CA-23 (b) dice "nunca" | Un trozo de un valor podría salir en pantalla, o una clave vieja llegar al agente. Es muy poco probable, y no sé si el archivo real tiene esos casos, porque no lo leo | (a) Cambiar `(#[[:space:]]*)?` por `(#[[:space:]]*)*`. (b) No imprimir la lista, sino solo cuántas claves se escribieron; o dejar dicho en el comentario que el script supone valores de una sola línea |

## Pruebas de mutación
Archivo mutado: `web/tests/pg-env.ts` · 14 s. Ningún sobreviviente.

| Archivo | Puntaje | Muertos | Sobrevivientes | Sin cobertura |
|---|---|---|---|---|
| `tests/pg-env.ts` | 100,00 | 8 | 0 | 0 |

La guarda y el script quedan fuera: Stryker corre aquí con Vitest y ninguno se prueba con él.

## Deuda técnica propuesta
- DT-propuesta — consejo `:/ruta` de la guarda (hallazgo 1) — error confuso para los agentes — mejor ahora: es una línea y un caso. Si no, antes de VS-003.
- DT-propuesta — bordes de `env-breakers.sh` (hallazgo 2) — trozo de un valor en pantalla, muy improbable — al tocar el script.

## Lecciones propuestas
- El consejo que da un mensaje de bloqueo también se prueba, con la carpeta más usada — `:/ruta` venía de una recomendación y nadie la ejecutó con `_project`.

## Autorrevisión
**Rondas:** 1 (relectura completa desde el disco) · **Ronda 1:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Las 10 revisiones | ✅ | 10 filas. Lo que no corrí (`guards.test.mjs`, `env-breakers.test.mjs` y el grupo `pg`) está dicho |
| 2 | Mapa cubre el diff | ✅ | Los 19 archivos de `git diff d35c23e..HEAD --name-only` |
| 3 | Leí todas las pruebas de la ronda | ✅ | `env-breakers.test.mjs` y `pg-env.test.ts` completos; de `guards.test.mjs`, todo el cambio (el resto, en la ronda 1) |
| 4 | Archivos de lógica en la mutación | ✅ | `pg-env.ts`; la guarda y el script, declarados fuera con su razón |
| 5 | Sobrevivientes clasificados | ✅ | No hay |
| 6 | Contraste con quien construyó | ✅ | `evidencia.md`, Lote 3: CA-23 (b) tiene el borde del hallazgo 2; lo demás coincide con lo leído |
| 7 | Rondas anteriores | ✅ | 7 hallazgos y 2 pegas con su estado |
| 8 | `archivo:línea` y origen | ✅ | Las líneas de los hallazgos 1 y 2 son de `b285dff`; leídas en esta sesión |
| 9 | Paso del árbol por fila | ✅ | Columna Tipo |
| 10 | Caso exacto de cada Bloqueante | ✅ | No hay Bloqueantes; los 2 hallazgos traen su caso |
| 11 | Sin repetir DT | ✅ | Citados DT-012 y DT-030; SEC-5 y SEC-6 no se repiten |
| 12 | "Qué pasa" con tipo de fallo; sin pegas | ✅ | 2 filas; las pegas no se reportan desde la ronda 2 |
| 13 | Prueba del coder | ✅ | Cada fila trae el texto o la expresión que se cambia |
| 14 | Prueba del usuario | ✅ | Cada "Por qué importa" dice la consecuencia en lenguaje sencillo |

STATUS: DONE
