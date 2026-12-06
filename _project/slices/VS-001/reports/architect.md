# Reporte del architect — VS-001
**Fecha:** 2026-12-06

## Resumen
Definí la walking skeleton VS-001 con dos features: **F-001 Acortar un enlace** (panel con la clave temporal de D-003, validar, rechazar repetidas, generar el código, mostrar y copiar la dirección corta) y **F-002 Abrir un enlace corto** (redirección pública y página "Enlace no encontrado"). Son 17 criterios (CA-1 a CA-17), 46 casos de prueba (TC-001 a TC-046), un esbozo de 10 pasos y 16 bordes que esperan.

## Archivos creados o modificados
- `_project/slices/VS-001.md`: objetivo, features, reglas, dependencias, fuera de alcance, riesgos, bordes que esperan, esbozo de pasos y nivel de riesgo.
- `_project/features/F-001.md`: Acortar un enlace (CA-1 a CA-15, TC-001 a TC-040).
- `_project/features/F-002.md`: Abrir un enlace corto (CA-16 y CA-17, TC-041 a TC-046).
- `_project/slices/VS-001/reports/architect.md`: este reporte.

## Esbozo de pasos (resumen)
Son 10 pasos: publicar la página (P-1), la revisión automática (P-2), el panel con la clave (P-3), el formulario (P-4), el almacén de enlaces (P-5), acortar y guardar (P-6), ver y copiar la dirección corta (P-7), no aceptar repetidas (P-8), la redirección pública con "Enlace no encontrado" (P-9) y la prueba de punta a punta publicada (P-10). El primer paso con valor funcional es **P-3** (el panel ya protegido en internet). El primero con valor de producto completo es **P-7**: el usuario acorta y copia. Para caber en 10 pasos dejé fuera el botón "Abrir" del panel (VS-003) y todos los bordes de la sección 7 de la slice.

## Trazabilidad de restricciones duras
| Restricción | Feature | Casos de prueba |
|---|---|---|
| C-001 Dirección válida (+ A-009) | F-001 | TC-001, TC-002, TC-009 a TC-016 |
| C-002 Sin repetidas | F-001 | TC-024 a TC-028, TC-034 |
| C-003 Código generado, único, no editable (+ A-001, A-002) | F-001, F-002 | TC-001, TC-035, TC-036, TC-037, TC-040, TC-044, TC-045, TC-046 |
| C-004 Descripción obligatoria (+ A-003) | F-001 | TC-017 a TC-023 |
| C-007 (solo "Enlace no encontrado") | F-002 | TC-043 a TC-046 |
| C-012 Redirección pública, lo demás protegido (+ D-003) | F-001, F-002 | TC-005 a TC-008, TC-041, TC-043 |
| C-013 Sin secretos en el repositorio | F-001 | TC-039 |
| C-014 Fechas en UTC | F-001 | TC-038 |
| C-015 Normalización | F-001, F-002 | TC-003, TC-025 a TC-033, TC-042 |

## Preguntas para el usuario
1. **"Enlace no encontrado" en VS-001.** La fila del roadmap no cita C-007, pero esta slice construye la redirección, y la regla 7 del roadmap pide cumplir siempre las restricciones duras. Un código inexistente tiene que mostrar algo. **Recomiendo incluir solo la parte "Enlace no encontrado"** (ya está en F-002, CA-17); "Enlace inhabilitado" queda en VS-006. Si dices que no, CA-17 y TC-043 a TC-046 pasan a VS-006.
2. **Usuario de la clave temporal.** La autenticación básica (D-003) pide **usuario y clave**. ¿Qué usuario se usa? Recomiendo que el usuario también vaya en la configuración del entorno, igual que la clave. Es una decisión del planner y tuya; no cambia los criterios.
3. **Petición que trae un código elegido** (CA-14, TC-037): ¿el servidor la **rechaza** o crea el enlace **ignorando** ese código? Recomiendo **ignorarlo** y generar uno propio (es más simple). Cualquiera de las dos cumple C-003, y la prueba ya está escrita para ambas.
4. **Aviso de repetida:** ¿basta con el aviso o debe mostrar también la dirección corta del enlace que ya existe? Recomiendo solo el aviso en VS-001 (ver sugerencias).
5. **Espacios dentro de la dirección y caracteres invisibles** (tabulador, salto de línea, espacio de ancho cero) pegados al inicio o al final: ¿la dirección es inválida o se limpia como los espacios de C-015? Recomiendo tratar tabuladores y saltos de línea del inicio y del final como espacios (se quitan) y rechazar como inválida una dirección con espacios en medio.
6. **Descripción con espacios al inicio o al final:** ¿se guardan tal cual o se quitan, y cuentan para el máximo de 150? Recomiendo quitarlos y contar después.
7. **Máximo de 2048 de la dirección larga:** ¿se mide antes o después de quitar los espacios del inicio y del final? Recomiendo **después** (es lo que se guarda, C-015).
8. **Barra antes de los parámetros:** `https://ejemplo.com/a/?x=1` frente a `https://ejemplo.com/a?x=1`, ¿son repetidas? Recomiendo **sí**: la barra es la última de la ruta y C-015 la ignora.
9. **La redirección no debe quedar guardada para siempre en los navegadores.** Si queda así, editar (VS-005) o inhabilitar (VS-006) no tendría efecto en quien ya abrió el enlace. Recomiendo pedirle al plan una redirección **temporal**. Lo pongo como pregunta porque cambia lo que el usuario verá en las slices siguientes.

