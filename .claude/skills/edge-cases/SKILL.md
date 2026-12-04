---
name: edge-cases
description: Shared catalog of the project's edge cases — boundary-value and equivalence-class technique, edges whose expected result is still undefined, values and quantities, dates and time zone, domain rules by hard constraint (C-XXX), catalog data and app usage. Read by the architect (to design TC-XXX), the tester (to write them) and both breakers (as attack ideas).
---

# Catálogo de casos de borde

> Lo usan el **architect** (al diseñar los `TC-XXX`), el **tester** (al escribirlos) y los **breakers** (como ideas de ataque), para que todos piensen en los mismos bordes.
> Los valores (topes, porcentajes, metas) **no se copian aquí**: se leen en `_persistence/assumptions.md` (`A-XXX`) en el momento de usarlos.
> Molde de VEGU 2.0. Las secciones 1 y 7 sirven tal cual; las demás traen bordes generales y espacios `COMPLETAR:` que se llenan cuando aparecen las reglas del dominio (Fase 0 y cada slice). Se borra si el proyecto no lo necesita, y se quita de los agentes que lo citan.

## 1. Cómo usar este catálogo
1. Para cada feature, recorre las secciones 3 a 7 y elige **los bordes que le aplican**. No todos aplican siempre.
2. **Valores límite:** para cada tope o límite, prueba **justo debajo, exactamente en el límite y justo encima** (tope − 1, tope y tope + 1).
3. **Clases de equivalencia:** agrupa entradas que se comportan igual (válidos, cero, negativos, texto) y prueba **un representante por grupo**, más sus límites.
4. **Si el resultado esperado de un borde no está definido** en la feature, una restricción o una decisión, **no lo inventes**. El architect lo anota como pregunta; el tester lo reporta como "criterio no verificable"; el breaker lo anota como sospecha.
5. **"Esto no aparece":** antes de exigir que un texto corto **no** aparezca (en archivos, peticiones o salidas), comprueba que la app o el navegador no lo contienen ya; si lo contienen, usa igualdad exacta o una lista cerrada de lo permitido.

## 2. Bordes con regla aún sin definir (preguntar antes de probar)
| Borde | Por qué es un problema |
|---|---|
| _(ninguno por ahora)_ | |

> Cuando el usuario define una regla, se registra en la memoria y la fila sale de esta tabla hacia la sección que corresponda.

## 3. Valores y cantidades
- **Cero**, **uno** (el mínimo positivo) y **negativos**: ¿se aceptan, se rechazan o tienen significado propio?
- **Valores muy grandes:** totales y acumulados por encima del máximo del tipo de dato que se use (p. ej. un entero de 32 bits llega a 2.147.483.647): deben guardarse y sumarse sin desbordarse.
- **Exactitud:** si una regla pide valores exactos, ninguna operación produce decimales sueltos y **la suma de las partes es igual al total**. Un reparto con residuo necesita una regla de redondeo decidida.
- **Entrada del usuario:** con y sin separadores de miles, con símbolo, con espacios, con el separador decimal de su región y el de otra, letras, vacío y solo espacios.
- **Salida:** el formato de la región del usuario, incluidos cero y negativos; ojo con los espacios que no se parten que ponen las funciones estándar de formato.
- **Descripción** (máximo en A-003): vacía, solo espacios, 1 carácter, máximo − 1, máximo y máximo + 1; con espacios al inicio o al final.
- **Dirección larga** (máximo en A-009): máximo − 1, máximo y máximo + 1; sin esquema (`ejemplo.com`), con esquema no web (`ftp://`, `javascript:`), con espacios dentro, solo el esquema (`https://`).
- **Paginación** (tamaño en A-004): 0 enlaces, exactamente una página, una página + 1, la última página con un solo enlace, pedir una página que no existe (0, negativa, mayor que la última, texto); inhabilitar el único enlace de la última página.
- **Código corto** (A-001, A-002): distingue mayúsculas (`aB3xY9` ≠ `ab3xy9`); un código con un carácter de más o de menos, o con caracteres fuera de A-002, se trata como "no encontrado".
- **Código de acceso** (A-005): 5 dígitos, 7 dígitos, letras, espacios, vacío, con ceros a la izquierda (`012345`).

## 4. Fechas y tiempo (zona horaria del usuario, en `AGENTS.md`)
- **Cambio de día y de mes:** un evento a las 11:30 p. m. del último día del mes en la zona del usuario puede ser ya el día siguiente en UTC. Debe quedar en el **día y el mes del usuario**.
- **Largo del mes:** meses de 30 y 31 días, **febrero de 28 y de 29** (años bisiestos).
- **Cambio de año** (diciembre → enero) y lo que cruza el año.
- **Horario de verano**, si la zona del usuario lo tiene.
- **Festivos y días hábiles**, si una regla depende de ellos.
- Primer y último día del periodo, y el **periodo en curso frente a uno cerrado** (¿se puede editar uno cerrado?).
- **Tiempo límite:** una prueba de "en N s o menos" lleva también la cota inferior que fija el plan (la espera mínima); la superior sola deja pasar un tiempo límite de cero.
- **Bogotá no tiene horario de verano** (UTC−5 todo el año): un enlace creado a las 11:30 p. m. hora de Bogotá muestra esa fecha, no la del día siguiente en UTC.
- **Vigencia del código de acceso** (A-006): usarlo justo antes, exactamente al vencer y justo después.
- **Duración de la sesión** (A-007) y **bloqueo por intentos** (A-008): justo antes y justo después del vencimiento; el intento 4, 5 y 6; un intento correcto durante el bloqueo no entra.
- **Fecha de última modificación:** cambia al editar, inhabilitar y restaurar; no cambia al solo abrir o copiar.

