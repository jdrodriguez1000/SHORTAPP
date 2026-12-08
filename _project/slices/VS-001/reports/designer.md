# Trabajo A — alternativas
**Fecha:** 2026-12-06 · **Trabajo:** Sistema de diseño (primera parte: alternativas para elegir)

## Resumen
Tres alternativas concretas de sistema de diseño, cada una en modo claro y oscuro, con la paleta como tokens por uso, la tipografía, los espacios y formas, y las mismas cuatro muestras de componentes (botón principal y su estado "enviando", campo con error, aviso y tarjeta de resultado con **Copiar**). Cada alternativa trae su tabla de contraste calculado (15 pares × 2 modos). Todas cumplen WCAG AA. No escribí `_project/design-system.md` ni la sección 5 de las features: eso viene cuando el usuario elija.

## Archivos creados o modificados
- `_project/design/sistema/alternativa-a.html`: **Azul tinta**. Grises azulados fríos, botón azul y letra del sistema. Es la opción más conocida y "segura".
- `_project/design/sistema/alternativa-b.html`: **Piedra y petróleo**. Grises cálidos, botón verde petróleo, títulos con serifa (Georgia) y esquinas más redondeadas. Tiene un aire editorial.
- `_project/design/sistema/alternativa-c.html`: **Grafito**. Blanco, negro y grises neutros. El botón principal es negro en modo claro y blanco en modo oscuro. El color se reserva para los estados (error, aviso, éxito) y para el foco violeta. Es la más sobria.
- `_project/slices/VS-001/reports/designer.md`: este reporte.

## Cómo revisar
- Abra los tres archivos en el navegador del portátil, uno tras otro, con la ventana maximizada. Cada uno abre en **"Lado a lado"** (claro a la izquierda, oscuro a la derecha). Arriba hay botones para ver **"Solo claro"** o **"Solo oscuro"** a todo el ancho.
- Para comparar, mire en las tres:
  1. **El botón "Acortar"**: ¿se ve claramente como la acción principal?
  2. **El campo "Descripción" con error**: el borde rojo, el icono y el mensaje.
  3. **El aviso ámbar** ("Esta dirección ya está guardada.").
  4. **La tarjeta de resultado**: pulse **Copiar**. Aparece la confirmación en verde y la dirección queda copiada de verdad, así que puede pegarla.
  5. **El modo oscuro**: ¿le resulta cómodo y elegante?
- Pase con la tecla **Tab** por los campos y botones para ver el **anillo de foco**, el contorno que muestra dónde está el cursor del teclado. El campo "Dirección larga" ya lo muestra fijo como ejemplo.
- Debajo de las muestras está la ficha de cada alternativa: la idea, la tabla de tokens con su muestra de color, la tabla de contraste y la tipografía.
- En la vista "Lado a lado", cada mitad es más angosta que la pantalla real, así que el botón **Copiar** **puede** pasar debajo de la dirección corta. En "Solo claro" o "Solo oscuro" cabe al lado. Las dos formas son válidas, y el comportamiento final en el celular se define en la segunda parte.
- Los textos de las muestras son **de ejemplo** y están escritos sin tú ni usted. Los textos exactos se fijan en la sección 5 de cada feature.

## Hallazgos (solo en revisión visual)
No aplica (trabajo A).

## Preguntas para el usuario
- **¿Cuál alternativa elige: A, B o C?** También puede combinarlas, por ejemplo la paleta de una con la tipografía de otra.
  - **Mi recomendación: C "Grafito".** Es la que mejor responde a "sobrio pero elegante". Como el resto de la pantalla es neutro, un error en rojo o un aviso en ámbar saltan a la vista de inmediato. El modo oscuro queda muy limpio y es la que mejor se ve en los dos modos.
  - **Su contra:** tiene poca personalidad de color. El botón principal se distingue por ser negro (o blanco en modo oscuro), no por un color de marca. A algunas personas les parece "demasiado seria".
  - **Si prefiere algo con más carácter:** la **B**. Su contra es que el verde petróleo del botón se parece al verde de "éxito". Nunca se confunden en el significado, porque la confirmación siempre lleva ✓ y texto, pero a simple vista son de la misma familia.
  - **La A** es la opción más segura y familiar, pero también la menos elegante.
- **Letra del sistema o letra descargada:** las tres usan las letras que ya trae el computador (Segoe UI y Consolas en Windows, sus equivalentes en Mac). Así cargan al instante y no dependen de un servicio externo. La contra es que la letra se ve un poco distinta en Windows, en Mac y en el celular. **Recomiendo la letra del sistema.** Si prefiere una letra idéntica en todos los equipos (por ejemplo, Inter), se puede, pero agrega una descarga.
- **Para adelantar la segunda parte:** ¿cómo prefiere que la app le hable, de **tú** ("Escribe una descripción") o de **usted** ("Escriba una descripción")? **Recomiendo tú**, porque la app es personal y solo la usa usted. Esto fija el tono de todos los mensajes.

## Decisiones o lecciones propuestas
- **Propuesta de decisión (cuando el usuario elija):** "Sistema de diseño de ShortApp = alternativa X, con modo claro y oscuro, el portátil como dispositivo principal (el celular sin desbordes) y la letra del sistema". Razón: es la base de `_project/design-system.md` y de todas las pantallas.
- **Propuesta:** la dirección corta siempre se muestra en letra de ancho fijo. Razón: los códigos distinguen mayúsculas (`aB3xY9` ≠ `ab3xy9`, C-003), y en esa letra `l`, `I`, `1`, `0` y `O` no se confunden. Aplica el principio "el dato importante siempre legible".
- **Nota para la segunda parte:** la §5 de F-001 dice "Celular primero" y la de F-002 dice que la página se abre "casi siempre en el celular". Las corregiré a "portátil primero, celular sin desbordes", según la preferencia del usuario del 2026-12-06.

## Autorrevisión
**Trabajo:** A (primera parte: alternativas) · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Todas las secciones obligatorias del skill design-system | ✅ en lo que pide esta primera parte | Cada alternativa cubre lo que el paquete pide para elegir: tokens de color (§2), tipografía (§3), espacios y formas (§4), muestra de componentes (§5) y accesibilidad aplicada (foco, 44 px, etiquetas, nunca solo color). Principios, valores del dominio, navegación, textos e historial son de la segunda parte, cuando se escriba `design-system.md` (el paquete prohíbe escribirlo ahora). |
| 2 | Cada color tiene su versión clara y oscura | ✅ | Los 15 tokens de color de cada archivo tienen valor en `.theme-light` y en `.theme-dark`, y aparecen en las columnas "Claro" y "Oscuro" de la tabla de tokens. |
| 3 | Cada par de texto y fondo tiene su contraste calculado | ✅ | 15 pares × 2 modos × 3 alternativas, calculados con la fórmula de luminancia de WCAG 2 y redondeados hacia abajo. Mínimos: texto 4,5:1 y bordes o foco 3:1. El par más justo es `border-input`/`surface` en C oscuro: 3,6 frente a 3. En texto, el más justo es `success`/`surface` en A claro: 4,7 frente a 4,5. Los cálculos son a mano: **sugiero que el Manager verifique 2 o 3 pares con una herramienta de contraste**. `border` y `warning-border` son decorativos y quedan declarados sin mínimo. |
| 4 | El usuario elige entre alternativas concretas, no sobre una descripción | ✅ (pendiente de su elección) | Tres maquetas HTML que se pueden abrir, con los dos modos y componentes que responden a los clics. La elección queda en "Preguntas para el usuario". |

**Otros controles hechos:**
- Las tres maquetas usan solo tokens en sus componentes. Los valores escritos a mano están solo en el bloque "VISOR", que no es parte del diseño, y en las muestras de color de la ficha.
- Los estados nunca se marcan solo con color: el error lleva icono y texto, el aviso lleva icono triangular y texto, y la confirmación lleva ✓ y texto.
- Todos los controles tienen 44 px de alto mínimo.
- Todos los campos tienen etiqueta visible, y el error está enlazado al campo con `aria-describedby`.
- La rueda de "enviando" se queda quieta si el sistema pide reducir el movimiento.

**Lo que no pude verificar:** no puedo tomar capturas. El Manager debe tomarlas en el portátil, al menos de "Lado a lado" en cada alternativa, para confirmar cómo se ven la letra y el foco en Windows.

STATUS: DONE

# Trabajo A — sistema de diseño
**Fecha:** 2026-12-06 · **Trabajo:** Sistema de diseño

## Resumen
Escribí `_project/design-system.md` a partir de la alternativa C "Grafito", que el usuario eligió tal cual. Incluye modo claro y oscuro (la app sigue el modo del sistema), letra del sistema con ancho fijo para la dirección corta, trato de usted y el portátil como dispositivo principal, con el celular desde 320 px. Tiene las 10 secciones obligatorias. Agregué lo mínimo que piden F-001 y F-002: los tokens `danger-surface` y `danger-border` (error general), `width-message`, y los componentes `ShortUrlResult` y `MessagePage`. Las alternativas A, B y C siguen en `_project/design/sistema/`, sin cambios.

## Archivos creados o modificados
- `_project/design-system.md`: el sistema de diseño completo (versión 1).

## Cómo revisar
- Lea `_project/design-system.md`. Lo nuevo frente a la alternativa C que vio:
  1. La tabla de **anchos** (sección 1): tres tramos y en qué ancho se comprueba cada uno.
  2. El **error general** en rojo (`danger-surface`).
  3. Los **valores del dominio** (sección 6): la dirección corta nunca se recorta, y los campos sin límite de caracteres escondido.
  4. Los **textos** (sección 8): usted y los verbos de toda la app.

## Hallazgos (solo en revisión visual)
No aplica.

## Preguntas para el usuario
- **¿Aprueba el sistema de diseño?** Hay una decisión que tomé y conviene confirmar: la app **sigue el modo claro u oscuro del sistema** y no tiene interruptor propio. Es lo más simple. Si quiere un interruptor dentro de la app, sería una funcionalidad nueva para otra slice.