## Supuestos, decisiones o lecciones propuestas
- **Glosario:** agregar *Clave temporal* → `adminKey`: clave del panel en VS-001 (D-003), que se retira en VS-002. Hoy no está en el glosario.
- **Glosario:** agregar *Enlace no encontrado* → `notFound`: página pública para un código sin enlace (C-007).
- **Catálogo `edge-cases`, sección 2:** llevar ahí las preguntas 5 a 8 mientras no se respondan, porque son bordes cuya regla aún no está definida.
- **`roadmap.md`, fila VS-001:** agregar C-007 (parte "no encontrado") a las reglas si se aprueba la pregunta 1.

## Sugerencias fuera de alcance
- Mostrar la dirección corta del enlace existente en el aviso de repetida, con su botón Copiar: VS-003 o VS-005.
- Botón "Abrir" junto a "Copiar" en el resultado de acortar: VS-003.
- Limpiar el formulario después de acortar para crear otro enseguida: lo decide el designer en esta slice si no suma pasos; si los suma, VS-003.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 2) → corregí "bien formada" en CA-3 y "mal formada" en CA-5: ahora dicen qué forma se acepta y qué casos se rechazan, con ejemplos · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | CA en Dado/Cuando/Entonces | ✅ | Revisé uno por uno CA-1 a CA-15 (F-001) y CA-16 y CA-17 (F-002): todos tienen Dado, cuando y entonces |
| 2 | Sin palabras vagas | ✅ | La búsqueda de `rápid|fácil|adecuad|correct|bien|mal|intuitiv|etc` en `_project/` da 0 resultados después de la corrección |
| 3 | Cada restricción dura con al menos un TC | ✅ | Tabla de trazabilidad: C-001, C-002, C-003, C-004, C-007, C-012, C-013, C-014 y C-015 tienen TC. C-011 no aplica en esta slice (D-003) |
| 4 | Cada TC apunta a un CA que existe | ✅ | Búsqueda de filas `TC-… | CA-…`: 40 en F-001 (CA-1 a CA-15) y 6 en F-002 (CA-16, CA-17), 46 en total, todas con un CA que existe |
| 5 | IDs nuevos sin repetir | ✅ | Antes no había slices ni features (`slices/` y `features/` solo tenían `.gitkeep`). Los primeros IDs nuevos son VS-001, F-001, CA-1 y TC-001. La numeración de CA y de TC es continua entre las dos features |
| 6 | Sin tecnología | ✅ | La búsqueda de `react|typescript|node.js|postgres|vercel|sql|tabla|github|next.js|cookie|localStorage|301|302|307|308|401` en mis archivos da 0 resultados (solo aparece en `roadmap.md`, que no es mío) |
| 7 | Nombres del glosario | ✅ | Usé `link`, `longUrl`, `shortCode`, `shortUrl`, `description`, `isActive`, `createdAt`, `admin` y `redirect`. Propongo agregar *Clave temporal* (`adminKey`) y *Enlace no encontrado* (`notFound`) |
| 8 | Valores del dominio con supuesto vigente | ✅ | 6 caracteres → A-001; a-z, A-Z, 0-9 → A-002; 150 → A-003; 2048 → A-009. No usé otros valores |
| 9 | Valores límite y reglas silenciosas "pegadas" | ✅ | En F-001 probé 2047, 2048 y 2049 en la dirección; vacía y 1, 149, 150 y 151 en la descripción; esquemas; repetidas; simultáneas; cambio de año en UTC (TC-038). En F-002 probé otras mayúsculas y 5 y 7 caracteres. Para las reglas que ignoran algo (C-015): los espacios del inicio y del final pegados a una dirección válida (TC-003, TC-027) y la barra final pegada (TC-026, TC-028). El resto quedó en "Bordes que esperan" |
| 10 | Bordes sin definir no decididos por mí | ✅ | Están como preguntas 3 y 5 a 9 y en la tabla de "Bordes que esperan". CA-14 no decide si se rechaza o se ignora |
| 11 | Esbozo 8 a 10 pasos, una naturaleza, verificable, infraestructura a tiempo | ✅ | 10 pasos, cada uno con una naturaleza (despliegue, cadena de entrega, acceso, pantalla, datos, lógica del servidor, pantalla, regla del dominio, redirección pública, prueba de punta a punta). El almacén (P-5) llega justo antes de guardar (P-6) |
| 12 | Pruebas afectadas por búsqueda; lo que guarda el navegador | ✅ | No hay código: la búsqueda de archivos de código da solo `.claude/settings.json`, así que no hay pruebas viejas. Lo que el navegador guarda (la clave recordada y una posible redirección guardada) va en riesgos y en la pregunta 9. No existen ayudas de prueba que exijan "nada guardado" |
| 13 | Diseño "Pendiente — designer" | ✅ | F-001 §5 y F-002 §5 dicen "Pendiente — designer" y listan las necesidades de pantalla |
| 14 | Nivel de riesgo con su tipo | ✅ | "Alto: (1) datos… (3) acceso… (4) servidor… (5) secretos y despliegue… (6) dependencias… (7) cadena de entrega" en `VS-001.md` §9 |
| 15 | Alcance solo de la fila; "¿qué puede esperar?" | ✅ | Respuesta: el botón "Abrir", mostrar fechas, los bordes sin regla y el aviso con la dirección existente pueden esperar, y ya están fuera. Lo único agregado a la fila es "Enlace no encontrado" (C-007), por la regla 7, y queda sujeto a la pregunta 1 |
| 16 | Prueba del tester | ✅ | CA-1 a CA-17: sí. Los textos exactos de los mensajes vienen de la sección 5 (designer) y la respuesta exacta del servidor viene del plan, como fija `engineering-proyecto.md`. CA-14 se puede probar sea cual sea la respuesta a la pregunta 3 |

