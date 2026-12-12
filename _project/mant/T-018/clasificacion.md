# T-018 — Clasificación de hallazgos (fichas `change-triage`)

## Ronda 1 (security y reviewer sobre `d35c23e`, 2026-12-11)
Reportes: `_project/mant/T-018/reports/security.md` y `reviewer.md`. Verificado por el Manager: SEC-1 = REV-2 reproducido (la guarda real de security, reviewer y coder deja pasar `git diff C:/Windows/win.ini web/.env.local`; git compara un archivo de fuera sin `--no-index`); CI 48900938476 en verde sobre `d35c23e`; regla de idioma del código en `project-context` §3 (REV-1).

| Cambio | Impacto | Prob. | Costo | Urgencia | Veredicto | Regla |
|---|---|---|---|---|---|---|
| SEC-1 = REV-2: `git diff` con una ruta de fuera lee `.env.local` | Medio | Baja | Medio | Sí (DT-008 quedaría falsa; VS-003 lanza agentes) | Ahora | 5 + urgencia |
| SEC-2: gitleaks `--log-level=trace` muestra valores | Medio | Baja | Bajo | Sí | Ahora | 5 + urgencia |
| SEC-3: knip `--fix-type`/`--allow-remove-files`; `git --output` | Medio | Baja | Bajo | Sí | Ahora | 5 + urgencia |
| SEC-4: `.env*` de las carpetas hermanas sin proteger | Medio | Baja | Bajo | Sí | Ahora | 5 + urgencia |
| SEC-7 + REV-5 + REV-7: `env-breakers.sh` con claves comentadas, línea muerta | Medio | Baja | Bajo | Sí (primer uso en VS-003) | Ahora | 5 + urgencia |
| REV-1 (Bloqueante): nombres en español | Bajo | — | Bajo | No | Ahora, sale con SEC-7 | atajo |
| REV-3, REV-4 (b), REV-6 y 2 pegas | Bajo | Baja | Bajo | No | Ahora, salen con SEC-1 | atajo |
| SEC-5: otras formas de escribir opciones de Vitest | Bajo | Baja | Medio | No | Deuda: próximo lote de mantenimiento | 5 |
| SEC-6: opciones disimuladas con comillas en medio o `\` | Bajo | Baja | Medio | No | Deuda: próximo lote de mantenimiento | 5 |

**Decisión del usuario (2026-12-11):** ronda 2 con todo lo "Ahora"; SEC-5 y SEC-6 a `tech-debt.md`. Al marcar DT-007 `Atendida` se deja escrito el riesgo ya aceptado de `web/playwright.config.ts` (carga todo `.env.local`). Cuenta: 7 Ahora · 2 Deuda · 0 Descartar.

## Ronda 2 (security y reviewer sobre `8531bb2`, 2026-12-11)
Reportes: `reports/security-ronda2.md` y `reports/reviewer-ronda2.md`. Todo lo "Ahora" de la ronda 1 quedó cerrado (los dos agentes); CI 48905082259 en verde sobre `8531bb2`. Mutación de `tests/pg-env.ts`: 8 de 8.

| Cambio | Impacto | Prob. | Costo | Urgencia | Veredicto | Regla |
|---|---|---|---|---|---|---|
| SEC-8: el coder puede meter `.env.local` en un commit público (`git add -f`, `git commit -F`, `--pathspec-from-file`) | Alto | Baja | Bajo | Sí (coder en VS-003) | Ahora | 4 |
| REV-R2-1 = nota del security: el mensaje de la guarda aconseja `:/ruta`, que falla con `_project` | Medio | Media | Bajo | Sí | Ahora | 5 + urgencia |
| SEC-9: falta `Read(//**/.env)` | Bajo | Baja | Bajo | No | Ahora, sale con SEC-8 | atajo |
| REV-R2-2: `env-breakers.sh` con `## CLAVE=` y valores de varias líneas | Bajo | Baja | Bajo | No | Ahora, sale con SEC-8 | atajo |

**Decisión del usuario (2026-12-11):** sin ronda 3; los cuatro pasan a deuda (`_project/tech-debt.md`, en `main`) con el disparador "antes de lanzar al coder o a un agente revisor en VS-003". Las fichas decían Ahora; el usuario eligió Deuda. Cuenta: 0 Ahora · 4 Deuda · 0 Descartar. REV-4 (a) (la preparación del grupo `pg` sin prueba propia) queda verificada por lectura en CA-17. T-018 cierra la revisión con la ronda 2.