## Decisiones o lecciones propuestas
- **D-propuesta:** "Sistema de diseño = alternativa C 'Grafito' (`_project/design-system.md` v1): claro y oscuro según el sistema, letra del sistema, trato de usted, portátil primero y celular desde 320 px". Razón: elección del usuario del 2026-12-06.
- **Para el stack (D-004):** la columna "base en la librería" de los componentes queda "Por decidir". Se completa cuando el planner confirme la librería.

## Autorrevisión
**Trabajo:** A · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Todas las secciones obligatorias del skill | ✅ | Secciones 1 a 10 en el orden del skill: principios, tokens, tipografía, espacios y formas, componentes, valores del dominio, navegación, textos, accesibilidad e historial |
| 2 | Cada color en claro y oscuro | ✅ | Los 17 tokens de la tabla de la sección 2 tienen columna "Claro" y "Oscuro" |
| 3 | Contraste calculado de cada par | ✅ | Columna "Contraste verificado" con la cifra por par y por modo. Pares nuevos: `danger`/`danger-surface` 5,9 (claro) y 5,8 (oscuro), con #FEF2F2 (L 0,910) y #450A0A (L 0,015). Estos dos **no** están entre los 9 que verificó el Manager: conviene comprobarlos |
| 4 | El usuario eligió entre alternativas concretas | ✅ | Eligió la C a partir de las maquetas `alternativa-a/b/c.html` (2026-12-06) |

# Trabajo B — F-001 y F-002
**Fecha:** 2026-12-06 · **Trabajo:** Diseño de feature

## Resumen
Completé la sección 5 de F-001 (13 estados) y de F-002 (3 estados). Cada estado tiene su disparador, el foco, los textos exactos de usted para CA-4 a CA-9 y CA-17, los anchos comprobados y las transiciones con su prueba. La ventana de usuario y clave queda descrita como **ventana propia del navegador**. Hice las dos maquetas, con selector de estado, de ancho (1440, 1366, 1024, 640, 390 y 320) y de modo. En las dos features, "Celular primero" quedó corregido por "portátil primero; celular sin desbordes". No toqué las secciones 1 a 4 ni 6 a 9.

## Archivos creados o modificados
- `_project/features/F-001.md`: solo la §5 (5.1 a 5.7).
- `_project/features/F-002.md`: solo la §5 (5.1 a 5.7).
- `_project/design/F-001/mockup.html`: 13 estados, 6 tamaños y 2 modos. **Copiar** copia de verdad y pasa al estado 13.
- `_project/design/F-002/mockup.html`: 3 estados, 6 tamaños y 2 modos.

## Cómo revisar
- Abra cada maqueta en el navegador del portátil. Arriba hay tres filas de botones: **Estado**, **Ancho** y **Modo**. El contorno violeta marca dónde queda el foco en cada estado.
- **Capturas que pido al Manager:**
  - **F-001:** los 13 estados en **1440 × 900, modo claro**. Los estados 3, 5, 9, 10, 12 y 13 también en **1440 × 900, modo oscuro**; en **1024 × 768**, claro (los dos casos posibles de **Copiar**: al lado o debajo); en **640 × 900**, claro; y en **320 × 568**, claro y oscuro. El estado 12 también en **1366 × 768**, claro, para ver si el resultado queda bajo el borde de la ventana. El estado 6 en **320 × 568**, para confirmar que la dirección de más de 2048 caracteres no desborda.
  - **F-002:** los estados 2 y 3 en **1440 × 900**, **1024 × 768**, **640 × 900** y **320 × 568**, en claro y en oscuro.
  - En cada captura de 320, compruebe que no hay barra de desplazamiento horizontal dentro del marco.
- **Qué mirar:** que los textos se lean completos, que la dirección corta pase de línea sin "…" en 320, y que en celular **Acortar** y **Copiar** vayan a todo el ancho.

## Hallazgos (solo en revisión visual)
No aplica.

## Preguntas para el usuario
- **Página "Acceso restringido" (F-001, estado 2):** aparece si pulsa **Cancelar** en la ventana de usuario y clave. ¿Le parece bien el texto? Recomiendo dejarlo así; desaparece en VS-002, cuando llegue el código por correo.
- **Página "No se pudo abrir el enlace" (F-002, estado 3):** es el estado de error que pide el sistema de diseño, para cuando el servidor falla. **Recomiendo construirla en esta slice**, porque es muy pequeña. Su contra es que suma algo al plan; si prefiere, pasa a "Bordes que esperan".
- **Enter en "Dirección larga" pasa a "Descripción" sin enviar.** Así, si pega la dirección y pulsa Enter, no recibe un error de "descripción obligatoria". ¿Lo aprueba? Recomiendo sí.

## Decisiones o lecciones propuestas
- **Para el planner** (no es decisión mía, lo anoto en el diseño):
  1. El servidor debe devolver el error de **cada campo**, para poder mostrar los dos a la vez (estado 9).
  2. El botón **Acortar** no acepta otro clic mientras envía (estado 4). Esto toca el borde que espera "Doble clic en Acortar": evita el segundo envío desde la pantalla, pero **no** resuelve qué se ve si de todos modos llegan dos.
  3. El estado 11 (error general) conserva lo escrito. Esto responde en parte el borde "Acortar sin conexión": lo escrito no se pierde.
  4. Si copiar falla, no se muestra la confirmación (el borde sigue en VS-003).
- **Lección propuesta:** en las maquetas, usar reglas de **contenedor** (`@container`) en lugar de `@media`, para que el marco de cada ancho se comporte como la pantalla real dentro de la misma ventana. El código usará `@media (max-width: 639px)`.

## Autorrevisión
**Trabajo:** B · **Rondas:** 2 · **Ronda 1:** 1 ❌ → faltaba decir qué pasa con los mensajes mientras el usuario corrige; agregado en F-001 §5.2 ("siguen visibles mientras escribe; desaparecen al pulsar Acortar"). · **Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada CA visible tiene su elemento o estado | ✅ | CA-1 → estados 1 y 2 · CA-3 → estado 12 · CA-4 → estado 13 · CA-5 → 5 · CA-6 → 6 · CA-7 → 7 · CA-8 → 8 · CA-9 → 10 · CA-14 → formulario sin campo de código (§5.1) · CA-16 y CA-18 → F-002 estado 1 (sin pantalla) · CA-17 → F-002 estado 2. CA-2, 10, 11, 12, 13 y 15 no se ven en pantalla |
| 2 | Todos los estados con disparador y dibujo | ✅ | F-001 §5.2: 13 filas con "Qué lo provoca" y "Dónde está dibujado" (vacío = 3, enviando/cargando = 4, error = 5 a 9 y 11, éxito = 12 y 13, propios = 1, 2 y 10). F-002 §5.2: 3 filas; vacío y cargando declarados "no aplican" con su motivo |
| 3 | Textos exactos, con tildes, y coinciden con los CA | ✅ | Búsqueda de los 12 textos de error, aviso y confirmación en las maquetas y en §5.3: idénticos (F-001 mockup, líneas 163 a 179; F-002 mockup, líneas 87 y 88). Todos en usted ("Escriba", "Revise", "Recargue", "Inténtelo") |
| 4 | Mismo verbo para la misma acción | ✅ | No hay features aprobadas antes. Verbos fijados en design-system §8: Acortar, Copiar (y los reservados). En las maquetas solo aparecen "Acortar", "Acortando…" y "Copiar" |
| 5 | Solo tokens en la maqueta | ✅ | Los componentes usan solo `var(--…)`. Lo escrito a mano está solo en el bloque "VISOR" y en la **ilustración de la ventana del navegador** (que no es diseño nuestro, marcada así). Dos valores de forma sin token, a propósito: `border-radius: 50%` de la rueda de carga (círculo) y su giro de 0,8 s |
| 6 | Contraste, zonas táctiles, etiquetas, nunca solo color, foco | ✅ | Par nuevo `danger`/`danger-surface`: 5,9 (claro) y 5,8 (oscuro), frente a 4,5. Los demás pares son los ya aprobados. Controles: 2 campos y 2 botones con `size-control` de 44 px. Etiquetas `<label for>` en los 2 campos. Error, aviso y confirmación con icono y texto. Anillo `focus-ring` en campos y botones |
| 7 | Cuentas de "cabe" en el más angosto de cada tramo | ✅ | F-001 §5.5 y F-002 §5.5: 1024 y 640 (542 px útiles en la tarjeta, la dirección corta ocupa entre 411 y 449 px y **Copiar** unos 100 px) y 320 (254 px útiles: la dirección corta pasa a 2 líneas; botones a todo el ancho) |
| 8 | Lo que depende del ancho de la letra dice "puede" con los dos casos | ✅ | Copiar al lado o debajo en 1024 y 640 (Consolas o Cascadia, y dominio real). "Enlace no encontrado" en 1 o 2 líneas en 320. Resultado bajo el borde de la ventana en 1366 × 768 |
| 9 | Cada transición con su comprobación | ✅ | F-001 §5.6: 6 transiciones con prueba E2E o captura. F-002 §5.6: 3 |
| 10 | Lo que solo confirma el dispositivo real, listado | ✅ | F-001 §5.7 (letra, foco, ventana del navegador, teclado de dirección web sin mayúscula inicial, Enter "Siguiente" y "Ir", cierre del teclado, copiar en el celular, modo oscuro) y F-002 §5.7 |
| 11 | Formato de los valores del dominio | ✅ | Dirección corta completa con `https://`, en `font-mono`, sin recortar (design-system §6). Límites "150" y "2048" tal cual. No se muestran fechas en VS-001 |
| 12 | Componentes nuevos en design-system.md y avisados | ✅ | `ShortUrlResult`, `MessagePage`, `Alert` `danger` y los tokens `danger-surface`, `danger-border` y `width-message`, en design-system §2, §4, §5 y §10 (historial) |
| 13 | Solo edité §5; nada fuera de la slice | ✅ | Las ediciones reemplazan solo el bloque de §5 de cada feature. Lo que podría verse como agregado (página "Acceso restringido" y "No se pudo abrir el enlace") son estados de pantallas que ya están en la slice, y quedan como preguntas al usuario y al planner |
| 14 | Línea `Aprobación del diseño: Pendiente` | ✅ | F-001 línea 38 y F-002 línea 28 |
| 15 | ¿El tester y el coder pueden trabajar sin preguntarme? | ✅ | Sí, en cada estado: disparador, qué se ve, foco y texto exacto. Atributos de los campos (`novalidate`, sin `maxlength`, `inputmode`, `enterkeyhint`). Comportamiento de Enter, cuándo desaparecen los mensajes y qué pasa si copiar falla. Lo que no puedo fijar (la respuesta del servidor con el error por campo) quedó como pedido al planner |
| 16 | Prueba del usuario real | ✅ | F-001: "El dueño pega la dirección, pulsa Enter, escribe la descripción, pulsa Enter y luego Copiar: 4 acciones, porque el foco lo lleva solo". Principio 2 (tarea frecuente en pocos pasos). F-002: "Quien abre un código equivocado lee en una línea qué pasó y que revise las mayúsculas". Principio 5 (nada ambiguo) |