STATUS: DONE

# Ronda 2 — respuestas del usuario
**Fecha:** 2026-12-06

## Resumen
Incorporé las 9 respuestas del usuario (aceptó todas las recomendaciones; a "¿qué puede esperar?" respondió "nada más"). Ajusté criterios y casos de prueba, agregué CA-18 y 11 casos nuevos (TC-047 a TC-057), saqué de "Bordes que esperan" los que quedaron decididos y quité todas las referencias a "pregunta N del reporte". El esbozo de 10 pasos quedó **sin cambios**. No escribí líneas de aprobación.

## Cambios por respuesta
| # | Respuesta | Dónde quedó |
|---|---|---|
| 1 | "Enlace no encontrado" entra en VS-001 | `VS-001.md` §3 sin referencia a pregunta. En F-002, CA-17 y TC-043 a TC-046 se quedan; §2 y §4 quedan sin referencias a preguntas |
| 2 | El usuario de la autenticación básica va en la configuración del entorno | `VS-001.md` §3 y §6. En F-001: §2, §4 (C-012, C-013), CA-1, CA-2, CA-13, TC-005 a TC-008 y TC-039. En F-002: §2, §4 y CA-16 |
| 3 | Un código enviado se ignora y se genera uno propio | F-001 §4 (C-003). CA-14 reescrito: se crea exactamente un enlace con un código generado, distinto del enviado. TC-037 ajustado al mismo resultado |
| 4 | Solo el aviso de repetida | F-001 §2, §3 y CA-9 ("ve solo el aviso") |
| 5 | Tabuladores y saltos de línea del inicio y del final se quitan; espacios en medio = inválida | F-001: §4 (C-001, C-015), CA-3, CA-5, CA-9; casos nuevos TC-047 (espacio en medio), TC-048 (tabulador y salto de línea pegados: se guarda limpia) y TC-049 (pegados: repetida). En F-002, §4 (C-015) |
| 6 | La descripción se guarda sin los espacios del inicio y del final; los 150 se cuentan después | F-001: §4, CA-3, CA-8; TC-003 ajustado; casos nuevos TC-053, TC-054 y TC-055 |
| 7 | Los 2048 se miden después de quitar lo del inicio y del final | F-001: §4 (A-009), CA-3, CA-6; casos nuevos TC-051 (2048 con espacios: se acepta) y TC-052 (2049 con espacios: se rechaza) |
| 8 | `/a/?x=1` = `/a?x=1` (repetidas) | F-001: §4 (C-015), CA-9; caso nuevo TC-050 |
| 9 | Redirección temporal, como regla y criterio, sin códigos técnicos | `VS-001.md` §3 (regla precisada) y §6 (el riesgo pasó a "algo intermedio guarda una copia"). F-002: §2, §4 (regla de VS-001), **CA-18** nuevo y casos nuevos TC-056 (dos aperturas en el mismo navegador llegan a la app) y TC-057 (respuesta temporal y sin guardar, según el contrato del plan) |

