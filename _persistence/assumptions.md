# Supuestos del proyecto
**Última actualización:** 2026-12-09
**Último ID usado:** A-010

> **Reglas del archivo:**
> - Un supuesto es un **valor del dominio** que se usa sin estar confirmado (una tasa, un límite, un plazo). Las decisiones de diseño o técnicas van en `decisions.md`.
> - Tablas por categoría con: `ID` · `Supuesto` · `Valor` · `Unidad` · `Fuente` · `Fecha` · `Estado` · `Confianza` · `Revisar el` · `Dónde se usa` (regla o ID donde se aplica: `C-XXX`, `F-XXX`…).
> - Estados: `Propuesto` (referencia del agente) · `Validado` · `Por validar con experto` · `Obsoleto` (sale del archivo). Confianza: Alta / Media / Baja.
> - **Solo supuestos activos.** Si un valor cambia, se actualiza la fila; el anterior queda en git y el commit de cierre lista `A-XXX: anterior → nuevo — motivo` (`git log --grep "A-XXX"`).
> - Un cambio que altere conclusiones del modelo genera además una decisión `D-XXX`.
> - Antes de usar o proponer un valor, revisar si ya existe; nunca inventar uno distinto al vigente.
> - Supuestos con `Revisar el` vencido se reportan en `progress.md` como pendientes.

## Enlaces
| ID | Supuesto | Valor | Unidad | Fuente | Fecha | Estado | Confianza | Revisar el | Dónde se usa |
|---|---|---|---|---|---|---|---|---|---|
| A-001 | Longitud del código corto | 6 | caracteres | Usuario aceptó la referencia del Manager | 2026-12-04 | Validado | Alta | 2027-06-04 | C-003 |
| A-002 | Caracteres del código corto | letras a-z, A-Z y dígitos 0-9 (62 posibles) | — | Referencia del Manager | 2026-12-04 | Propuesto | Media | 2027-06-04 | C-003 |
| A-003 | Largo máximo de la descripción | 150 | caracteres | Usuario aceptó la referencia del Manager | 2026-12-04 | Validado | Alta | 2027-06-04 | C-004 |
| A-009 | Largo máximo de la dirección larga | 2048 | caracteres | Referencia del Manager (límite práctico habitual de los navegadores) | 2026-12-04 | Propuesto | Media | 2027-06-04 | C-001 |
| A-004 | Enlaces por página | 10 | enlaces | Usuario aceptó la referencia del Manager | 2026-12-04 | Validado | Alta | 2027-06-04 | C-008, C-009 |

## Acceso
| ID | Supuesto | Valor | Unidad | Fuente | Fecha | Estado | Confianza | Revisar el | Dónde se usa |
|---|---|---|---|---|---|---|---|---|---|
| A-005 | Formato del código de acceso | 6 | dígitos | Usuario aceptó la referencia del Manager | 2026-12-04 | Validado | Alta | 2027-06-04 | C-011 |
| A-006 | Vigencia del código de acceso | 10 | minutos | Usuario aceptó la referencia del Manager | 2026-12-04 | Validado | Alta | 2027-06-04 | C-011 |
| A-007 | Duración de la sesión antes de pedir un código nuevo | 7 | días | Usuario aceptó la referencia del Manager | 2026-12-04 | Validado | Alta | 2027-06-04 | C-011 |
| A-008 | Intentos fallidos antes de bloquear y duración del bloqueo | 5 intentos → 15 minutos | intentos / minutos | Usuario aceptó la referencia del Manager | 2026-12-04 | Validado | Alta | 2027-06-04 | C-011 |
| A-010 | Largo y forma de la clave temporal del panel (D-003, D-005) mientras no hay límite de intentos | 15 a 18, aleatorios (mayúsculas, minúsculas, números y símbolos) | caracteres | Usuario lo confirmó (2026-12-09, SEC-2) | 2026-12-09 | Validado | Alta | Al cerrar VS-002 (se retira la clave) | DT-006, D-026 |