STATUS: DONE

# Trabajo C - Lote 1
**Fecha:** 2026-12-07 · **Trabajo:** Revisión visual · **Pantalla:** inicio (`/`), paso P-1

## Resumen
La cabecera del inicio coincide con lo aprobado en los dos modos y en los dos anchos capturados: marca "ShortApp" sola (`AppHeader` sin sección), letra semibold de unos 18 px, línea inferior fina y márgenes iguales a la maqueta (24 px en portátil, 16 px en celular). **No hay bloqueantes.** Dos observaciones de proceso: tres capturas salieron del servidor de desarrollo (se ve el botón redondo "N" de Next.js, que no existe en la app publicada) y faltan capturas en 640 y 1024 px, los anchos más angostos de los tramos intermedio y portátil.

## Archivos creados o modificados
- `_project/slices/VS-001/reports/designer.md` — esta sección (agregada al final; no cambié nada más).

## Cómo revisar
- Abrir las 4 capturas de `_project/slices/VS-001/evidence/capturas/lote-1/` y compararlas con la cabecera de `_project/design/F-001/mockup.html` (estado "Enlace no encontrado", que usa la misma cabecera sin sección).
- Fuentes del diseño aprobado: `design-system.md` §1 (anchos), §2 (`bg`, `text`, `border`), §3 (`text-lg`, `weight-semibold`, `tracking-title`), §4 (`space-3`, `space-4`, `space-5`) y §5 (`AppHeader` sin sección); maqueta líneas 47 a 49 y 102 a 103; `plan.md` §6.3.