**Bordes que esperan:** salieron 5 filas, las de espacios dentro y caracteres invisibles, largo de 2048, barra antes de parámetros y espacios de la descripción. Entraron 2 filas con lo que las respuestas no cubren:
- Caracteres invisibles que no son espacio, tabulador ni salto de línea (p. ej. el espacio de ancho cero) en los extremos de la dirección, y un tabulador o salto de línea en medio de ella.
- Tabuladores, saltos de línea o invisibles en los extremos de la descripción, porque la respuesta 6 habla solo de espacios.

Ambas quedan como pregunta, con VS-005 propuesta.

## Trazabilidad de restricciones duras (actualizada)
| Restricción | Feature | Casos de prueba |
|---|---|---|
| C-001 Dirección válida (+ A-009) | F-001 | TC-001, TC-002, TC-009 a TC-016, TC-047, TC-051, TC-052 |
| C-002 Sin repetidas | F-001 | TC-024 a TC-028, TC-034, TC-049, TC-050 |
| C-003 Código generado, único, no editable (+ A-001, A-002) | F-001, F-002 | TC-001, TC-035, TC-036, TC-037, TC-040, TC-044, TC-045, TC-046 |
| C-004 Descripción obligatoria (+ A-003) | F-001 | TC-017 a TC-023, TC-053, TC-054, TC-055 |
| C-007 (solo "Enlace no encontrado") | F-002 | TC-043 a TC-046 |
| C-012 Redirección pública, lo demás protegido (+ D-003) | F-001, F-002 | TC-005 a TC-008, TC-041, TC-043 |
| C-013 Sin secretos en el repositorio | F-001 | TC-039 |
| C-014 Fechas en UTC | F-001 | TC-038 |
| C-015 Normalización | F-001, F-002 | TC-003, TC-025 a TC-033, TC-042, TC-048, TC-049, TC-050 |
| Regla de VS-001: redirección temporal | F-002 | TC-056, TC-057 |

## Preguntas para el usuario
- **Caracteres invisibles** (espacio de ancho cero y similares) en los extremos de la dirección o de la descripción, y tabuladores o saltos de línea en los extremos de la descripción o en medio de la dirección. Recomiendo tratarlos igual que los espacios en los extremos y como inválidos en medio de la dirección. Hoy esperan en VS-005 y no bloquean VS-001.

## Supuestos, decisiones o lecciones propuestas
- **Restricción nueva (dura), tema Enlaces:** "La redirección es temporal: el navegador no la guarda para siempre; cada apertura de la dirección corta consulta a la app". Hoy está como "Regla de VS-001" en F-002; propongo que el Manager la registre con su `C-XXX` para que VS-005 y VS-006 la hereden.
- **Precisar C-001, C-015 y C-004 con las respuestas 5 a 8**:
  - quitar tabuladores y saltos de línea de los extremos;
  - una dirección con espacios en medio es inválida;
  - los 2048 se miden tras limpiar;
  - la barra final se ignora aunque vengan parámetros;
  - la descripción se guarda sin espacios en los extremos y los 150 se cuentan después.
