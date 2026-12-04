# Supuestos del proyecto
**Última actualización:** COMPLETAR: AAAA-MM-DD
**Último ID usado:** A-000

> **Reglas del archivo:**
> - Un supuesto es un **valor del dominio** que se usa sin estar confirmado (una tasa, un límite, un plazo). Las decisiones de diseño o técnicas van en `decisions.md`.
> - Tablas por categoría con: `ID` · `Supuesto` · `Valor` · `Unidad` · `Fuente` · `Fecha` · `Estado` · `Confianza` · `Revisar el` · `Dónde se usa` (regla o ID donde se aplica: `C-XXX`, `F-XXX`…).
> - Estados: `Propuesto` (referencia del agente) · `Validado` · `Por validar con experto` · `Obsoleto` (sale del archivo). Confianza: Alta / Media / Baja.
> - **Solo supuestos activos.** Si un valor cambia, se actualiza la fila; el anterior queda en git y el commit de cierre lista `A-XXX: anterior → nuevo — motivo` (`git log --grep "A-XXX"`).
> - Un cambio que altere conclusiones del modelo genera además una decisión `D-XXX`.
> - Antes de usar o proponer un valor, revisar si ya existe; nunca inventar uno distinto al vigente.
> - Supuestos con `Revisar el` vencido se reportan en `progress.md` como pendientes.

## COMPLETAR: nombre de la primera categoría de supuestos del dominio
| ID | Supuesto | Valor | Unidad | Fuente | Fecha | Estado | Confianza | Revisar el | Dónde se usa |
|---|---|---|---|---|---|---|---|---|---|