### Lo que mido en las capturas (cuentas en píxeles de la captura)
| Medida | Diseño aprobado | 1366 (claro y oscuro) | 320 (claro y oscuro) |
|---|---|---|---|
| Alto de la cabecera hasta la línea | relleno vertical + 27 px de línea (`text-lg` 18 px × `leading-normal` 1,5) | línea en y ≈ 59 → 16 + 27 + 16 = 59 (`space-4`) ✅ | línea en y ≈ 51 → 12 + 27 + 12 = 51 (`space-3`, regla de celular) ✅ |
| Margen izquierdo de la marca | `space-5` 24 px (portátil) · `space-4` 16 px (< 640 px) | x ≈ 24 ✅ | x ≈ 16 ✅ |
| Marca | "ShortApp", `text-lg`, semibold, sin sección | ✅ | ✅ |
| Línea inferior | 1 px, `border` (#E4E4E7 claro · #27272A oscuro) | gris claro sobre blanco · gris oscuro sobre casi negro ✅ (a ojo) | ✅ (a ojo) |
| Fondo y texto | `bg` / `text` | blanco / casi negro · casi negro / casi blanco ✅ (a ojo) | ✅ (a ojo) |

## Matriz de la revisión (design-system, skill §9) — pantalla de inicio, estado único "cargada"
El inicio no tiene diseño propio (D-013, `plan.md` §6.3): solo la cabecera. Por eso tiene **un solo estado** (página cargada); vacío, cargando, error y éxito no están definidos para esta pantalla y no se exigen.

| # | Fila | 1366 claro | 1366 oscuro | 320 claro | 320 oscuro | 1024 (portátil, más angosto) | 640 (intermedio, más angosto) |
|---|---|---|---|---|---|---|---|
| 1 | Estructura y orden | ✅ solo `AppHeader` sin sección, línea inferior, resto vacío | ✅ | ✅ | ✅ | Sin captura | Sin captura |
| 2 | Textos exactos | ✅ "ShortApp" (§6.3); título de la pestaña `ShortApp` verificado por el Manager con curl (`previsualizacion.md`), no visible en la captura | ✅ | ✅ | ✅ | Sin captura | Sin captura |
| 3 | Todos los estados | ✅ estado único | ✅ | ✅ | ✅ | — | — |
| 4 | Valores del dominio | No aplica (no hay) | No aplica | No aplica | No aplica | No aplica | No aplica |
| 5 | Solo tokens | ✅ medidas = `space-4`/`space-5`/`text-lg`; colores coinciden a ojo con `bg`, `text`, `border` | ✅ | ✅ `space-3`/`space-4` | ✅ | Sin captura | Sin captura |
| 6 | Accesibilidad | ✅ `text`/`bg` 17,7:1 (par aprobado); no hay controles, campos ni estados de color en la app; `lang="es-CO"` verificado por el Manager | ✅ `text`/`bg` 19,0:1 | ✅ | ✅ | — | — |
| 7 | Anchos sin desborde | ✅ sin desplazamiento horizontal | ✅ | ✅ sin desplazamiento horizontal (también lo confirmó el usuario en su celular) | ✅ | Sin captura (ver hallazgo 2) | Sin captura (ver hallazgo 2) |
| 8 | Detalles finos | ✅ | ✅ (botón "N" de desarrollo, ver hallazgo 1) | ✅ (ídem) | ✅ (ídem) | — | — |

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| 1 | Inicio — `inicio-1366-oscuro.png`, `inicio-320-claro.png`, `inicio-320-oscuro.png` | Abajo a la izquierda aparece un botón redondo con "N": es el indicador de herramientas de **desarrollo** de Next.js, no un elemento de la app; sale solo con `npm run dev` y no existe en la previsualización ni en producción. No contradice el diseño aprobado, pero ensucia la evidencia y en 320 px tapa una zona donde en el panel habrá contenido. Propuesta: tomar las capturas de revisión desde la previsualización de Vercel o con `npm run build` + `npm start` | Mejora futura (proceso de evidencia) |
| 2 | Inicio — faltan capturas | No hay captura en **1024 px** ni en **640 px** (los más angostos de los tramos portátil e intermedio, design-system §1). Con una cabecera de una sola palabra el riesgo es mínimo: en 1024 se espera lo mismo que en 1366, y en 640 el relleno de portátil (24 px) porque la regla de celular empieza en 639 px. Pido que desde el lote 2 (panel) las capturas incluyan 1024, 640 y 320; para este lote basta que el Manager mire 640 y 639 al tomar las del lote 2 | Mejora futura |

No hay **Bloqueantes**.

## Lo que solo el dispositivo real confirma
- Letra **Segoe UI** en el portátil del usuario (la captura se parece, pero depende de las letras instaladas).
- Modo oscuro siguiendo el sistema: **ya confirmado** por el usuario en el portátil (`previsualizacion.md`, línea 7). En el celular aún no se confirmó.
- Que no aparezca el indicador "N" en la dirección publicada (el usuario puede mirarlo de paso en el celular).
- El título de la pestaña `ShortApp` en el navegador del usuario.
- Ampliación al 200 % sin desplazamiento horizontal (design-system §9): no se ve en una captura; prueba rápida con Ctrl + "+" en el portátil.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- **Lección propuesta (proceso):** las capturas de revisión visual se toman de la app compilada (previsualización o `npm run build` + `npm start`), no de `npm run dev`, para que no aparezcan herramientas de desarrollo — evita confundir el indicador de Next.js con un elemento de la app.
- **Lección propuesta (proceso):** el juego de capturas de cada pantalla incluye los anchos más angostos de cada tramo (1024, 640, 320) además de 1366 — la matriz de revisión los exige.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de §9 en cada estado y cada ancho, con matriz completa | ✅ | Matriz de 8 filas × 6 anchos (4 capturados, 1024 y 640 marcados "Sin captura" y llevados a hallazgo 2); estado único justificado por D-013 y `plan.md` §6.3 |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | Hallazgo 1 cita 3 capturas y el diseño (la cabecera de la maqueta no tiene ese botón); hallazgo 2 cita design-system §1 (tramos) |
| 3 | Ningún Bloqueante basado en algo fuera del diseño aprobado | ✅ | 0 bloqueantes; los dos hallazgos son de proceso y quedan como mejora futura |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | Sección "Lo que solo el dispositivo real confirma": 5 puntos |

STATUS: DONE

# Trabajo C - Lote 2
**Fecha:** 2026-12-07 · **Trabajo:** Revisión visual · **Pantallas:** "Acceso restringido" (F-001, estado 2) y panel `/admin` en su forma de P-3 (cabecera, título y texto de apoyo)

## Resumen
Revisé las 16 capturas del lote 2: 4 anchos (1366, 1024, 640 y 320) × 2 modos × 2 pantallas. Las dos pantallas coinciden con lo aprobado en estructura, textos, medidas y colores, en todos los anchos y en los dos modos. **No hay bloqueantes ni mejoras futuras.** Ya se corrigieron las dos observaciones del lote 1: las capturas salen de la app compilada, sin el botón "N", y ahora incluyen 1024 y 640. Quedan algunos puntos que una captura no puede mostrar (título de la pestaña, ampliación al 200 %). Los dejé listados para comprobarlos en el dispositivo real o con curl.

## Archivos creados o modificados
- `_project/slices/VS-001/reports/designer.md`: esta sección, agregada al final sin cambiar nada de lo anterior.

## Cómo revisar
- Capturas: `_project/slices/VS-001/evidence/capturas/lote-2/acceso-restringido-*.png` y `panel-p3-*.png`.
- Diseño aprobado contra el que comparé:
  - `design-system.md`: §1 (tramos de ancho), §2 (`bg`, `text`, `text-muted`, `border`), §3 (`text-2xl`, `text-xl`, `text-lg`, `text-sm`), §4 (espacios, `width-content` y `width-message`), §5 (`AppHeader`, `PageTitle`, `MessagePage`) y §9.
  - F-001: §5.1 (bocetos B y C), §5.2 (estados 1 a 3) y §5.3.
  - Maqueta `_project/design/F-001/mockup.html`, líneas 47 a 58 y 100 a 107.
  - `plan.md`: §6.1 (textos), §5.4 y §5.5.

### Medidas en las capturas (píxeles de la captura frente a lo que da la maqueta con sus tokens)
| Medida | Regla aprobada | 1366 | 1024 | 640 | 320 |
|---|---|---|---|---|---|
| Línea de la cabecera | `space-4` arriba y abajo (`space-3` < 640) + 27 px de línea | y ≈ 59 ✅ | y ≈ 59 ✅ | y ≈ 59 ✅ (a 640 aún rige portátil) | y ≈ 51 ✅ |
| Marca y sección | Marca en x = `space-5` (24) o `space-4` (16 en < 640). Separación `space-3` (12) con "Panel" en `text-sm`, `text-muted` y alineada por la base del texto | x 24 · "Panel" en x ≈ 112 ✅ | ✅ | ✅ | x 16 · "Panel" en x ≈ 104 ✅ |
| Columna de "Acceso restringido" (`MessagePage`) | `width-message` 480 centrada, relleno lateral `space-5` (`space-4` < 640). Inicio del texto = (ancho − 480) / 2 + 24 | 467 esperado → x ≈ 467 ✅ | 296 → x ≈ 296 ✅ | 104 → x ≈ 104 ✅ | 16 → x ≈ 16 ✅ |
| Arriba del h1, "Acceso restringido" | `space-7` 48 (`space-6` 32 < 640) bajo la línea | h1 empieza en y ≈ 107 (59 + 48) ✅ | ✅ | ✅ | y ≈ 83 (51 + 32) ✅ |
| Columna del panel (`app-main`) | `width-content` 640 centrada, relleno `space-5` (`space-4` < 640). Inicio = (ancho − 640) / 2 + 24 | 387 → x ≈ 387 ✅ | 216 → x ≈ 216 ✅ | 24 → x ≈ 24, el texto termina en x ≈ 616 = 640 − 24 ✅ | 16 → x ≈ 16 ✅ |
| Arriba del h1 del panel | `space-6` 32 (`space-5` 24 < 640) | y ≈ 91 ✅ | ✅ | ✅ | y ≈ 75 ✅ |
| Tamaño del h1 | `text-2xl` 28 (`text-xl` 22 < 640), semibold | 28 ✅ | 28 ✅ | 28 ✅ | 22 ✅ (más chico, a ojo y por altura de línea) |
| Título → texto | `space-3` 12 en `MessagePage` · `space-2` 8 en `PageTitle` del panel | ✅ | ✅ | ✅ | ✅ |
| Texto de apoyo | `text-base` 16, `leading-normal` (24 px por línea), `text-muted` | líneas a 24 px ✅ | ✅ | ✅ | ✅ |

## Matriz de la revisión (skill design-system §9)

**Estados de este lote:**
- **Estado 2 "Acceso restringido":** se exige completo.
- **Panel:** solo la parte de P-3. El estado 3 (vacío, con el formulario) llega en P-4 y no se exige aquí. Sí se exige que la cabecera y el `PageTitle` ya coincidan con el boceto C.
- **Estado 1 (ventana del navegador):** no se puede capturar, y el diseño no la define porque la pone el navegador (§5.1 A). La confirmó el usuario en su portátil y en su celular (`evidence/lote-2/previsualizacion.md`, puntos 1 a 4).

### Estado 2 — "Acceso restringido"
| # | Fila | 1366 claro | 1366 oscuro | 1024 claro | 1024 oscuro | 640 claro | 640 oscuro | 320 claro | 320 oscuro |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Estructura y orden | ✅ `AppHeader` sin sección → línea → h1 → texto (boceto B, `MessagePage`). Sin enlaces ni botones | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | Textos exactos | ✅ "ShortApp" · "Acceso restringido" · "Para entrar al panel se necesitan el usuario y la clave. Recargue la página para volver a intentarlo." = plan §6.1 y F-001 §5.3, con tildes ("página") | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Todos los estados | ✅ estado 2 construido; estado 1 confirmado en el dispositivo real | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | Valores del dominio | No aplica (no hay valores) | — | — | — | — | — | — | — |
| 5 | Solo tokens | ✅ medidas = `width-message`, `space-5`/`space-7`, `text-2xl`. Colores a ojo = `bg`, `text`, `text-muted` y `border` | ✅ oscuro: `bg` #09090B, `text`, `text-muted` gris claro | ✅ | ✅ | ✅ | ✅ | ✅ `space-4`/`space-6`, `text-xl` | ✅ |
| 6 | Accesibilidad | ✅ `text`/`bg` 17,7 y `text-muted`/`bg` 7,7 (pares aprobados). No hay controles ni estados de color. Hay h1 | ✅ 19,0 y 7,7 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 7 | Anchos sin desborde | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ el texto pasa a 3 líneas por palabras; nada cortado | ✅ |
| 8 | Detalles finos | ✅ sin indicador "N" | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

### Panel `/admin` (forma de P-3: cabecera, título y texto de apoyo)
| # | Fila | 1366 claro | 1366 oscuro | 1024 claro | 1024 oscuro | 640 claro | 640 oscuro | 320 claro | 320 oscuro |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Estructura y orden | ✅ `AppHeader` con sección → línea → h1 → texto de apoyo, en la columna de 640 (boceto C, parte superior). La tarjeta del formulario llega en P-4 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | Textos exactos | ✅ "ShortApp" · "Panel" · "Acortar un enlace" · "Escriba la dirección larga y una descripción. ShortApp le entrega una dirección corta para copiar y compartir." = plan §6.1 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Todos los estados | ✅ lo que P-3 debe mostrar. El estado 3 queda para P-4 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | Valores del dominio | No aplica | — | — | — | — | — | — | — |
| 5 | Solo tokens | ✅ `width-content`, `space-5`/`space-6`, `space-2`, `space-3` en la cabecera, `text-2xl`, `text-sm` en "Panel" | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ `space-4`/`space-5`, `text-xl` | ✅ |
| 6 | Accesibilidad | ✅ pares aprobados (`text` 17,7 · `text-muted` 7,7). "Panel" es `text-muted` de 14 px sobre `bg`: 7,7, mayor que 4,5. Sin controles todavía | ✅ 19,0 · 7,7 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 7 | Anchos sin desborde | ✅ | ✅ | ✅ | ✅ | ✅ el texto llega justo al borde derecho de la columna (x ≈ 616), sin pasarse | ✅ | ✅ 3 líneas, sin desborde | ✅ |
| 8 | Detalles finos | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| — | — | Ninguno. Las 16 capturas coinciden con F-001 §5.1 (bocetos B y C), con la maqueta (líneas 47 a 58 y 100 a 107) y con plan §6.1 | — |

No hay **Bloqueantes**.

## Lo que solo el dispositivo real (o curl) confirma
- **Títulos de la pestaña.** No salen en la captura.
  - "Acceso restringido" debe decir `Acceso restringido · ShortApp` (plan §6.1). `previsualizacion.md` verifica el h1, pero no el `<title>`. Pido al Manager confirmarlo con curl o en el navegador.
  - El del panel (`Acortar un enlace · ShortApp`) es de P-4 y no se exige todavía.
- **`lang="es-CO"`** en la página "Acceso restringido". La arma `renderMessagePageHtml` en el servidor, no la plantilla de React del inicio, así que no basta la verificación del lote 1.
- **"Acceso restringido" con estilos en el celular.** El usuario confirmó que aparece. Falta saber si se ve con la letra, los márgenes y el modo oscuro de las capturas y no como texto sin estilo, porque la hoja `styles.css` se pide aparte, después de la respuesta 401.
- **Letra Segoe UI** en el portátil del usuario.
- **Ampliación al 200 %** sin desplazamiento horizontal, en las dos pantallas: Ctrl + "+" en el portátil.
- La **ventana del navegador** (estado 1): ya confirmada por el usuario en el portátil y en el celular.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- **Acierto que conviene registrar (proceso):** las dos lecciones propuestas en el lote 1 (capturar de la app compilada e incluir 1024, 640 y 320) se aplicaron y dejaron la matriz completa sin pedir capturas de nuevo.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de §9 en cada estado y cada ancho, con matriz completa | ✅ | Dos matrices de 8 filas × 8 columnas (4 anchos × 2 modos): estado 2 y panel de P-3. El estado 1 se justificó (no capturable, confirmado por el usuario) y el estado 3 quedó para P-4 por el paquete y plan P-4 |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | 0 hallazgos. Cada ✅ de la tabla de medidas cita la regla (token y sección) y la posición medida en la captura |
| 3 | Ningún Bloqueante basado en algo fuera del diseño aprobado | ✅ | 0 bloqueantes. No exigí el formulario ni el título de pestaña del panel, que son de P-4 |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | Sección "Lo que solo el dispositivo real (o curl) confirma": 6 puntos |

STATUS: DONE

# Trabajo C - Lote 3
**Fecha:** 2026-12-07 · **Trabajo:** Revisión visual · **Pantalla:** panel `/admin`, F-001 estado 3 "Vacío" (paso P-4, formulario para acortar)

## Resumen
Revisé las 8 capturas del lote 3: 4 anchos (1366, 1024, 640 y 320) × 2 modos. El estado 3 coincide con lo aprobado en estructura, textos, medidas, colores y anchos. El formulario va en una tarjeta con dos campos (etiqueta, campo y ayuda), y el botón **Acortar** tiene su ancho natural en portátil y ocupa todo el ancho por debajo de 640 px. El foco inicial en "Dirección larga" se ve con el anillo violeta en los dos modos. Las posiciones medidas caen sobre las que dan los tokens de la maqueta, con 1 a 2 px de diferencia. **No hay bloqueantes ni mejoras futuras.** Los demás estados (4 a 13) son de P-7 y P-8 y no se exigen aquí. Lo que una captura no muestra (Tab, Enter, teclado del celular, ampliación al 200 %, título de la pestaña) quedó listado para el dispositivo real.

## Archivos creados o modificados
- `_project/slices/VS-001/reports/designer.md`: esta sección, agregada al final sin cambiar nada de lo anterior.

## Cómo revisar
- Capturas: `_project/slices/VS-001/evidence/capturas/lote-3/estado-3-vacio-{1366,1024,640,320}-{claro,oscuro}.png`.
- Diseño aprobado contra el que comparé:
  - `design-system.md`: §1 (tramos y reglas de < 640 px), §2 (`surface`, `border`, `border-input`, `bg`, `primary`, `primary-foreground`, `text-muted`, `focus-ring`), §4 (espacios, `size-control`, `radius-md` y `radius-lg`), §5 (`Card`, `TextField`, `Button`) y §9.
  - F-001: §5.1 (boceto C y atributos), §5.2 (estado 3), §5.3 (textos) y §5.5 (anchos).
  - Maqueta `_project/design/F-001/mockup.html`, líneas 51 a 77 (columna, tarjeta, campo y botón) y 102 a 111 (reglas de celular), estado 3 (`panel({ focus: 'url' })`).
  - `plan.md`: P-4, §5.5 (identificadores y atributos) y §6.1 (textos).
- Comprobé también en `web/public/styles.css` que `.card`, `.field`, `.input`, `.btn` y la regla `@media (max-width: 639px)` usan los mismos tokens que la maqueta (líneas 59 a 92). Solo leí el archivo, sin cambiarlo.

### Medidas en las capturas (posición vertical "y" y horizontal "x", en píxeles de la captura, frente a lo que dan los tokens de la maqueta)
| Medida | Regla aprobada | 1366 | 1024 | 640 | 320 |
|---|---|---|---|---|---|
| Inicio de la tarjeta (`Card`) | Bajo el texto de apoyo con `gap` `space-5` (24) de `app-main`. Portátil: 59 + 32 + 33,6 (h1) + 8 + 48 (2 líneas) + 24 ≈ 205. Celular: 51 + 24 + 26,4 + 8 + 72 (3 líneas) + 24 ≈ 205 | y ≈ 206 ✅ | y ≈ 206 ✅ | y ≈ 206 ✅ | y ≈ 207 ✅ |
| Lados de la tarjeta | Columna `width-content` centrada. Portátil: (ancho − 640) / 2 + 24 hasta + 592. Celular: 16 a ancho − 16 | x 387 a 979 ✅ | x 216 a 808 ✅ | x 24 a 616 ✅ | x 16 a 304 ✅ |
| Relleno de la tarjeta | `space-5` 24 (`space-4` 16 en < 640) + 1 px de borde | campos desde x ≈ 412 (387 + 25) ✅ | x ≈ 241 ✅ | x ≈ 49 ✅ | x ≈ 33 (16 + 17) ✅ |
| Ancho de los campos | Todo el interior de la tarjeta: 592 − 2 − 48 = 542 (celular: 288 − 2 − 32 = 254) | 412 a 954 = 542 ✅ | 241 a 783 ✅ | 49 a 591 ✅ | 33 a 287 = 254 ✅ |
| Alto de los campos | `size-control` 44 | 259 a 303 y 378 a 421 ✅ | ✅ | ✅ | 251 a 295 y 370 a 413 ✅ |
| Etiqueta → campo → ayuda | `gap` `space-2` (8) dentro de `field` | ✅ (etiqueta 230 a 251 · campo 259 · ayuda 311) | ✅ | ✅ | ✅ |
| Entre campos y antes del botón | `gap` `space-4` (16) de la tarjeta | segunda etiqueta ≈ 348 · botón ≈ 467 ✅ | ✅ | ✅ | segunda etiqueta ≈ 340 · botón ≈ 459 ✅ |
| Botón **Acortar** | Alto 44. Relleno lateral `space-5` (24). Ancho natural a la izquierda en ≥ 640; todo el ancho en < 640 (`btn-block-mobile`) | 412 a 514 (≈ 102 = 24 + "Acortar" + 24), alto 467 a 510 ✅ | ✅ natural | ✅ natural (a 640 aún rige portátil) | 33 a 287 = todo el ancho ✅ |
| Fin de la tarjeta | Botón + `space-5` (24) de relleno + 1 de borde: 510 + 25 = 535 (celular: 502 + 17 = 519) | y ≈ 535 ✅ | ✅ | ✅ | y ≈ 519 ✅ |
| Anillo de foco en "Dirección larga" | `focus-ring` de 2 px separado 2 px (`focus-ring-offset`), solo en ese campo | violeta #6D28D9 a ojo, separado del borde ✅ | ✅ | ✅ | ✅ |

## Matriz de la revisión (skill design-system §9)

**Qué se exige en este lote:** el estado 3 completo (F-001 §5.2: formulario sin valores, sin errores, sin aviso y sin resultado, con el foco en "Dirección larga"). Los estados 4 a 13 llegan en P-7 y P-8 y no se exigen. Tampoco se exige la `Alert` ni el `ShortUrlResult`. La cabecera y el `PageTitle` ya los aprobé en el lote 2; aquí solo confirmo que no cambiaron.

### Estado 3 — "Vacío"
| # | Fila | 1366 claro | 1366 oscuro | 1024 claro | 1024 oscuro | 640 claro | 640 oscuro | 320 claro | 320 oscuro |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Estructura y orden | ✅ `AppHeader` con sección → h1 → texto de apoyo → `Card` con "Dirección larga" (etiqueta, campo, ayuda) → "Descripción" (etiqueta, campo, ayuda) → **Acortar**. Sin campo para el código corto (CA-14). Sin aviso ni resultado (boceto C) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 | Textos exactos | ✅ "Dirección larga" · "Debe empezar por http:// o https://" · "Descripción" · "Obligatoria, hasta 150 caracteres" · "Acortar" = F-001 §5.3 y plan §6.1, con tildes. Cabecera, h1 y texto de apoyo iguales al lote 2 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 | Todos los estados | ✅ estado 3: campos vacíos, sin errores, foco en "Dirección larga". Los demás estados son de P-7 y P-8 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 | Valores del dominio | ✅ "150" escrito tal cual, sin separador (§6). No hay más valores en este estado | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 5 | Solo tokens | ✅ medidas de la tabla anterior = `space-2/4/5`, `size-control`, `width-content`. Colores a ojo: tarjeta `surface` #FAFAFA con `border`, campos `bg` blanco con `border-input` gris, botón `primary` casi negro con letra blanca, ayudas `text-muted`, foco `focus-ring` violeta | ✅ oscuro: tarjeta `surface` #18181B sobre `bg` #09090B, campos `bg`, botón `primary` casi blanco con letra oscura, foco #A78BFA lila | ✅ | ✅ | ✅ | ✅ | ✅ relleno `space-4`, h1 `text-xl` | ✅ |
| 6 | Accesibilidad | ✅ etiquetas visibles arriba de cada campo. Campos y botón de 44 px de alto. Pares aprobados: `text-muted`/`surface` 7,4 · `text`/`surface` 16,9 · `border-input`/`surface` 4,6 (mín. 3) · `primary-foreground`/`primary` 17,7 · `focus-ring`/`surface` 6,8. Foco visible en el campo inicial. No hay estados de color en esta pantalla | ✅ `text-muted`/`surface` 6,9 · `border-input`/`surface` 3,6 · `primary-foreground`/`primary` 16,9 · `focus-ring`/`surface` 6,5 | ✅ | ✅ | ✅ | ✅ | ✅ botón de 254 × 44 | ✅ |
| 7 | Anchos sin desborde | ✅ | ✅ | ✅ | ✅ | ✅ el texto de apoyo llega justo al borde de la columna (x ≈ 616), igual que en el lote 2 | ✅ | ✅ sin desplazamiento horizontal; texto de apoyo en 3 líneas por palabras; las ayudas caben en 1 línea | ✅ |
| 8 | Detalles finos | ✅ sin indicador "N" de desarrollo; esquinas `radius-md` en campos y botón, `radius-lg` en la tarjeta | ✅ (ver nota 1) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

**Nota 1 (no es hallazgo):** en modo oscuro, la palabra "Acortar" del botón (letra oscura sobre fondo claro) se ve un poco más delgada que en modo claro. En `styles.css`, línea 75, `.btn` lleva `font-weight: var(--weight-semibold)` en los dos modos, igual que la maqueta. Es el efecto normal del suavizado de la letra en Windows: el texto oscuro sobre fondo claro se ve más fino. Queda en la lista del dispositivo real.

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| — | — | Ninguno. Las 8 capturas coinciden con F-001 §5.1 (boceto C), §5.2 (estado 3), §5.3 y §5.5, con la maqueta (líneas 51 a 77 y 102 a 111) y con plan §5.5 y §6.1 | — |

No hay **Bloqueantes**.

## Lo que solo el dispositivo real (o una prueba) confirma
- **Foco con el teclado (Tab):** el anillo violeta en "Descripción" y en **Acortar**, y que se vea separado 2 px del botón negro (o blanco en oscuro). En las capturas solo aparece el foco inicial en "Dirección larga".
- **Enter en "Dirección larga"** pasa a "Descripción" sin enviar. Lo cubre `shorten-form.spec.ts`. En el portátil basta probarlo una vez a mano.
- **Botón con el mouse encima** (`primary-hover`: gris oscuro #3F3F46 en claro, gris claro #E4E4E7 en oscuro). No sale en una captura.
- **Celular:** teclado de dirección web en "Dirección larga", sin mayúscula al inicio ni corrector; la tecla Enter dice "Siguiente" y, en "Descripción", "Ir"; al tocar un campo la página **no** se agranda (los campos usan `text-base` de 16 px); el botón **Acortar** a todo el ancho queda a la vista con el teclado abierto o se alcanza desplazando.
- **Ampliación al 200 %** (Ctrl + "+") en el portátil: el formulario debe pasar a la forma de celular sin desplazamiento horizontal.
- **Título de la pestaña** `Acortar un enlace · ShortApp` (P-4 lo agrega): no sale en la captura. Si la prueba E2E no lo comprueba, pido al Manager verlo en el navegador.
- **Letra Segoe UI** y el grosor de "Acortar" en modo oscuro (nota 1), en el portátil del usuario.
- **El botón todavía no hace nada** (el envío llega en P-7). Al usuario conviene advertirle antes de que lo pruebe, para que no lo tome como un fallo.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- Ninguna nueva. Las capturas siguen las dos lecciones del lote 1: app compilada y anchos 1024, 640 y 320. Además, este lote agregó 1024, que el plan de P-4 no pedía, y así la matriz quedó completa.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de §9 en cada estado y cada ancho, con matriz completa | ✅ | Matriz de 8 filas × 8 columnas (4 anchos × 2 modos) del estado 3, más la tabla de 10 medidas por ancho. Los estados 4 a 13 quedaron fuera por el paquete y por plan P-4 (el envío llega en P-7) |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | 0 hallazgos. Cada ✅ de las medidas cita su token y la posición medida en la captura. La nota 1 cita `styles.css` línea 75 y la maqueta línea 74 |
| 3 | Ningún Bloqueante basado en algo fuera del diseño aprobado | ✅ | 0 bloqueantes. No exigí estados, alertas ni resultado de lotes posteriores |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | Sección "Lo que solo el dispositivo real (o una prueba) confirma": 8 puntos (Tab, Enter, mouse encima, teclado del celular, 200 %, título de la pestaña, letra y grosor, botón aún sin envío) |

STATUS: DONE

# Trabajo C - Lote 6
**Fecha:** 2026-12-08 · **Trabajo:** Revisión visual · **Pantalla:** panel `/admin`, F-001 estados 4 a 9, 11, 12 y 13 (paso P-7, "Ver la dirección corta y copiarla")

## Resumen
Revisé, una por una, las **72 capturas** del lote 6: 9 estados (4, 5, 6, 7, 8, 9, 11, 12 y 13) × 4 anchos (1366, 1024, 640 y 320) × 2 modos (claro y oscuro). Todas coinciden con F-001 §5.1, §5.2, §5.3, §5.5 y §5.6, con la maqueta aprobada y con "Grafito" en estructura, textos, tokens, accesibilidad y anchos. **No hay hallazgos Bloqueantes, Menores ni Sugerencias que cambien la app.** Dejo tres observaciones que no son hallazgos: botones con el mouse encima, foco del botón sin anillo cuando se pulsa con el mouse y la dirección `http://localhost:3000` en lugar de la de producción. Las del estado 3 no se revisaron, según el paquete, y el estado 10 es de P-8.

## Archivos creados o modificados
- `_project/slices/VS-001/reports/designer.md`: esta sección, agregada al final sin cambiar nada de lo anterior.

## Cómo revisar
- Capturas: `_project/slices/VS-001/evidence/capturas/lote-6/estado-{4..9,11,12,13}-<nombre>-{1366,1024,640,320}-{claro,oscuro}.png`.
- Diseño aprobado contra el que comparé:
  - **F-001:** §5.1 (boceto C, orden etiqueta → campo → ayuda → error, un mensaje por campo), §5.2 (estados 4 a 9, 11, 12 y 13), §5.3 (textos), §5.5 (anchos) y §5.6 (transiciones).
  - **Maqueta** `_project/design/F-001/mockup.html`, líneas 61 a 98 (`.input[aria-invalid]`, `.field-error`, `.btn`, `.spinner`, `.alert-danger`, `.result-*`, `.short-url`, `.copy-status`) y 102 a 111 (reglas de celular).
  - **`design-system.md`:** §1 (tramos), §2 (tokens), §3 (letra), §5 (`TextField` con error, `Button` enviando, `Spinner`, `Alert` `danger`, `ShortUrlResult`), §6 (dirección corta), §8 (textos) y §9.
- Solo leí, sin cambiar nada:
  - `web/public/styles.css`, líneas 5 a 32: los valores de los tokens en claro y oscuro son **idénticos** a la tabla de `design-system.md` §2. El archivo no tiene colores sueltos fuera de esas líneas (busqué `#…` y `px`).
  - `web/src/ui/texts.ts`: "Acortando…" con un solo carácter "…" (línea 18). Error general (línea 30), "Enlace creado" (línea 33) y "Dirección corta copiada." (línea 36) iguales a §5.3.
  - `web/tests/acceptance/e2e/shorten.spec.ts`: cubre el foco de cada estado, `aria-busy`, el portapapeles, el borde de 2 px y el `Alert` `danger` (pruebas de las líneas 30 a 153).

## Matriz de la revisión (skill design-system §9)
Columnas: los 4 anchos en claro (C) y oscuro (O). ✅ = coincide en las 8 capturas del estado. Las notas van debajo de la tabla.

| Estado | 1 Estructura | 2 Textos | 3 Estado construido | 4 Valores del dominio | 5 Tokens | 6 Accesibilidad | 7 Anchos | 8 Detalles finos |
|---|---|---|---|---|---|---|---|---|
| **4 Enviando** | ✅ los campos conservan lo escrito, sin errores ni resultado | ✅ "Acortando…" | ✅ rueda + gerundio en las 8 | — | ✅ `primary-foreground` en la rueda (A) | ✅ contraste del botón ≥ 10,4 (A) | ✅ natural ≥ 640; todo el ancho a 320 | ✅ (A) |
| **5 Dirección inválida** | ✅ error bajo la ayuda, con icono; lo escrito ("ejemplo.com/pagina") se conserva | ✅ CA-5 exacto | ✅ borde `danger` de 2 px + anillo de foco | — | ✅ `danger` #B91C1C / #F87171 | ✅ `danger`/`surface` 6,1 · 6,4; icono + texto + borde (nunca solo color); foco visible en el campo | ✅ 2 líneas ≥ 640; 4 líneas a 320, icono arriba (§5.5) | ✅ |
| **6 Dirección demasiado larga** | ✅ ídem; el texto se desplaza dentro del campo | ✅ CA-6, "2048" sin separador | ✅ | ✅ "2048" (§6) | ✅ | ✅ | ✅ 1 línea ≥ 640; 3 a 320; sin desplazamiento horizontal | ✅ |
| **7 Descripción vacía** | ✅ error bajo la ayuda de "Descripción" | ✅ CA-7 | ✅ foco y borde en "Descripción" | — | ✅ | ✅ | ✅ | ✅ |
| **8 Descripción demasiado larga** | ✅ ídem | ✅ CA-8, "150" | ✅ | ✅ "150" (§6) | ✅ | ✅ | ✅ 2 líneas a 320 | ✅ |
| **9 Dos campos** | ✅ dos mensajes, cada uno bajo su campo; un solo mensaje por campo | ✅ CA-5 + CA-7 | ✅ foco en "Dirección larga" (el primero); los dos bordes de 2 px | — | ✅ | ✅ | ✅ | ✅ |
| **11 Error general** | ✅ `Alert` bajo la tarjeta del formulario; campos con lo escrito | ✅ texto exacto del estado 11 | ✅ | — | ✅ `danger-surface`, `danger-border` y franja izquierda de 4 px | ✅ `danger`/`danger-surface` 5,9 · 5,8; icono + texto | ✅ 1 línea ≥ 640; 3 líneas a 320 | ✅ texto normal (no seminegrita), igual que la maqueta |
| **12 Éxito** | ✅ `ShortUrlResult` bajo el formulario: icono ✓ + h2 → etiqueta → dirección + **Copiar** → "Descripción" → descripción guardada. Campos vacíos | ✅ "Enlace creado" · "Dirección corta" · "Copiar" · "Descripción" | ✅ | ✅ `font-mono` seminegrita, completa, sin "…"; `text-xl` ≥ 640 y `text-lg` a 320, partida en 2 líneas en cualquier carácter (§5.5) (B) | ✅ `success` en el icono; etiquetas `text-muted` | ✅ `success`/`surface` 4,8 · 10,1; Copiar 44 px | ✅ Copiar en la misma línea a 1366, 1024 y 640 (caso válido de §5.5); debajo y a todo el ancho a 320 | ✅ |
| **13 Copiada** | ✅ confirmación con ✓ bajo la fila de la dirección (bajo **Copiar** a 320, igual que la maqueta); el botón sigue diciendo "Copiar" | ✅ CA-4 "Dirección corta copiada." | ✅ | ✅ (B) | ✅ `success` | ✅ icono + texto | ✅ | ✅ |

**Notas (no son hallazgos):**
- **(A) Botón gris en vez de casi negro (casi blanco en oscuro)** en el estado 4, en **Acortar** de los estados 11 y 12, y en **Copiar** del estado 13, en 1366, 1024 y 640. Es `primary-hover` (#3F3F46 / #E4E4E7): el mouse quedó encima del botón tras el clic. A 320, donde la captura no deja el mouse encima, el botón sale en `primary`. `styles.css` no tiene estilo propio para el botón ocupado: solo `cursor: progress` (línea 83), igual que la maqueta (línea 78). La rueda toma `currentColor`, como en la maqueta.
- **Foco en los botones sin anillo** (estados 4, 11, 12 y 13). La maqueta dibuja el anillo, pero las capturas pulsan con el mouse. Tras un clic, el navegador no muestra `:focus-visible` en un botón; en un campo de texto sí lo muestra, y por eso el anillo se ve en los estados 5 a 9. El foco correcto lo comprueban las pruebas E2E con el elemento enfocado (`shorten.spec.ts`: TC-001, TC-004, estado 4 y estado 11). El anillo con teclado queda para el dispositivo real.
- **(B) Dirección corta con `http://localhost:3000/…`** en vez de `https://<dominio>/…` (§6 de `design-system.md`). Es el entorno local, según aclaró el Manager. Con el dominio real, la dirección será más larga. A 1024 y 640, **Copiar puede** pasar debajo de la dirección, alineado a la izquierda: §5.5 aprueba los dos casos.
- **Modo oscuro:** "Acortar" y "Copiar" (letra oscura sobre fondo claro) se ven un poco más delgados. Es la misma nota 1 del lote 3: el suavizado de la letra de Windows. El grosor es el mismo token en los dos modos.

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| — | — | Ninguno. Las 72 capturas coinciden con F-001 §5.1 a §5.6, con la maqueta y con "Grafito" | — |

No hay **Bloqueantes**, **Menores** ni **Sugerencias**.

## Lo que solo el dispositivo real (o una prueba) confirma
- **Anillo de foco con el teclado** en **Acortar** (estados 4 y 11) y en **Copiar** (estados 12 y 13): violeta, separado 2 px del botón, en claro y oscuro. Para verlo, se acorta con Enter en "Descripción" y luego se pulsa Enter sobre **Copiar**.
- **Rueda quieta con el movimiento reducido** activado en Windows (§9 de `design-system.md`). Una captura no distingue si gira.
- **Dirección corta en producción:** que salga con `https://` y el dominio publicado, completa y sin "…". A 1024, 640 y 320 px, ver dónde queda **Copiar** con ese largo. Propongo capturar los estados 12 y 13 tras el despliegue.
- **Copiar de verdad** en Chrome o Edge de Windows y en el navegador del celular: lo pegado debe ser exactamente la dirección mostrada, sin espacios ni saltos de línea (§5.2).
- **Celular con teclado abierto:** que Enter en "Descripción" envíe, que el teclado se cierre al pasar el foco a **Copiar** y que el resultado quede a la vista (§5.5).
- **Alto de 1366 × 768:** el resultado queda en parte bajo el borde de la ventana. Comprobar que el navegador lo desplaza a la vista al poner el foco en **Copiar**. Las capturas son de página completa y no lo muestran.
- **Letra** Segoe UI y Cascadia Mono o Consolas, y el grosor de los botones en modo oscuro.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- **Lección propuesta:** en las capturas de estados que se alcanzan con un clic, mover el mouse fuera del botón antes de capturar, o pulsar con el teclado. Así la captura muestra el color de reposo (`primary`) y el anillo de foco que dibuja la maqueta, y el revisor no tiene que deducir qué es `hover` y qué es un error. Por qué: en este lote, 4 de los 9 estados salieron con el botón en `primary-hover` y sin anillo, y hubo que confirmarlo leyendo `styles.css` y las pruebas.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de §9 en cada estado y cada ancho, con matriz completa | ✅ | Matriz de 9 estados × 8 filas; cada celda cubre las 8 capturas del estado (4 anchos × 2 modos). Abrí las 72 capturas una por una |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | 0 hallazgos. Cada nota cita el estado, el ancho y la regla: `styles.css` líneas 5 a 32 y 83, maqueta líneas 78 y 102 a 111, F-001 §5.5, `design-system.md` §6 |
| 3 | Ningún Bloqueante basado en algo fuera del diseño aprobado | ✅ | 0 bloqueantes. El botón en `hover`, el foco sin anillo tras el clic y `localhost` quedaron como notas explicadas, no como hallazgos |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | 7 puntos: foco con teclado en los botones, movimiento reducido, dirección de producción, copiar de verdad, teclado del celular, alto de 768 y letra |

STATUS: DONE

# Trabajo C - Lote 7
**Fecha:** 2026-12-08 · **Trabajo:** Revisión visual · **Pantallas:** panel `/admin`, F-001 estado 10 (P-8, "Aviso de dirección repetida"); páginas públicas de F-002, estados 2 y 3 (P-9); y los estados 4, 11, 12 y 13 de F-001, capturados otra vez sin el mouse encima (L-036)

## Resumen
Revisé, una por una, las **56 capturas** que pidió el Manager:
- **24 nuevas:** F-001 estado 10 y F-002 estados 2 y 3, × 4 anchos (1366, 1024, 640 y 320) × 2 modos.
- **32 repetidas sin el mouse encima:** F-001 estados 4, 11, 12 y 13, × 4 anchos × 2 modos.

Todas coinciden con F-001 §5.1 a §5.5, con F-002 §5.1 a §5.5, con las dos maquetas y con "Grafito". **No hay hallazgos Bloqueantes ni Menores.**

**L-036 cumplida:** ya ningún botón sale en `primary-hover`. Los botones **Acortar** y **Copiar** salen en `primary` en los 4 anchos. En el lote 6, a 1366, 1024 y 640, salían en gris (`primary-hover`).

**Anillo de foco:**
- **Sí se ve en el campo** del estado 10 ("Dirección larga"), que es donde F-001 §5.2 lo pide.
- **No se ve todavía en los botones** de los estados 4, 11, 12 y 13. No es un error de la app: el estado se alcanza con un **clic** y el foco se pone después por código. Así, el navegador no dibuja `:focus-visible` en un botón. Lo explico en la nota (A) y propongo cómo capturarlo.

Las demás capturas de `lote-7/` no las revisé, según el paquete.

## Archivos creados o modificados
- `_project/slices/VS-001/reports/designer.md`: esta sección, agregada al final sin cambiar nada de lo anterior.

## Cómo revisar
- **Capturas nuevas:**
  - `_project/slices/VS-001/evidence/capturas/lote-7/f001-estado-10-aviso-repetida-{1366,1024,640,320}-{claro,oscuro}.png`
  - `…/lote-7/f002-estado-2-enlace-no-encontrado-*.png`
  - `…/lote-7/f002-estado-3-no-se-pudo-abrir-*.png`
- **Capturas repetidas:** `…/lote-7/estado-{4-enviando,11-error-general,12-exito,13-copiada}-*.png`, comparadas con las mismas de `…/lote-6/`. Abrí las del lote 6 `estado-4-enviando-1366-claro` y `estado-13-copiada-1024-oscuro` para ver el cambio: el botón pasa de gris a casi negro (casi blanco en oscuro).
- **Diseño aprobado contra el que comparé:**
  - **F-001:** §5.1 (boceto C: el `Alert` va bajo la tarjeta del formulario), §5.2 (estados 4, 10, 11, 12 y 13), §5.3 (CA-9, con la primera frase en negrita) y §5.5.
  - **F-002:** §5.1 (`MessagePage`: `AppHeader` sin sección, h1 y texto, sin enlaces, sin repetir el código), §5.2 (estados 2 y 3), §5.3 y §5.5.
  - **Maquetas:**
    - `_project/design/F-001/mockup.html`, líneas 83 a 87 (`.alert`, `.alert-warning`) y 212 y 272 (estado 10: icono de aviso, `<strong>` en la primera frase y `role="status"`).
    - `_project/design/F-002/mockup.html`, líneas 35 a 49 (`.app-header`, `.message-page`, `.title`, `.lead` y las reglas de celular) y 85 a 93 (textos y estructura).
  - **`design-system.md`:** §2 (`warning-text` / `warning-surface` 6,8 · 10,1; `warning-border` decorativo; `focus-ring`), §4 (`width-message` 480 px, `focus-ring-width` y `focus-ring-offset` 2 px), §5 (`Alert` `warning` con `role="status"`, `MessagePage`) y §7 (páginas públicas sin enlaces).
- **Solo leí, sin cambiar nada:**
  - `web/src/ui/texts.ts`, líneas 31, 32 y 47 a 56: CA-9, "Enlace no encontrado" y "No se pudo abrir el enlace", con sus títulos de pestaña, son **idénticos** a F-001 §5.3 y F-002 §5.3.
  - `web/src/ui/Alert.tsx`, línea 35: `warning` con `role="status"` y su icono (triángulo), igual que la maqueta.
  - `web/src/ui/message-page-html.ts`: `<title>` de cada página, `AppHeader` sin sección, h1 y texto. **No tiene ningún `<a>`** ni repite el código de la dirección. Usa el mismo `styles.css`.
  - `web/public/styles.css`, líneas 50, 69, 81, 82, 93 y 113: `.message-page` con `width-message`; `:focus-visible` en `.input` y en `.btn`; `:hover` solo en `.btn-primary`; `.alert-warning` solo con tokens; celular con `space-6` y `space-4`.
  - `web/tests/acceptance/e2e/shorten.captures.spec.ts`, líneas 157 a 166, y `capture-support.ts`: cómo se toman las capturas (ver nota A).

## Matriz de la revisión (skill design-system §9)
✅ = coincide en las 8 capturas del estado (4 anchos × 2 modos, claro y oscuro). Las notas van debajo de la tabla.

| Estado | 1 Estructura | 2 Textos | 3 Estado construido | 4 Valores del dominio | 5 Tokens | 6 Accesibilidad | 7 Anchos | 8 Detalles finos |
|---|---|---|---|---|---|---|---|---|
| **F-001 · 10 Aviso: dirección repetida** | ✅ `Alert` bajo la tarjeta del formulario; **ningún** resultado ni dirección corta; los campos conservan lo escrito (`…/repetida?run=…` y "Segunda vez") | ✅ CA-9 exacto; "Esta dirección larga ya está guardada." en seminegrita y "No se creó un enlace nuevo." en normal | ✅ foco en "Dirección larga", con anillo violeta separado del borde | — | ✅ `warning-surface`, `warning-text` y `warning-border`, con franja izquierda de 4 px (#FFFBEB / #92400E / #F59E0B en claro; #422006 / #FCD34D / #B45309 en oscuro) | ✅ `warning-text`/`warning-surface` 6,8 · 10,1; icono de aviso + texto (nunca solo color); `role="status"`; anillo de foco 6,8 · 6,5 sobre `surface` | ✅ 1 línea a 1366, 1024 y 640; 3 líneas a 320, con el icono arriba. Sin desplazamiento horizontal: la dirección se desplaza dentro de su campo (§5.5) | ✅ (C) |
| **F-002 · 2 Enlace no encontrado** | ✅ `AppHeader` sin sección → h1 → texto `text-muted`; columna de 480 px centrada y texto a la izquierda; **sin enlaces** y sin el código que se abrió | ✅ h1 y texto de apoyo exactos (F-002 §5.3); título de pestaña exacto en `texts.ts` línea 48 | ✅ | — | ✅ `bg`, `text`, `text-muted` y `border` del encabezado | ✅ `text-muted`/`bg` (≥ 4,5 según §2); h1 único | ✅ título de 28 px en 1 línea a 1366, 1024 y 640; a 320, título de 22 px en 1 línea (caso válido de §5.5), márgenes de 16 px y texto en 4 líneas | ✅ (D) |
| **F-002 · 3 No se pudo abrir el enlace** | ✅ igual que el estado 2: `MessagePage`, sin enlaces | ✅ h1 y texto exactos; título de pestaña exacto en `texts.ts` línea 53 | ✅ | — | ✅ | ✅ | ✅ 1 línea de título en todos los anchos; texto en 2 líneas | ✅ (D) |
| **F-001 · 4 Enviando** (repetida) | ✅ igual al lote 6 | ✅ "Acortando…" | ✅ rueda + gerundio; **botón en `primary`** (casi negro en claro, casi blanco en oscuro) en los 4 anchos | — | ✅ ya **no** sale `primary-hover` (L-036) | ✅ contraste del botón ≥ 10,4; el anillo del botón no se ve (A) | ✅ natural ≥ 640; todo el ancho a 320 | ✅ |
| **F-001 · 11 Error general** (repetida) | ✅ igual al lote 6 | ✅ | ✅ **Acortar** en `primary` | — | ✅ sin `hover` | ✅ `danger`/`danger-surface` 5,9 · 5,8; icono + texto; el anillo del botón no se ve (A) | ✅ 1 línea ≥ 640; 3 líneas a 320 | ✅ |
| **F-001 · 12 Éxito** (repetida) | ✅ igual al lote 6 | ✅ | ✅ **Acortar** y **Copiar** en `primary` | ✅ `font-mono` seminegrita, completa, sin "…"; partida en 2 líneas a 320 (B) | ✅ sin `hover` | ✅ `success` 4,8 · 10,1; Copiar de 44 px; el anillo en **Copiar** no se ve (A) | ✅ Copiar en la misma línea ≥ 640; debajo y a todo el ancho a 320 | ✅ |
| **F-001 · 13 Copiada** (repetida) | ✅ igual al lote 6 | ✅ CA-4 | ✅ **Copiar** en `primary` (en el lote 6 salía en `primary-hover` a 1366, 1024 y 640) | ✅ (B) | ✅ `success` | ✅ icono + texto; el anillo en **Copiar** no se ve (A) | ✅ | ✅ |

**Notas (no son hallazgos de la app):**
- **(A) Anillo de foco en los botones (estados 4, 11, 12 y 13).** El script hace clic con el mouse (`submitForm(page, "click")` y `copy-button.click()`), luego pone el foco por código (`focusTarget.focus()`, línea 163) y aleja el mouse (`moveMouseAway`, línea 165).
  - **Por qué no se ve:** después de un clic, el navegador no dibuja `:focus-visible` en un **botón**, ni aunque el foco se ponga por código. En un **campo de texto** sí lo dibuja siempre, y por eso el anillo se ve en el estado 10 y en los estados 5 a 9.
  - **Por qué no es un error:** el foco correcto **sí está**. La línea 166 lo comprueba con `toBeFocused()` antes de cada captura. Además, `styles.css` línea 82 define el anillo de `.btn:focus-visible` con `focus-ring`, 2 px y separado 2 px, igual que la maqueta.
  - **Qué falta:** confirmar que el anillo se **ve**. Eso lo dan una captura hecha con el teclado o el dispositivo real (ver la propuesta y la lista de abajo).
- **(B) Dirección corta con `http://localhost:3000/…`.** Igual que en el lote 6: es el entorno local.
- **(C) Datos del estado 10.** La dirección lleva `?run=<número>` para que cada corrida sea única, y la descripción es "Segunda vez"; no son los datos de la maqueta. No cambia el diseño:
  - A 320, el campo con foco muestra el **final** de la dirección (`la?run=…`), porque el cursor queda al final. Es el desplazamiento dentro del campo que pide §5.5.
- **(D) Páginas de F-002.** La columna empieza en x = 467 a 1366, x = 296 a 1024 y x = 104 a 640: es el centro de 480 px más el relleno de 24 px (`space-5`). A 320, el texto empieza en x = 16 (`space-4`). Todo coincide con la maqueta, líneas 38, 39 y 47.
- **Modo oscuro:** los botones claros se ven un poco más delgados. Es la misma nota del lote 3 (el suavizado de la letra de Windows).

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| — | — | Ninguno. Las 56 capturas coinciden con F-001 §5.1 a §5.5, F-002 §5.1 a §5.5, las dos maquetas y "Grafito" | Sin hallazgo |

| Grupo de capturas | Resultado |
|---|---|
| `f001-estado-10-aviso-repetida-{1366,1024,640,320}-{claro,oscuro}.png` (8) | Sin hallazgo |
| `f002-estado-2-enlace-no-encontrado-*.png` (8) | Sin hallazgo |
| `f002-estado-3-no-se-pudo-abrir-*.png` (8) | Sin hallazgo |
| `estado-4-enviando-*.png` (8) | Sin hallazgo; L-036 resuelta (botón en `primary`) |
| `estado-11-error-general-*.png` (8) | Sin hallazgo; L-036 resuelta |
| `estado-12-exito-*.png` (8) | Sin hallazgo; L-036 resuelta |
| `estado-13-copiada-*.png` (8) | Sin hallazgo; L-036 resuelta |

No hay **Bloqueantes** ni **Menores**.

## Lo que solo el dispositivo real (o una captura con teclado) confirma
- **Anillo de foco en los botones**, en claro y oscuro: violeta y separado 2 px. Para verlo:
  - **Acortar** (estados 4 y 11): acortar con Enter en "Descripción".
  - **Copiar** (estados 12 y 13): después, pulsar Enter sobre **Copiar**.
- **Aviso de repetida con lector de pantalla:** `role="status"` debe anunciarlo sin interrumpir, y el foco debe volver a "Dirección larga".
- **Páginas de F-002 en el celular de quien recibe el enlace:** letra del sistema y modo oscuro del teléfono (F-002 §5.7). A 320 px, ver si "Enlace no encontrado" cabe en una línea: los dos casos son válidos.
- **Título de la pestaña** de las dos páginas de F-002. La captura no muestra la pestaña; el texto está bien en `texts.ts`.
- **Dirección corta en producción**, **copiar de verdad**, **teclado del celular**, **alto de 768** y **letra**: siguen pendientes, como en el lote 6.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- **Ampliar L-036 (propuesta):** en los estados cuyo foco queda en un **botón** (F-001: 4, 11, 12 y 13), llegar al estado **con el teclado**: Enter en "Descripción" para enviar y Enter sobre **Copiar** para copiar. No basta con hacer clic y poner el foco por código. Así la captura muestra el anillo de foco que dibuja la maqueta, y el revisor no tiene que deducirlo leyendo `styles.css`.
  - **Por qué:** en este lote, alejar el mouse quitó el color de `hover`, pero el anillo de los botones sigue sin poder verse en ninguna de las 32 capturas.
  - **Qué cambiaría:** solo el script de capturas (`shorten.captures.spec.ts`), no la app. El Manager decide si va en el lote 8 o al cierre de la slice.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de §9 en cada estado y cada ancho, con matriz completa | ✅ | Matriz de 7 estados × 8 filas. Cada celda cubre las 8 capturas del estado (4 anchos × 2 modos). Abrí las 56 capturas una por una, más 2 del lote 6 para comparar |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | 0 hallazgos. Cada grupo de capturas tiene su resultado con el nombre exacto del archivo. Cada nota cita la regla: F-001 §5.2, §5.3 y §5.5; F-002 §5.1 y §5.5; las líneas de las dos maquetas; `styles.css` líneas 50 a 113; `texts.ts`; y las líneas 157 a 166 del script de capturas |
| 3 | Ningún Bloqueante basado en algo fuera del diseño aprobado | ✅ | 0 bloqueantes. El anillo de foco que no se ve en los botones quedó como nota y propuesta: la causa es la forma de capturar, y el foco correcto lo comprueba `toBeFocused()` |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | 5 puntos: anillo en los botones con el teclado, lector de pantalla en el aviso, páginas de F-002 en el celular, título de la pestaña, y los pendientes del lote 6 |

STATUS: DONE
