---
name: change-triage
description: Evaluation card the Manager fills BEFORE asking the user to decide on any change an agent proposes or finds (breaker, reviewer, security or designer finding, tester question that changes a rule, suggested script, checklist point, tool or tech-debt item) — impact, probability, cost and risk of doing it, urgency, and a verdict (now · tech debt or waiting edge · discard) from fixed rules, so every proposal is weighed the same way instead of being built by default. Only for the main session.
---

# Ficha de evaluación de un cambio

> **Solo la usa el Manager.** Nació en un proyecto piloto en el que se recomendó "corregir ahora" hallazgos de impacto y probabilidad bajos solo porque rompían un criterio escrito.
> **Regla central:** que un cambio "rompa un criterio escrito" (CA, TC, una regla del plan) **no basta por sí solo** para hacerlo ahora. Cuenta como impacto y se pesa contra la probabilidad y el costo.

## 1. Cuándo se llena
**Siempre**, antes de pedirle al usuario una decisión sobre algo que un agente propone o encuentra:
- hallazgos de breakers (etapa 9c), reviewer, security o designer;
- preguntas del tester o de otro agente que cambian una regla o un resultado esperado;
- propuestas de crear algo: un script, una herramienta, un punto de autorrevisión, una guarda o una `DT-propuesta`.

Una ficha por cambio. Varios cambios van en una sola tabla (§4).

## 2. Las cuatro medidas
| Medida | Alto | Medio | Bajo |
|---|---|---|---|
| **Impacto**: qué le pasa a quien usa la app si **no** se hace | Resultado calculado o mostrado incorrecto; se pierde lo que el usuario ingresó; lo que se ve no corresponde a lo que la app hace; CI o entrega rotas | Se ve mal, pero se entiende y funciona, o se arregla solo al seguir usando la app | Dura un instante (< 1 s), es cosmético o solo afecta el proceso interno |
| **Probabilidad**: qué tan seguido pasa en el uso real (quién usa la app y en qué dispositivo, según `AGENTS.md`) | En el uso normal: los datos y las acciones de todos los días | Entradas posibles pero no diarias | Entradas sin sentido, gestos raros, o solo simulado sin confirmar en el dispositivo principal |
| **Costo y riesgo de hacerlo** | Cambia el plan, el diseño o una interfaz aprobados; agrega más de un lote o una ronda; dependencias nuevas | Toca un archivo de riesgo Alto (`risk-levels.md`) o cabe en un lote | Solo pruebas o documentos, o unas 20 líneas en un archivo Normal o Bajo |

**Urgencia** (sí o no): ¿empeora si espera? Por ejemplo: ya está en producción, bloquea la slice siguiente o el costo crece con el tiempo.

## 3. Veredicto (se aplica la primera regla que cumpla)
1. **No es defecto** (comportamiento aprobado, prueba mal planteada o duplicado) → **Descartar**.
2. **Rompe una restricción dura `C-XXX`**, o es una Crítica o Alta de seguridad **del cambio** → **Ahora**, sin excepción.
3. **Impacto Alto** con Probabilidad Media o Alta → **Ahora**.
4. **Impacto Alto con Probabilidad Baja**, o **Impacto Medio con Probabilidad Alta** → **Ahora** si el Costo es Bajo; si no, **Deuda** (lo decide el usuario).
5. **El resto** (Impacto Medio o Bajo con Probabilidad Media o Baja) → **Deuda o borde que espera**, con un **disparador** ("se hace cuando…"). Si no hay disparador posible y el costo supera al beneficio → **Descartar**.

**Ajuste por urgencia:** si la Urgencia es sí y el Costo no es Alto, el veredicto sube un escalón (Deuda → Ahora).

**Dos atajos, de una vez:**
- un cambio que sale **gratis** con otro que ya va "Ahora" se anota "Ahora, solo si sale con <ID>; si no, Deuda";
- un Bloqueante del reviewer o del designer también lleva ficha, y si la ficha dice Deuda, el usuario decide.

## 4. Cómo se presenta
| Cambio | Impacto | Probabilidad | Costo y riesgo | Urgencia | Veredicto | Regla |
|---|---|---|---|---|---|---|
| `<ID>`: en una línea, qué pasa | Alto, Medio o Bajo y por qué | … | … | Sí o No | Ahora, Deuda (disparador) o Descartar | 1 a 5 |

- Lenguaje sencillo; el usuario decide. Sin la ficha, no se pide la decisión.
- **Dónde queda:** en hallazgos, la tabla va en `reports/clasificacion-9c.md` (o en el reporte de la etapa). Una Deuda pasa a `_project/tech-debt.md` en `main` con su disparador. Un borde que espera va a "Bordes que esperan" de la slice.
- **Se mide:** en las métricas de la slice, cuántos cambios salieron Ahora, Deuda y Descartar. Si una Deuda causa un problema antes de su disparador, se revisan las escalas de §2.
