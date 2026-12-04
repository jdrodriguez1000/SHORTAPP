# Lecciones aprendidas
**Última actualización:** 2026-12-04
**Último ID usado:** L-001

> **Reglas del archivo:**
> - Dos capas: índice por categoría (una línea `L-XXX — lección` por vigente, máx. ~40 líneas) + registro completo (solo se agrega).
> - Categorías: Enlaces y acceso · Producto y estructura · Herramienta · Datos y supuestos · Proceso y memoria.
> - Formato: `### L-XXX — fecha — título` + `Categoría` · `Etapa` (Construcción / Operación) · `Qué pasó` · `Lección` · `Por qué importa` · `Cómo aplicarla` · `Estado` · `Relacionada con`.
> - Estados: `Vigente` · `Obsoleta` · `Promovida a <AGENTS.md / C-XXX / D-XXX>`. Obsoletas y promovidas salen del índice. Única edición permitida: `Estado`.
> - Se registran errores **y aciertos**; el agente las propone **en el momento** en que ocurren y las registra en el cierre de sesión sin volver a preguntar.
> - Ante un problema, o antes de construir algo, leer el índice de la categoría que toca.
> - **Una lección escrita no basta contra un error que se repite:** si se repite, se ataja en el origen (una guarda, una prueba o una regla) y la lección pasa a `Promovida`.
> - **Marca `→ VEGU`:** toda lección o decisión **de método** (flujo de agentes, memoria, pruebas, proceso; no del dominio ni del stack) lleva `→ VEGU` al final. Al cerrar cada slice se revisan las marcadas y, si tienen evidencia, se llevan a VEGU.

## Índice por categoría (lecciones vigentes)

### Producto y estructura
- L-001 — Preguntar cómo se usa algo, no solo dónde "corre": "solo en mi PC" escondía que los enlaces se comparten y se abren en el celular. → VEGU

### Herramienta

### Datos y supuestos

### Proceso y memoria

## Registro completo

### L-001 — 2026-12-04 — Preguntar por el uso real antes de fijar la arquitectura
- **Categoría:** Producto y estructura
- **Etapa:** Construcción
- **Qué pasó:** el usuario describió la app como "solo abrirá en mi PC"; al preguntar para qué usaba la dirección corta, resultó que la comparte por correo y la abre en el celular, lo que obliga a publicarla en internet.
- **Lección:** en la Fase 0, preguntar por el uso concreto (quién abre qué, desde dónde) antes de aceptar una restricción de plataforma dicha de pasada.
- **Por qué importa:** la diferencia entre app local y publicada cambia toda la arquitectura, el acceso y la seguridad.
- **Cómo aplicarla:** ante cada restricción de plataforma o acceso, pedir 1 o 2 escenarios reales de uso y contrastarlos.
- **Estado:** Vigente
- **Relacionada con:** D-004, C-012 → VEGU