## 5. Reglas del dominio (una prueba por restricción dura)
| Restricción | Bordes a probar |
|---|---|
| C-001 Dirección larga válida | `http://` y `https://` válidos; sin esquema, con otro esquema o mal formada se rechazan, al crear y al editar |
| C-002 · C-015 Sin direcciones repetidas | Repetir una activa, repetir una **inhabilitada**, repetir con mayúsculas en el dominio, con `/` final o con espacios (se rechaza); `http` frente a `https`, con y sin `www.`, y otra ruta o parámetro (se acepta); editar un enlace poniéndole la dirección de otro (se rechaza); editar un enlace sin cambiar su propia dirección (se acepta) |
| C-003 Código corto inmutable y único | No hay forma de editarlo (ni en pantalla ni en el servidor); si el código generado ya existe, se genera otro; uno de un enlace inhabilitado no se reutiliza |
| C-004 Descripción obligatoria | Vacía y solo espacios se rechazan; ver límites en la sección 3 |
| C-005 · C-006 Sin borrado; inhabilitados aparte | Cancelar la confirmación no inhabilita; inhabilitado no aparece en el listado ni en la búsqueda, sí en su vista; restaurado vuelve con el mismo código corto y sus datos |
| C-007 Redirección de inhabilitado o inexistente | Inhabilitado muestra "Enlace inhabilitado"; inexistente muestra "Enlace no encontrado"; al restaurarlo vuelve a redirigir |
| C-008 Búsqueda | Parcial, sin mayúsculas ni tildes (`bogota` encuentra "Bogotá"); un enlace que coincide en la descripción y en la dirección aparece una sola vez, en el primer grupo; caracteres especiales (`%`, `_`, `'`) se buscan como texto; búsqueda vacía o solo espacios muestra todos |
| C-017 Inhabilitado no se edita | La vista de inhabilitados no ofrece editar; editar un inhabilitado directo en el servidor se rechaza; al restaurarlo, sí se edita |
| C-009 Paginación | Ver la sección 3; cambiar la búsqueda vuelve a la página 1 |
| C-011 · C-012 Acceso | Otro correo no recibe código (y la pantalla no revela si el correo existe); código vencido o ya usado se rechaza; tras pedir uno nuevo, el anterior se rechaza (C-016); sin sesión, todo menos la redirección pide entrar; la redirección funciona sin sesión |

## 6. Catálogo y datos
- **Nombres repetidos en grupos distintos:** la app debe distinguirlos siempre, también al buscar y al mostrar.
- **Registro inactivo:** no recibe datos nuevos, pero su historial se conserva y se sigue viendo.
- **Textos:** tildes, ñ, mayúsculas y minúsculas, espacios al inicio o al final, nombres muy largos, emojis.
- **IDs estables:** renombrar no cambia el ID ni rompe el historial.
- No hay datos maestros (catálogo): los enlaces los crea el usuario.

## 7. Uso de la app
- **Doble clic o doble envío:** se registra **una sola** vez.
- **Sesión vencida** a mitad de una tarea: no se pierde el dato en silencio.
- **Otro usuario o sin sesión:** no ve ni crea datos que no le corresponden.
- **Dos dispositivos a la vez:** dos cambios casi simultáneos sobre el mismo registro.
- **Sin conexión:** qué pasa al guardar sin internet, según lo que defina la feature. Si la app guarda una copia con versiones (para usar sin conexión, caché): dos aperturas que se cruzan, con demoras distintas, y una red a medias (un archivo que falla o tarda), no solo toda la red cortada.
- **Pantallas:** el dispositivo más pequeño que se soporta, teclado abierto tapando el botón, escritorio.
- **Tamaño que se ajusta al contenido:** en su tope, medir en el límite y pasado el límite y comprobar que hay contenido escondido; y que el tamaño **vuelve** al del estado vacío por cada camino que cambia el contenido (borrar, reemplazar, deshacer, recargar, volver atrás).
- **Volver atrás, deshacer y rehacer** en una pantalla que reescribe un campo: comparar con un campo sin la app; cada prueba de deshacer tiene un caso en que el contenido sí cambia; y un "todo quedó vacío" se comprueba también por dentro, con una acción posterior que use el estado guardado (p. ej. un rechazo o un deshacer justo después).
- **Estados:** vacío (primer uso), cargando, error y éxito.