- **Actualizar D-003, o registrar una decisión nueva:** la autenticación básica usa **usuario y clave**, los dos en la configuración del entorno.
- Siguen vigentes las propuestas de la primera ronda: agregar al glosario `adminKey` (ahora "usuario y clave temporales") y `notFound`, y agregar C-007 ("no encontrado") a la fila VS-001 del roadmap.

## Autorrevisión
**Rondas:** 2 · **Ronda 1:** 1 ❌ (punto 7). F-002 seguía diciendo solo "la clave" en §2, §4 y CA-16, y "espacios" sin tabuladores ni saltos de línea en §4 (C-015). Lo corregí · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | CA en Dado/Cuando/Entonces | ✅ | La búsqueda `**CA-N** — **Dado**` encuentra 18 criterios: 15 en F-001 y 3 en F-002. CA-14 y CA-18 tienen "cuando" y "entonces" (revisados uno por uno) |
| 2 | Sin palabras vagas | ✅ | La búsqueda de `rápid|fácil|adecuad|correct|bien|mal|intuitiv|etc` en `VS-001.md`, F-001 y F-002 da 0 resultados |
| 3 | Cada restricción dura con al menos un TC | ✅ | Tabla de trazabilidad actualizada: las 9 restricciones y la regla nueva tienen TC |
| 4 | Cada TC apunta a un CA que existe | ✅ | La búsqueda de filas `TC-… | CA-…` encuentra 49 en F-001 y 8 en F-002, 57 en total. Todos apuntan a CA-1 a CA-18, que existen |
| 5 | IDs nuevos sin repetir | ✅ | Los últimos IDs de la ronda anterior eran CA-17 y TC-046. Los nuevos son CA-18 y TC-047 a TC-057 (la búsqueda encuentra 11 filas). No hay VS ni F nuevos |
| 6 | Sin tecnología | ✅ | La búsqueda de `react|typescript|node.js|postgres|vercel|sql|tabla|github|cookie|cache-control|no-store|301|302|307|308|401` en mis archivos da 0 resultados. La redirección temporal está escrita sin códigos técnicos |
| 7 | Nombres del glosario | ✅ | Después de la corrección, F-001 y F-002 dicen "usuario y clave temporales" de forma consistente. Los términos nuevos siguen como propuesta (`adminKey`, `notFound`) |
| 8 | Valores con supuesto vigente | ✅ | Solo se usan 6 (A-001), a-z/A-Z/0-9 (A-002), 150 (A-003) y 2048 (A-009) |
| 9 | Valores límite y reglas silenciosas "pegadas" | ✅ | Cada regla que quita algo tiene un caso con eso pegado a algo válido: espacios de la dirección (TC-003, TC-027), tabulador y salto de línea (TC-048, TC-049), barra final, también antes de parámetros (TC-026, TC-050), espacios de la descripción (TC-053). Los límites 2048, 2049, 150 y 151 están probados también con espacios pegados (TC-051, TC-052, TC-054, TC-055) |
| 10 | Bordes sin definir no decididos por mí | ✅ | Los caracteres invisibles, y los tabuladores y saltos de línea en la descripción o en medio de la dirección, quedaron como pregunta en "Bordes que esperan" |
| 11 | Esbozo 8 a 10 pasos | ✅ | `VS-001.md` §8 sin cambios: 10 pasos, cada uno de una naturaleza y verificable |
| 12 | Pruebas afectadas por búsqueda; lo que guarda el navegador | ✅ | Sigue sin haber código. Lo que guarda el navegador quedó cubierto con CA-18, TC-056 y TC-057, y con el riesgo de "algo intermedio" en §6 |
| 13 | Diseño "Pendiente — designer" | ✅ | F-001 §5 y F-002 §5. F-001 §5 ahora pide la pantalla de usuario y clave |
| 14 | Nivel de riesgo con su tipo | ✅ | `VS-001.md` §9 sin cambios: Alto, tipos (1), (3), (4), (5), (6) y (7) |
| 15 | Alcance; "¿qué puede esperar?" | ✅ | El usuario respondió "nada más". No agregué nada fuera de sus 9 respuestas |
| 16 | Prueba del tester | ✅ | CA-1 a CA-18: sí. CA-14 ya tiene un solo resultado (se ignora). CA-18 se comprueba con dos aperturas en el mismo navegador y con la respuesta exacta que fije el plan |

STATUS: DONE
