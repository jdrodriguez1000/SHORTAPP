# Trabajo B - F-003 y F-004
**Fecha:** 2026-12-10 · **Trabajo:** Diseño de feature

## Resumen
La pantalla de entrada (`login`) tiene dos pasos en la misma página, bajo "Entrar al panel": (1) escribir el correo y pulsar **Enviar código**; (2) un mensaje neutro igual para cualquier correo bien escrito, el correo escrito con **Cambiar correo**, y el campo "Código de acceso" con **Entrar**. Usa la columna angosta de 480 px y los componentes de Grafito. Agrega 2 variantes, 1 bloque y 1 icono, sin tokens nuevos. Los dos botones tienen estado "enviando" (rueda, `aria-busy`, una sola petición), así que el doble clic no da el aviso de espera ni gasta dos intentos. Están cubiertos todos los estados pedidos: formato inválido, espera de 1 minuto, máximo por hora y por día, error general, código no válido o vencido, forma inválida, bloqueo y texto largo sin espacios en cada campo.

## Archivos creados o modificados
- `_project/features/F-003.md` §5: solo la sección 5 (estructura de los dos pasos, 12 estados, textos exactos incluido el correo enviado, anchos, transiciones y lo que solo confirma el dispositivo real).
- `_project/features/F-004.md` §5: solo la sección 5 (8 estados, textos exactos, anchos, transiciones y dispositivo real).
- `_project/design/F-003/mockup.html`: maqueta con 12 estados (incluye la ilustración del correo en Gmail), 6 anchos y modos claro y oscuro.
- `_project/design/F-004/mockup.html`: maqueta con 8 estados (incluye el panel de F-001 como destino del éxito), 6 anchos y modos claro y oscuro.
- `_project/design-system.md`: variantes `Alert` `info` y `Button` `link`, bloque `SentToEmail`, icono de sobre, verbos **Enviar**, **Entrar** y **Cambiar**, filas de hora fija, correo y código de acceso en Valores del dominio, acceso al panel en Navegación (la línea de VS-001 queda marcada "se retira con VS-002", sin borrarla). En el Historial queda como **pendiente de aprobación**.

## Cómo revisar
- Abra `_project/design/F-003/mockup.html` en el navegador. Use la barra de arriba para cambiar estado, ancho y modo. Mire sobre todo:
  - el estado 9 (lo que ve cualquiera tras pedir el código);
  - el estado 10 en 320 px (correo de 254 caracteres sin espacios, sin desbordar);
  - los estados 5 a 8 (avisos y error);
  - el estado 12 (el correo que llega).
- Abra `_project/design/F-004/mockup.html` y mire:
  - el estado 3 (código no válido);
  - el estado 5 en 320 px (texto largo pegado en el código);
  - el estado 6 (bloqueo: aviso ámbar y el campo **sin** borde rojo, porque el código puede ser el bueno);
  - el estado 8 (llega al panel).
- El contorno violeta muestra dónde queda el foco (el elemento activo, donde caen el teclado y la tecla Tab) en cada estado.
- **Capturas que debe tomar el Manager:** las dos maquetas en 1366, 1024, 640 y 320 px, en claro y en oscuro. Como mínimo, los estados 1, 2, 3, 5, 8, 9, 10 y 12 de F-003 y del 1 al 8 de F-004. Con eso se confirma el punto 7 de la autorrevisión, que yo no pude ver en pantalla.

## Hallazgos (solo en revisión visual)
No aplica (trabajo B).

## Preguntas para el usuario
1. **Mensaje neutro.** Propongo cambiar "Revise su bandeja de entrada." por "Si no lo ve en la bandeja de entrada, revise Spam y Promociones.". El remitente de prueba de Resend puede caer en esas carpetas (riesgo de `VS-002.md` §6). **Recomiendo aceptarlo.**
2. **Aviso del máximo por día.** Propongo "Se alcanzó el máximo de 20 códigos por día. Podrá pedir otro desde las 19:00, hora de Colombia." en lugar de "…por hoy. Inténtelo más tarde.". El día del límite cambia a las 19:00 de Colombia, y "hoy" confundiría si usted pide a las 6 p. m. **Recomiendo aceptarlo.** El texto es fijo: no calcula ni muestra cuánto falta.
3. **Volver al paso 1 por error.** Si pulsa "Cambiar correo" o recarga la página por error, para volver a escribir un código tiene que pedir otro. Dentro del mismo minuto verá el aviso de espera, aunque el código anterior todavía sirva. **Recomiendo aceptarlo así en VS-002**, porque cambiarlo agrega comportamiento. Dejo la idea como sugerencia para VS-003: un enlace "Ya tengo un código" en el paso 1.
4. **Código en el asunto del correo.** Ponerlo en el asunto ("Su código de acceso a ShortApp: 012345") ahorra abrir el correo, pero lo deja a la vista en las notificaciones de la pantalla bloqueada. **Recomiendo no ponerlo** (así quedó el diseño).
5. **Cabecera sin "Panel".** En la pantalla de entrada, la cabecera muestra solo "ShortApp", porque aún no se está en el panel. **Recomiendo dejarla así.**

## Decisiones o lecciones propuestas
- **Decisión:** el campo del correo usa `type="text"` con `inputmode="email"`, no `type="email"`. Chrome convierte a otra forma (punycode) los dominios con tilde, y `dueno@gmáil.com` llegaría al servidor como válido, en contra de CA-22. Por la misma razón, ningún campo lleva `maxlength`. Así lo que se escribe llega intacto y lo juzga el servidor.
- **Decisión:** el mensaje neutro usa una variante `Alert` `info` sin color de estado. No usa el verde de éxito, porque la app no puede afirmar que el código se envió (D-033).
- **Para el planner:**
  - Pasar del paso 1 al 2 no cambia la dirección de la página ni el historial.
  - El correo escrito se muestra sin los espacios de los extremos y con sus mayúsculas (CA-21); da igual si lo recorta el servidor o la página, siempre que el resultado sea ese.
  - Hay que confirmar si Resend permite el nombre "ShortApp" con su remitente de prueba.
  - El correo va solo en texto.
- **Sugerencias fuera de alcance:**
  - "Ya tengo un código" (pregunta 3);
  - completar el código desde el correo pegado completo (borde ya listado);
  - mostrar el tiempo restante del bloqueo (fuera de alcance por decisión del usuario).

## Autorrevisión
**Trabajo:** B · **Rondas:** 2 · **Ronda 1:** 3 ❌. Corregí estas tres cosas:
- En la maqueta de F-004, la descripción del bloqueo decía "en los últimos 15 minutos"; la cambié a "el 5.º equivocado en total, o cualquier código durante los 15 minutos siguientes".
- Puse un `aria-labelledby` sin efecto en un `<p>` de las dos maquetas; lo quité.
- Faltaba decir qué hace "Cambiar correo" mientras se comprueba el código; ahora dice que no responde hasta la respuesta.

**Ronda 2:** 0 ❌.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada CA en pantalla tiene su elemento o estado | ✅ | CA-19 → F-003 est. 9 y 12 · CA-20 → est. 9 (mismo dibujo) · CA-21 → regla del correo escrito §5.1 · CA-22 → est. 3 y 4 · CA-23 → F-004 est. 3 · CA-24 → est. 5 · CA-25 → est. 6 · CA-42 → est. 7 · CA-43 → est. 8 · CA-29 → F-003 est. 1 / F-004 §5.1 · CA-31 → F-004 est. 8 · CA-32 y CA-34 → est. 3 · CA-33 → est. 4 y 5 · CA-36 → est. 6. CA-26 a 28, 30, 35, 37 a 41 y 44 no se ven en pantalla, salvo que la sesión vencida lleva a F-003 est. 1 |
| 2 | Todos los estados, con su disparador y dónde están dibujados | ✅ | F-003 §5.2: 12 filas (vacío, enviando, error, texto largo de 255 y de 254, 3 avisos, error general, éxito, Cambiar correo, correo recibido); "cargando" no aplica (sin datos). F-004 §5.2: 8 filas (vacío, entrando, 2 errores, texto largo, bloqueo, error general, éxito). Cada fila tiene "Qué lo provoca" y "Dónde está dibujado" |
| 3 | Textos exactos, con tildes y signos, iguales a los CA | ✅ | Tablas §5.3 de las dos features comparadas una por una con el objeto `T` de las dos maquetas: 14 textos de F-003 y 8 de F-004 coinciden. "Enviando…" y "Entrando…" con un solo carácter "…". Los CA remiten al "texto exacto de la sección 5" |
| 4 | Mismo verbo para la misma acción | ✅ | Verbos aprobados: Acortar y Copiar (F-001); los reservados no chocan. Nuevos: Enviar, Entrar y Cambiar, agregados a `design-system.md` §8 |
| 5 | Solo tokens | ✅ | Búsqueda de `px`, `rem`, `em`, `s` y `#hex` en las dos maquetas: solo aparecen en la definición de tokens; `0.8s` del giro y `639px` del corte (los mismos de F-001 aprobada); lo demás está en "VISOR" y en la ilustración de Gmail (marcados como fuera del diseño) |
| 6 | Contraste, 44 px, etiquetas, nunca solo color, foco | ✅ | No hay pares de color nuevos. `Alert` `info`: `text` sobre `bg` 17,7 · 19,0; franja `border-input` sobre `bg` 4,8 · 4,1 (decorativa). "Cambiar correo": `text` sobre `surface` 16,9 · 16,9. Etiqueta "Correo": `text-muted` sobre `surface` 7,4 · 6,9. Avisos `warning` y `danger` con los pares ya verificados. 44 px: botones, campos y `Button` `link` (`min-height: size-control`, unos 120 px de ancho). Etiquetas: "Correo" y "Código de acceso" con `<label>`. Nunca solo color: cada estado tiene icono y texto, y el error de campo además un borde de 2 px. El foco es el anillo violeta en todos los controles, también en `link` |
| 7 | Anchos: cuentas en el más angosto de cada tramo | ✅ | §5.5 de las dos features: a 1024 y 640 px quedan unos 382 px útiles (columna de 480 − 2×24 − 2×(24 + 1)); a 320 px, unos 254 px (320 − 2×16 − 2×(16 + 1)). El alto se revisó en 1366 × 768 y 320 × 568. Comprobación visual pendiente: las capturas del Manager |
| 8 | Lo que depende de la letra dice "puede" y los dos casos | ✅ | "Cambiar correo" en la misma línea o debajo (1024/640, correo de más de unos 30 caracteres); el mensaje neutro en 2 a 4 líneas; el paso 2 con correo largo puede pasar del alto de 768; el teclado puede tapar "Entrar" |
| 9 | Cada transición dice qué la comprueba | ✅ | F-003 §5.6: 6 transiciones y F-004 §5.6: 6. Cada una dice cómo se comprueba: E2E con respuesta retenida y conteo de peticiones, texto exacto + `aria-invalid` + `document.activeElement`, `scrollWidth` frente al ancho de la ventana, o captura con `prefers-color-scheme` |
| 10 | Lo que solo confirma el dispositivo real | ✅ | F-003 §5.7: letra, foco, autocompletar del correo, teclado con `@`, Enter "Enviar", correo real (carpeta, remitente, código seleccionable). F-004 §5.7: teclado numérico, `one-time-code`, Enter "Ir", foco con Tab, recorrido real P-8 y P-10, modo oscuro |
| 11 | Formato de los valores del dominio | ✅ | La hora fija va en 24 h ("19:00", AGENTS.md) y está agregada como regla en `design-system.md` §6. "20" y "15" son cifras fijas. El correo y el código de acceso están agregados a Valores del dominio |
| 12 | Componentes nuevos en `design-system.md` y avisados | ✅ | `Alert` `info`, `Button` `link`, `SentToEmail` e icono de sobre, en §5; avisados en este reporte, en F-003 §5.4 y en el Historial (pendiente de aprobación) |
| 13 | Solo la sección de diseño; nada fuera de la slice | ✅ | Solo se editó §5 de F-003 y F-004 (además de las maquetas, `design-system.md` y este reporte). Sin pantallas nuevas: "Ya tengo un código", el tiempo del bloqueo y cerrar sesión quedaron como sugerencias o fuera de alcance |
| 14 | `Aprobación del diseño: Pendiente` | ✅ | Línea 2 de §5 en F-003 y F-004 |
| 15 | El tester y el coder pueden probar y construir sin preguntar | ✅ | Sí en los 20 estados: cada uno tiene disparador, qué se ve, foco y texto exacto. Quedan cerrados el doble clic (una petición), Enter, Cambiar correo (valor, foco, sin petición, inactivo mientras entra), recarga (paso 1 vacío), que el campo no se recorte, el bloqueo sin borde rojo y "un mensaje a la vez" |
| 16 | Prueba del usuario real | ✅ | "El dueño escribe su correo (el navegador puede ofrecerlo), pulsa Enviar código, copia los 6 números del Gmail y pulsa Entrar: 2 campos y 2 botones, y queda en el panel listo para acortar". Cumple el principio 2 (la tarea frecuente en pocos pasos) y el 5 (nada ambiguo: cada estado con texto e icono, y el mensaje neutro dice qué hacer si el correo no llega) |

STATUS: DONE

# Trabajo C - Lote 1
**Fecha:** 2026-12-10 · **Trabajo:** Revisión visual (lote 1, paso P-1: `/login`, estado 1 "Vacío" de F-003)

## Resumen
Las 8 capturas del estado 1 (1366, 1024, 640 y 320 px, en claro y en oscuro) coinciden con el diseño aprobado de F-003 §5, con la maqueta `_project/design/F-003/mockup.html` (estado 1) y con `design-system.md`. **0 bloqueantes y 0 menores.** Las medidas que se pueden tomar de la captura (columna, rellenos, alto de 44 px, botón a todo el ancho en celular, título más pequeño) cuadran con los tokens. Según lo indicado, no revisé el envío, los estados 2 a 12 ni el formulario de acortar.

## Archivos creados o modificados
- `_project/slices/VS-002/reports/designer.md`: esta sección, agregada al final.

## Cómo revisar
- Ponga lado a lado `evidence/capturas/lote-1/f003-estado-1-vacio-1366-claro.png` y la maqueta F-003 en el estado 1, a 1366 px y en modo claro. Después compare `…-320-claro.png` con la maqueta a 320 px: el botón va a todo el ancho y el texto de apoyo ocupa 2 líneas.

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| — | `/login`, estado 1 | Sin hallazgos: las 8 capturas cumplen las 7 filas que se pueden comprobar (matriz abajo) | — |

**Medidas tomadas de las capturas, comparadas con el diseño:**
| Qué | Diseño (F-003 §5.1 y §5.5, maqueta) | Captura |
|---|---|---|
| Ancho de la tarjeta a 1366, 1024 y 640 | Columna `width-message` 480 menos 2 × `space-5` = 432 | x 467→899, 296→728, 104→536: 432 en los tres, centrada |
| Ancho útil del campo (≥ 640) | unos 382 px | x 492→875: unos 383 |
| Tarjeta y campo a 320 | Márgenes `space-4`; unos 254 px útiles | Tarjeta x 16→304; campo x 33→288: unos 255 |
| Alto del campo y del botón | `size-control` 44 px | Campo y 236→280 y botón 296→340 (≥ 640); 228→272 y 288→332 (320): 44 en todos |
| Cabecera | `space-4`/`space-5` (≥ 640); `space-3`/`space-4` (celular) | Unos 60 px de alto con la marca a 24 px (≥ 640); unos 52 px con la marca a 16 px (320) |
| Título | `text-2xl` (≥ 640) y `text-xl` (< 640) | Más pequeño a 320 que a 640, como en la maqueta |
| Botón **Enviar código** | Ancho natural a la izquierda (≥ 640); a todo el ancho en celular | Coincide en los 4 anchos |
| Foco inicial | En "Correo" (§5.2, estado 1) | Anillo violeta (`focus-ring`) separado del borde, en el campo, en las 8 capturas |

**Matriz de revisión (tabla del skill design-system §9 × ancho × modo).** ✅ = coincide · n/a = no aplica a este estado.
| Fila | 1366 C | 1366 O | 1024 C | 1024 O | 640 C | 640 O | 320 C | 320 O |
|---|---|---|---|---|---|---|---|---|
| 1 Estructura y orden: AppHeader sin sección → h1 → apoyo → Card (etiqueta, campo, botón); sin aviso | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 Textos exactos: "ShortApp", "Entrar al panel", "Escriba su correo y le enviaremos un código de acceso.", "Correo", "Enviar código" | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 Estados del lote: estado 1 (vacío, sin error ni aviso, foco en "Correo"); los estados 2 a 12 llegan en lotes posteriores | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 Formato de valores del dominio: el estado 1 no muestra ninguno | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a |
| 5 Tokens: colores de `bg`, `surface`, `border`, `text`, `text-muted`, `border-input`, `primary` y `focus-ring` en cada modo; espacios y radios de la escala | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 6 Accesibilidad visible: 44 px, etiqueta visible, foco visible; contraste con los pares ya verificados (no hay pares nuevos) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 7 Anchos: sin desborde ni desplazamiento horizontal; reglas de celular por debajo de 640 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 8 Detalles finos | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

**Lo que estas capturas no pueden mostrar** (queda para la prueba E2E, la revisión del código o el dispositivo real):
- Los atributos del campo: `type="text"`, `inputmode="email"`, `autocomplete="email"`, `autocapitalize="none"`, `spellcheck="false"`, `enterkeyhint="send"`, que no tenga `maxlength` y que el formulario lleve `novalidate`.
- El título de la pestaña `Entrar al panel · ShortApp` y `lang="es-CO"`.
- Que el foco esté de verdad en "Correo" (`document.activeElement`). En la captura se ve el anillo, pero no se puede saber si es el foco real o un estilo.
- Los colores exactos de cada píxel: los comparé a ojo con los tokens, sin medirlos con herramienta.
- La letra Segoe UI, el anillo de foco al navegar con Tab, el autocompletado del correo en Chrome o Edge y el teclado del celular (F-003 §5.7).
- La ampliación al 200 % sin desplazamiento horizontal.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- Ninguna.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de la tabla §9, en cada estado y ancho de este lote (matriz completa) | ✅ | Matriz de 8 filas × 8 capturas, arriba; fila 4 en n/a con su motivo |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | No hay hallazgos. Cada medida cita la captura y la regla de §5.1/§5.5 o del token |
| 3 | Ningún bloqueante basado en algo fuera del diseño aprobado | ✅ | 0 bloqueantes |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | Lista "Lo que estas capturas no pueden mostrar" |

STATUS: DONE

# Trabajo C - Lote 4
**Fecha:** 2026-12-10 · **Trabajo:** Revisión visual (lote 4, paso P-4: pedir el código; commit de la app `9a4eca7`)

## Resumen
Revisé las 40 capturas de `evidence/capturas/lote-4/`: estados 2 (enviando), 3 (correo no válido), 4 (correo de 255), 8 (error general) y 9 en parte (mensaje neutro), a 1366, 1024, 640 y 320 px, en claro y en oscuro. También revisé `f003-estado-12-correo.txt`. Todo coincide con F-003 §5, con la maqueta `_project/design/F-003/mockup.html` y con `design-system.md`. **0 bloqueantes, 0 pegas menores y 0 mejoras futuras.** El `Alert` `info`, que es nuevo, usa exactamente los tokens aprobados: fondo `bg`, texto `text`, borde `border`, franja `border-input` y el icono de sobre de 20 px. El SVG del icono es idéntico al de la maqueta. Los textos de `web/src/ui/texts.ts` son, letra por letra, los de §5.3, incluido "Enviando…" con un solo carácter "…". Según lo indicado, no revisé los estados 5, 6, 7, 10 y 11 ni el resto del paso 2 (lo de `SentToEmail`, "Cambiar correo" y el campo del código llega en P-6).

## Archivos creados o modificados
- `_project/slices/VS-002/reports/designer.md`: esta sección, agregada al final.

## Cómo revisar
- Ponga lado a lado `f003-estado-9-en-parte-mensaje-neutro-1366-claro.png` y la maqueta F-003 en el estado 9, a 1366 px y en modo claro. Debe ver el aviso gris con franja izquierda más oscura, el sobre y el mismo texto en 3 líneas. Sobre la tarjeta del código: en la maqueta se ve debajo del aviso y en esta captura aún no aparece, porque se construye en P-6.
- Compare `f003-estado-8-error-general-320-claro.png` con la maqueta en el estado 8 a 320 px. El aviso rojo queda debajo de la tarjeta, con el icono arriba a la izquierda y el texto en 3 líneas.

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| — | `/login`, estados 2, 3, 4, 8 y 9 (parcial) | Sin hallazgos: las 40 capturas cumplen las filas que se pueden comprobar (matriz abajo) | — |

**Medidas tomadas de las capturas, comparadas con el diseño:**
| Qué | Diseño (F-003 §5, maqueta, tokens) | Captura |
|---|---|---|
| Tarjeta y campo (≥ 640) | 432 px de tarjeta y unos 382 útiles | `…-1366-*`: tarjeta x 467→899 y campo x 492→874, igual que en el lote 1 |
| Botón "Enviando…" (estado 2) | Rueda de 20 px + gerundio, ancho natural (≥ 640), a todo el ancho (320), foco en el botón | `f003-estado-2-enviando-1366-claro.png`: botón y 296→340 (44 px) con rueda y anillo violeta. `…-320-claro.png`: botón x 33→287, a todo el ancho |
| Error de campo (estados 3 y 4) | Borde `danger` de 2 px, icono de círculo con "!", texto `text-sm` semibold en `danger`, `space-2` bajo el campo y foco en "Correo" | `f003-estado-3-correo-no-valido-1366-claro.png`: borde rojo más grueso dentro del anillo violeta, error en 2 líneas (y 290→330) y botón y 346→390. A 320 px el error ocupa 4 líneas, sin desborde |
| Campo con 255 caracteres (estado 4) | El campo no se ensancha y el texto se desplaza por dentro | `f003-estado-4-correo-de-255-320-claro.png`: el campo conserva sus 254 px útiles y muestra el final, "…@gmail.com". Igual en los 4 anchos |
| `Alert` `danger` (estado 8) | `space-5` bajo la tarjeta, franja de 4 px, relleno `space-4`, icono de 20 px y separación `space-3` | `f003-estado-8-error-general-1366-claro.png`: tarjeta hasta y 364 y aviso desde y 389 (unos 24 px). El texto empieza en x 519 = 467 + 4 + 16 + 20 + 12. El foco queda en **Enviar código** y no aparece el mensaje neutro |
| `Alert` `info` (estado 9) | Sin texto de apoyo, aviso `space-5` bajo el h1, mismas medidas internas que los otros avisos, sin color de estado | `f003-estado-9-en-parte-mensaje-neutro-1366-claro.png`: aviso x 467→899 y y 150→255, texto desde x 519. A 320 px, aviso x 16→304, texto en 5 líneas y sobre arriba a la izquierda |
| Contraste del `Alert` `info` (pares ya verificados; no hay pares nuevos) | `text` sobre `bg` 17,7 · 19,0; franja `border-input` sobre `bg` 4,8 · 4,1 (mínimo 3) | Coincide en las dos variantes (claro y oscuro). En `styles.css`, línea 97, la regla es idéntica a la de la maqueta (línea 92) |
| Correo enviado (estado 12, texto) | Remitente `ShortApp`, asunto exacto, 3 párrafos y el código solo en su línea | `f003-estado-12-correo.txt`: `ShortApp <onboarding@resend.dev>`, "Su código de acceso a ShortApp" y el código `012345` solo en la línea 7. En el dispositivo, el correo llegó a Recibidos como "ShortApp" (`evidence/lote-4/dispositivo.md`) |

**Matriz de revisión (tabla del skill design-system §9 × estado × ancho × modo).** C = claro · O = oscuro · ✅ = coincide · n/a = no aplica. Las 8 columnas de cada estado son: 1366 C, 1366 O, 1024 C, 1024 O, 640 C, 640 O, 320 C y 320 O.

| Fila \ Estado | 2 Enviando | 3 No válido | 4 Correo de 255 | 8 Error general | 9 Mensaje neutro (parcial) |
|---|---|---|---|---|---|
| 1 Estructura y orden | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8: aviso bajo la tarjeta | ✅ ×8: h1 → aviso, sin texto de apoyo; la tarjeta del paso 2 es de P-6 |
| 2 Textos exactos (§5.3) | ✅ ×8 "Enviando…" | ✅ ×8 CA-22 | ✅ ×8 CA-22 | ✅ ×8 CA-43 | ✅ ×8 CA-19/CA-20 |
| 3 Estado construido como en §5.2 (foco incluido) | ✅ ×8: rueda, foco en el botón y campo conservado | ✅ ×8: foco en "Correo" y lo escrito conservado | ✅ ×8: ídem, con desplazamiento dentro del campo | ✅ ×8: foco en **Enviar código** y sin paso 2 | ✅ ×8 en lo que entra en P-4; foco en "Código de acceso" queda para P-6 |
| 4 Formato de valores del dominio (correo con sus mayúsculas y sin cortar) | ✅ ×8 | ✅ ×8 | ✅ ×8: el campo no se ensancha | ✅ ×8 | n/a: el correo escrito se muestra en P-6 |
| 5 Solo tokens (colores en claro y oscuro, espacios y radios) | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 |
| 6 Accesibilidad visible (44 px, etiqueta, icono además de color, foco visible) | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8: sobre y texto, sin depender del color |
| 7 Anchos sin desborde; reglas de celular por debajo de 640 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 |
| 8 Detalles finos | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 |

- **No es hallazgo:** en modo oscuro, el texto del botón principal parece un poco más delgado que en claro. `styles.css` le da a `.btn` el mismo `weight-semibold` en los dos modos. La diferencia viene de cómo Windows dibuja la letra oscura sobre un fondo claro, igual que en el lote 1.
- **Decisión del usuario aplicada:** con Enter, el foco puede quedarse en "Correo" mientras envía. Las capturas del estado 2 muestran el foco en el botón, que es el caso del clic, así que se cumple lo exigido.

**Lo que estas capturas no pueden mostrar** (queda para la prueba E2E, la revisión del código o el dispositivo real):
- `aria-busy="true"` y que un segundo clic o Enter no envíe otra petición (§5.6). En el código, `LoginScreen.tsx`, línea 70, pone `aria-busy`. El conteo de peticiones es de la prueba E2E.
- `aria-invalid` y `aria-describedby` en el error de campo (en `TextField.tsx`, líneas 31 y 32), el `role="alert"` del aviso de error y el `role="status"` del aviso `info` (`Alert.tsx`, línea 46).
- Que el foco esté de verdad donde se ve el anillo (`document.activeElement`), y la regla de Enter frente a clic.
- Que la rueda se quede quieta con el movimiento reducido activado.
- Los colores exactos de cada píxel: los comparé a ojo con los tokens, sin herramienta.
- En el dispositivo, todavía falta comprobar que el código se seleccione con un toque en el celular (`dispositivo.md` lo deja para P-6/P-8). También falta lo del teclado del celular de §5.7 y confirmar en el panel de Resend que salió 1 solo correo, aunque esto último es del plan y no visual.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- Ninguna.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de la tabla §9, en cada estado y cada ancho del lote (matriz completa) | ✅ | Matriz de 8 filas × 5 estados × 8 capturas (40 PNG vistas una por una); n/a solo en la fila 4 del estado 9, con su motivo |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | No hay hallazgos. Cada medida cita su captura y la regla de §5 o del token |
| 3 | Ningún bloqueante basado en algo que no estaba en el diseño aprobado | ✅ | 0 bloqueantes; lo que llega en P-6 no se juzgó |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | Lista "Lo que estas capturas no pueden mostrar" |

STATUS: DONE

# Lote 5 - revision visual
**Fecha:** 2026-12-10 · **Trabajo:** Revisión visual (lote 5, paso P-5: límite de envíos; HEAD `aae1d9f`, app en `a29ee04`)

## Resumen
Revisé una por una las 30 capturas que recibí de `evidence/capturas/lote-5/`. Hay 24 nuevas: los estados 5 (espere un minuto), 6 (máximo por hora) y 7 (máximo por día), a 1366, 1024, 640 y 320 px, en claro y en oscuro. Las otras 6 son del estado 2 (enviando) y cambiaron de hash. Comparé los avisos con F-003 §5.2, §5.3 y §5.5, con la maqueta `_project/design/F-003/mockup.html` (estados 5, 6 y 7), con `design-system.md` y con el plan §6.1. **0 bloqueantes, 0 pegas menores y 0 mejoras.** Las 6 capturas del estado 2 las comparé lado a lado con las del lote 4 que tienen el mismo nombre: **no hay ningún cambio visible**. La única diferencia posible es el cuadro de la animación de la rueda, que gira, y eso no cambia ni la estructura, ni el texto, ni los colores, ni las medidas. Las 35 capturas iguales por hash no las revisé otra vez (PV-CAP, D-046).

## Archivos creados o modificados
- `_project/slices/VS-002/reports/designer.md`: esta sección, agregada al final.

## Cómo revisar
- Ponga lado a lado `f003-estado-7-maximo-por-dia-1366-claro.png` y la maqueta F-003 en el estado 7, a 1366 px y en modo claro. Debe ver, debajo de la tarjeta, un aviso de fondo crema con una franja ámbar a la izquierda, el triángulo con "!" y el texto en 2 líneas. El foco (anillo violeta) queda en **Enviar código** y el correo sigue escrito en el campo.
- Abra `f003-estado-6-maximo-por-hora-320-oscuro.png`. A 320 px el aviso ocupa 4 líneas, con el icono arriba a la izquierda, y no hay desplazamiento horizontal.

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| — | `/login`, estados 2, 5, 6 y 7 | Sin hallazgos: las 30 capturas cumplen todas las filas que se pueden comprobar (matriz abajo) | — |

**Medidas y comprobaciones tomadas de las capturas, comparadas con el diseño:**
| Qué | Diseño (F-003 §5, maqueta, tokens) | Captura |
|---|---|---|
| Posición del aviso | `Alert` `warning` bajo el formulario (fuera de la tarjeta), separado por `space-5`, en la columna `width-message` | `f003-estado-5-espere-un-minuto-1366-claro.png`: la tarjeta termina en y 364 y el aviso empieza en y 389, unos 24 px más abajo. El aviso va de x 467 a 899, igual que la tarjeta. Es la misma medida que tenía el `Alert` `danger` aprobado en el lote 4 |
| Medidas internas | Franja de 4 px, relleno `space-4`, icono de 20 px y separación `space-3` | El texto empieza en x 519 = 467 + 4 + 16 + 20 + 12, en los tres estados a 1366 px |
| Colores (claro) | `warning-surface` #FFFBEB, `warning-text` #92400E y `warning-border` #F59E0B | Fondo crema, texto e icono marrón y borde y franja ámbar. En `styles.css`, la línea 9 tiene los mismos valores que la maqueta y la línea 95 aplica `.alert-warning` con los tres tokens |
| Colores (oscuro) | #422006, #FCD34D y #B45309 | Fondo marrón oscuro, texto e icono amarillos y borde y franja naranja quemado. En `styles.css`, la línea 31 tiene los mismos valores que la maqueta |
| Contraste (son pares ya verificados; no hay pares nuevos) | `warning-text` sobre `warning-surface`: 6,8 en claro y 10,1 en oscuro (mínimo 4,5) | Los colores coinciden con los tokens, así que se mantiene lo ya calculado |
| Foco (§5.2) | Se queda en **Enviar código** | Anillo violeta (`focus-ring`) alrededor del botón en las 24 capturas, sin anillo en "Correo" |
| El campo conserva lo escrito, sin error de campo | `dueno@gmail.com` en el campo, borde normal y sin `aria-invalid` | Lo escrito sigue en el campo y el borde es el gris normal de `border-input` en las 24 capturas. No hay mensaje de error bajo el campo |
| Botón según el ancho (§5.5) | Ancho natural a la izquierda en ≥ 640 px y a todo el ancho en 320 px | A 1366, 1024 y 640 px el botón tiene su ancho natural. A 320 px va de x 33 a 287, a todo el ancho |
| Aviso a 320 px (§5.5) | De 4 a 6 líneas, con el icono arriba a la izquierda | Estados 5, 6 y 7 a 320 px: 4 líneas cada uno, con el triángulo alineado a la primera línea. El aviso va de x 16 a 304 y no hay desplazamiento horizontal |
| Alto (§5.5) | El paso 1 con un aviso mide unos 420 px y cabe en 1366 × 768 | El aviso termina en y 470 a 1366 px: cabe con espacio de sobra |
| Icono | Triángulo con "!", de 20 px, en `currentColor` y `aria-hidden` | Coincide con el SVG `warning` de la maqueta (línea 180) y con `WarningIcon` de `Alert.tsx`, que lleva `aria-hidden="true"` |
| Estado 2, frente al lote 4 | Sin cambios esperados | Comparé las 6 parejas: botón, rueda, texto "Enviando…", anillo, campo y tarjeta están en el mismo lugar y con el mismo color. Solo puede variar el ángulo de la rueda (animación), que no se ve como diferencia a simple vista |

**Textos exactos** (§5.3 y el plan §6.1, contra las capturas y `web/src/ui/texts.ts`, líneas 47 a 49):
- Estado 5 (CA-24, `CODE_REQUEST_TOO_SOON`): "Ya se pidió un código hace menos de un minuto. Espere un momento antes de pedir otro." ✅ Coincide letra por letra, tildes incluidas.
- Estado 6 (CA-25, `HOURLY_CODE_LIMIT`): "Se pidieron demasiados códigos en la última hora. Inténtelo de nuevo dentro de una hora." ✅ Coincide.
- Estado 7 (CA-42, `DAILY_CODE_LIMIT`): "Se alcanzó el máximo de 20 códigos por día. Podrá pedir otro desde las 19:00, hora de Colombia." ✅ Coincide, con la hora fija en formato de 24 h tal como dice la regla de valores del dominio.

**Matriz de revisión (tabla del skill design-system §9 × estado × ancho × modo).** C = claro · O = oscuro · ✅ = coincide. Las 8 columnas de los estados 5, 6 y 7 son: 1366 C, 1366 O, 1024 C, 1024 O, 640 C, 640 O, 320 C y 320 O. El estado 2 tiene solo las 6 capturas que cambiaron de hash: 1366 C, 1024 C, 1024 O, 640 C, 640 O y 320 O.

| Fila \ Estado | 2 Enviando (6, frente al lote 4) | 5 Espere un minuto | 6 Máximo por hora | 7 Máximo por día |
|---|---|---|---|---|
| 1 Estructura y orden | ✅ ×6, igual que en el lote 4 | ✅ ×8: h1 → apoyo → tarjeta → aviso | ✅ ×8 | ✅ ×8 |
| 2 Textos exactos (§5.3 y §6.1) | ✅ ×6 "Enviando…" | ✅ ×8 CA-24 | ✅ ×8 CA-25 | ✅ ×8 CA-42 |
| 3 Estado construido como en §5.2 (foco incluido) | ✅ ×6 | ✅ ×8: foco en **Enviar código**, campo conservado y sigue en el paso 1 | ✅ ×8 | ✅ ×8 |
| 4 Formato de valores del dominio (correo y hora 19:00) | ✅ ×6 | ✅ ×8 | ✅ ×8 | ✅ ×8: "19:00", en 24 h |
| 5 Solo tokens (colores en claro y oscuro, espacios y radios) | ✅ ×6 | ✅ ×8: `warning-*` | ✅ ×8 | ✅ ×8 |
| 6 Accesibilidad visible (44 px, etiqueta, icono además de color, foco visible) | ✅ ×6 | ✅ ×8: triángulo y texto, sin depender del color | ✅ ×8 | ✅ ×8 |
| 7 Anchos sin desborde; reglas de celular por debajo de 640 | ✅ ×6 | ✅ ×8 | ✅ ×8 | ✅ ×8 |
| 8 Detalles finos | ✅ ×6 | ✅ ×8 | ✅ ×8 | ✅ ×8 |

- **No es hallazgo (ya conocido desde el lote 1):** en modo oscuro, el texto del botón principal parece un poco más delgado que en claro. Es la forma en que Windows dibuja la letra oscura sobre un fondo claro; el peso en `styles.css` es el mismo.
- **Los tres avisos se ven iguales salvo el texto.** Es lo que pide el diseño (§5.2: "Ídem, con su texto"). Los distingue el texto y no el color, que es lo correcto, porque los tres son del mismo tipo: hay que esperar.

**Lo que estas capturas no pueden mostrar** (queda para la prueba E2E, la revisión del código o el dispositivo real):
- El `role="status"` de los tres avisos: en `Alert.tsx`, la línea 46 lo pone para `warning`. Los `data-testid` (`code-wait-alert`, `code-hourly-alert` y `code-daily-alert`) los comprueba la E2E.
- Que el foco esté de verdad en **Enviar código** (`document.activeElement`), que el campo no tenga `aria-invalid` y que no aparezca el paso 2 (§5.6, prueba E2E).
- Que el aviso desaparezca al volver a enviar (estado 2) y que siga visible mientras se escribe (§5.2).
- Que el lector de pantalla anuncie el aviso sin interrumpir, en el dispositivo real.
- Los colores exactos de cada píxel: los comparé a ojo con los tokens, sin herramienta.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- Ninguna.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de la tabla §9, en cada estado y cada ancho del lote (matriz completa) | ✅ | Matriz de 8 filas × 4 estados: 24 capturas de avisos y 6 del estado 2. Vi las 30 PNG una por una, y además las 6 del lote 4 para comparar |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | No hay hallazgos. Cada medida cita su captura y la regla de §5, del token o del plan §6.1 |
| 3 | Ningún bloqueante basado en algo que no estaba en el diseño aprobado | ✅ | 0 bloqueantes |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | Lista "Lo que estas capturas no pueden mostrar" |

STATUS: DONE

# Lote 6 - revision visual
**Fecha:** 2026-12-11 · **Trabajo:** Revisión visual (lote 6, paso P-6: pantalla para escribir el código; commit `ff017fb`)

## Resumen
Revisé una por una las 39 capturas que recibí de `evidence/capturas/lote-6/`:
- **32 nuevas:** F-003 estados 9 (código pedido), 10 (correo de 254 caracteres) y 11 (de vuelta con "Cambiar correo"), y F-004 estado 1 (vacío). Cada estado tiene 8 capturas: 1366, 1024, 640 y 320 px, en claro y en oscuro.
- **7 cambiadas:** F-003 estado 2 (enviando).

Las comparé con F-003 §5.1, §5.2, §5.3 y §5.5, con F-004 §5.1, §5.2, §5.3 y §5.5, con la maqueta `_project/design/F-003/mockup.html` (función `stepCode` y estados 9 a 11) y con `design-system.md` (`Alert` `info`, `Button` `link` y `SentToEmail`). **Resultado: 0 bloqueantes, 0 pegas menores y 0 mejoras.**
- **Estado 2:** el cambio es esperable y no es un defecto. Puse lado a lado 1366 C, 1366 O y 320 C con sus pares del lote 5. Solo cambia el ángulo de la rueda, que gira y se captura en otro momento. El botón, el texto, el anillo, el campo y la tarjeta están en el mismo lugar y tienen el mismo color.
- **F-003 estado 9 y F-004 estado 1:** se ven iguales en las 8 parejas, como avisó el tester. Las comparé a ojo, no por hash.

Las 50 capturas iguales por hash no las revisé otra vez (PV-CAP, D-046).

## Archivos creados o modificados
- `_project/slices/VS-002/reports/designer.md`: esta sección, agregada al final.

## Cómo revisar
- Abra `f003-estado-9-codigo-pedido-1366-claro.png`. Debajo del título debe ver el mensaje neutro, con fondo blanco, franja gris a la izquierda, el sobre y 3 líneas de texto. Más abajo, la tarjeta muestra "Correo", luego `dueno@gmail.com` y "Cambiar correo" subrayado en la misma línea. Después vienen el campo "Código de acceso" con el anillo violeta, la ayuda y **Entrar** con su ancho natural.
- Abra `f003-estado-10-correo-de-254-320-claro.png`. El correo largo se parte en 9 líneas sin salirse de la tarjeta, "Cambiar correo" queda debajo y no hay desplazamiento horizontal.
- Abra `f003-estado-11-cambiar-correo-1366-claro.png`. Es el paso 1 con `dueno@gmail.com` ya escrito, el foco en "Correo" y sin aviso.

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| — | `/login`: F-003 estados 2, 9, 10 y 11, y F-004 estado 1 | Sin hallazgos. Las 39 capturas cumplen todas las filas que se pueden comprobar (ver la matriz abajo) | — |

**Comprobaciones tomadas de las capturas y comparadas con el diseño:**
| Qué | Diseño aprobado | Captura |
|---|---|---|
| Orden del paso 2 (F-003 §5.1, F-004 §5.1) | h1 → `Alert` `info` → tarjeta con `SentToEmail` → "Código de acceso" → ayuda → **Entrar**. Sin texto de apoyo | Mismo orden en las 32 capturas de los estados 9, 10 y F-004 1. El texto de apoyo "Escriba su correo…" no aparece en el paso 2, como pide §5.3 ("solo paso 1") |
| `Alert` `info` (design-system) | Fondo `bg`, texto `text`, borde `border`, franja `border-input` e icono de sobre sin color de estado | En claro: fondo blanco, texto casi negro, borde gris claro, franja gris media y sobre en el color del texto. En oscuro: fondo negro de la página, texto claro y franja gris. No hay verde de éxito (§5.1, D-033). En `styles.css`, la línea 98 es idéntica a la de la maqueta (línea 92) |
| `SentToEmail` a ≥ 640 px | Etiqueta `text-sm` semibold `text-muted`. Debajo, el correo semibold y "Cambiar correo" en la misma línea, separados por `space-4` | Estado 9 a 1366, 1024 y 640: `dueno@gmail.com` y "Cambiar correo" van en la misma línea, a unos 16 px de distancia. La etiqueta "Correo" va en gris. Las líneas 101 a 104 de `styles.css` son idénticas a las 94 a 97 de la maqueta |
| `SentToEmail` a 320 px (§5.5) | "Cambiar correo" **siempre debajo**, a la izquierda | Estado 9 y F-004 1 a 320: el botón queda debajo del correo, alineado a la izquierda. La línea 129 de `styles.css` lo pone en columna por debajo de 640 |
| Correo de 254 caracteres (estado 10, D-029) | Se parte en cualquier carácter y nunca ensancha la página. A 382 px útiles, "Cambiar correo" **puede** bajar de línea (los dos casos son válidos). A 320 px son "unas 8 líneas" | A 1366, 1024 y 640: 7 líneas dentro de la tarjeta, con "Cambiar correo" debajo y a la izquierda. A 320: 9 líneas, con la tarjeta de x 16 a 304. No hay barra ni corte en ningún ancho. Es el caso "puede" previsto, y 9 líneas está dentro de "unas 8" |
| Alto con el correo de 254 a 1366 × 768 (§5.5) | **Puede** pasar del borde | La tarjeta termina en y 720: cabe sin desplazamiento |
| Mensaje neutro (F-004 §5.5) | 3 líneas a 382 px útiles y unas 5 o 6 a 320 px | 3 líneas a 1366, 1024 y 640, y 5 líneas a 320 |
| Foco en el paso 2 (F-003 §5.2 estado 9, F-004 estado 1) | En "Código de acceso" | Anillo violeta (`focus-ring`) en el campo del código en las 32 capturas. En oscuro, el anillo es lila |
| **Entrar** según el ancho | Ancho natural a la izquierda en ≥ 640 px y a todo el ancho en 320 px | Ancho natural a 1366, 1024 y 640. A 320 va de x 33 a 287 |
| Estado 11 (§5.2) | Paso 1 con el correo ya escrito, sin error ni aviso, y el foco en "Correo" | Las 8 capturas muestran el texto de apoyo, `dueno@gmail.com` en el campo con el anillo violeta, borde normal, **Enviar código** sin foco y nada debajo de la tarjeta. Tiene la misma estructura que el paso 1 del estado 2 de este lote, pero sin la rueda y con el foco en el campo |
| Estado 2, frente al lote 5 | Sin cambios esperados | Solo cambia el ángulo de la rueda (animación). Todo lo demás está igual, también en 1024 C/O, 640 O y 320 O, que comparé con su descripción aprobada en el lote 5 |
| Contraste | No hay pares nuevos: `text`/`bg`, `text-muted`/`surface`, `text`/`surface` y `primary`/`primary-foreground` ya están verificados en `design-system.md` | Los colores coinciden con los tokens. La franja `border-input` es decorativa, no es un control |

**Textos exactos** (F-003 §5.3 y F-004 §5.3, contra las capturas y `web/src/ui/texts.ts`, líneas 36 a 55):
- Mensaje neutro (CA-19, CA-20): "Si el correo está autorizado, le llegará un código de 6 números. Si no lo ve en la bandeja de entrada, revise Spam y Promociones." ✅ Coincide letra por letra, con tildes.
- Etiqueta "Correo" ✅ · "Cambiar correo" ✅ · "Código de acceso" ✅ · "Los 6 números que le llegaron al correo" (sin punto final, igual que en §5.3) ✅ · "Entrar" ✅ · "Entrar al panel" ✅.
- Correo escrito: `dueno@gmail.com` y el de 254 caracteres terminan en `…muyl@gmail.com`, como en la maqueta (`EMAIL_LONG_254`) ✅.

**Matriz de revisión (tabla del skill design-system §9 × estado × ancho × modo).** C = claro · O = oscuro · ✅ = coincide. Los estados 9, 10, 11 y F-004 1 tienen sus 8 capturas: 1366 C/O, 1024 C/O, 640 C/O y 320 C/O. El estado 2 tiene las 7 que cambiaron: 1366 C/O, 1024 C/O, 640 O y 320 C/O.

| Fila \ Estado | F-003 2 Enviando (7) | F-003 9 Código pedido | F-003 10 Correo de 254 | F-003 11 Cambiar correo | F-004 1 Vacío |
|---|---|---|---|---|---|
| 1 Estructura y orden | ✅ ×7, igual que en el lote 5 | ✅ ×8 | ✅ ×8 | ✅ ×8: h1 → apoyo → tarjeta | ✅ ×8, igual que el estado 9 |
| 2 Textos exactos | ✅ ×7 "Enviando…" | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 |
| 3 Estado como en §5.2 (foco incluido) | ✅ ×7: foco en el botón | ✅ ×8: foco en el código | ✅ ×8 | ✅ ×8: foco en "Correo", sin aviso | ✅ ×8: campo vacío y sin error |
| 4 Formato de valores del dominio (correo tal como se escribió) | ✅ ×7 | ✅ ×8 | ✅ ×8: se parte en cualquier carácter | ✅ ×8 | ✅ ×8 |
| 5 Solo tokens (claro y oscuro, espacios y radios) | ✅ ×7 | ✅ ×8: `alert-info`, `sent-to-*` y `btn-link` | ✅ ×8 | ✅ ×8 | ✅ ×8 |
| 6 Accesibilidad visible (44 px, etiquetas, icono además del color, foco visible) | ✅ ×7 | ✅ ×8: "Cambiar correo" con zona de 44 px de alto (la fila mide eso), subrayado y no solo color | ✅ ×8 | ✅ ×8 | ✅ ×8 |
| 7 Anchos sin desborde; reglas de celular por debajo de 640 | ✅ ×7 | ✅ ×8 | ✅ ×8: sin desplazamiento horizontal, incluso a 320 | ✅ ×8 | ✅ ×8 |
| 8 Detalles finos | ✅ ×7 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 |

- **No es hallazgo (ya conocido desde el lote 1):** en oscuro, el texto del botón principal parece algo más delgado. Es la forma en que Windows dibuja esa letra; el peso es el mismo.
- **No es hallazgo:** a ≥ 640 px el espacio entre "Correo" y el correo se ve mayor que a 320 px. Se debe a que la fila mide 44 px (el alto mínimo de "Cambiar correo") y centra el correo. Así lo hace la maqueta (`.sent-to-row`, `align-items: center`).

**Lo que estas capturas no pueden mostrar** (queda para la prueba E2E, la revisión del código o el dispositivo real):
- Que en el estado 11 el cursor quede **al final** del correo: en la captura no se ve el cursor. `LoginScreen.tsx`, línea 77, dice que lo hace; lo confirman la E2E o el portátil.
- Que "Cambiar correo" no mande ninguna petición y que vacíe el campo del código (F-003 §5.6, F-004 §5.1): prueba E2E.
- Que pasar al paso 2 no cree una entrada en el historial y que recargar muestre el paso 1 vacío (F-003 §5.1).
- `role="status"` del mensaje neutro (`Alert.tsx`, línea 46) y `aria-hidden` del sobre (línea 26): están en el código. El anuncio del lector de pantalla se confirma en el dispositivo real.
- Los atributos del campo del código (`inputmode="numeric"`, `autocomplete="one-time-code"`, `enterkeyhint="go"`): el teclado numérico y la sugerencia del código solo se ven en el celular real (F-004 §5.7).
- El anillo de foco al recorrer con Tab "Cambiar correo" → campo → **Entrar**, en el portátil.
- Los colores exactos de cada píxel: los comparé a ojo con los tokens.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- Ninguna.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de la tabla §9, en cada estado y cada ancho del lote (matriz completa) | ✅ | Matriz de 8 filas × 5 estados: 32 capturas nuevas y 7 del estado 2. Vi las 39 PNG una por una, y además 3 del lote 5 para comparar |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | No hay hallazgos. Cada comprobación cita su captura y la regla de §5, del token o de la maqueta |
| 3 | Ningún bloqueante basado en algo que no estaba en el diseño aprobado | ✅ | 0 bloqueantes |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | Lista "Lo que estas capturas no pueden mostrar" |

STATUS: DONE

# Lote 8 - revision visual
**Fecha:** 2026-12-11 · **Trabajo:** Revisión visual (lote 8, paso P-8: panel con sesión; commit `35b3d4d`)

## Resumen
Revisé una por una las 96 capturas de `evidence/capturas/lote-8/`:
- **48 nuevas de F-004:** estados 2 (entrando), 3 (código no válido), 4 (forma del código), 5 (texto largo), 7 (error general) y 8 (panel). Cada estado tiene 8 capturas: 1366, 1024, 640 y 320 px, en claro y en oscuro.
- **7 de F-003, estado 2 (enviando).** Las comparé con sus pares del lote 6.
- **41 del panel de VS-001.** Las comparé con las originales de `VS-001/evidence/capturas/lote-7/`: estados 4, 11, 12 y 13 (32), estado 10 (8) y estado 6 a 1366 en oscuro (1).

Las comparé con F-004 §5, F-003 §5, F-001 §5, las maquetas de F-004 (estados 2 a 8) y F-001, y `design-system.md`. **Resultado: 0 bloqueantes, 1 pega menor (el nombre de 8 archivos de evidencia, no la app) y 1 mejora futura.**

- **F-003 estado 2, cuál es el cambio:** son las dos cosas a la vez. En el código, "Enviar código" y "Entrar" ahora usan el mismo botón (`SubmitButton`, `LoginScreen.tsx`, líneas 94 a 110). Ese botón genera las mismas clases, la misma rueda y el mismo `aria-busy` que antes. Por eso, en pantalla, lo único que cambia frente al lote 6 es el ángulo de la rueda. Puse lado a lado 1024 C y 320 C con sus pares del lote 6: el botón, el texto "Enviando…", el anillo, el campo y la tarjeta están en el mismo lugar y tienen el mismo color.
- **Panel de VS-001, ¿el cambio era esperable?** Sí, en las 41:
  - **Estados 4, 11, 12 y 13 (32):** el único cambio visible es el **anillo de foco violeta** (lila en oscuro) en el botón que tiene el foco: **Acortar** o "Acortando…" en los estados 4 y 11, y **Copiar** en los 12 y 13. Es justo lo que pedía DT-004 y lo que dice F-001 §5.2 en la columna "Foco". En los estados 12 y 13 también cambia la dirección corta (`…/oh0kF5` frente a `…/8U3GWl`), porque se genera al azar en cada corrida.
  - **Estado 10 (8):** solo cambia el número de corrida en la dirección larga de ejemplo (`run=1796997598507-27936-1` frente a `run=1796753789727-26636-1`). La prueba lo genera en cada corrida. El aviso, el foco en "Dirección larga" y el resto de la pantalla quedan igual.
  - **Estado 6, 1366 en oscuro (1):** a simple vista es igual a la original. La diferencia de hash no se ve. Puede venir del suavizado del texto o del cursor del campo, y no es un defecto.
  - **Que ahora se entre con la cookie de sesión no cambia nada visible.** La barra superior sigue diciendo "ShortApp · Panel" y no aparece ningún elemento nuevo.

## Archivos creados o modificados
- `_project/slices/VS-002/reports/designer.md`: esta sección, agregada al final.

## Cómo revisar
- Abra `f004-estado-3-codigo-no-valido-320-claro.png`. Debe ver el mensaje neutro y, debajo, el correo y "Cambiar correo". El campo del código tiene borde rojo y anillo violeta. Debajo van la ayuda y el mensaje rojo con el círculo "!" en 4 líneas. **Entrar** ocupa todo el ancho.
- Abra `f004-estado-7-error-general-1366-claro.png`. El campo conserva `012345` sin borde rojo, el anillo está en **Entrar** y debajo de la tarjeta aparece el aviso rosado "No se pudo comprobar el código…".
- Ponga lado a lado `vs001-f001-estado-12-exito-1366-claro.png` y `VS-001/evidence/capturas/lote-7/estado-12-exito-1366-claro.png`. La única diferencia es el anillo violeta alrededor de **Copiar** (y la dirección corta, que cambia en cada corrida).

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| 1 | Evidencia (no es la app) | Los 8 archivos del estado 10 se llaman `vs001-f001-f001-estado-10-…`, con `f001` repetido. El prefijo `vs001-f001-` se sumó a un original que ya empezaba por `f001-`. No afecta la app ni la revisión. Si el Manager quiere unificar, el nombre sería `vs001-f001-estado-10-aviso-repetida-<ancho>-<modo>.png` | Pega menor (evidencia) |
| 2 | `/login`, F-004 estado 2 | Mientras dice "Entrando…", "Cambiar correo" no responde (`aria-disabled`, `SentToEmail.tsx`, línea 23), pero se ve igual que siempre. El diseño aprobado no pide un aspecto distinto: la maqueta tampoco lo cambia (`mockup.html`, línea 211). Como la espera dura menos de un segundo, se puede dejar así. Si más adelante se quiere, se podría bajar su opacidad con un token nuevo | Mejora futura |

**Comprobaciones tomadas de las capturas y comparadas con el diseño:**
| Qué | Diseño aprobado | Captura |
|---|---|---|
| Orden de la pantalla del código (F-004 §5.1) | h1 → `Alert` `info` → tarjeta (correo y "Cambiar correo" → "Código de acceso" → ayuda → error → **Entrar**) → aviso | Mismo orden en las 40 capturas de los estados 2 a 7. El mensaje neutro, el correo y "Cambiar correo" se ven en todos los estados, también con error (§5.1) |
| Estado 2 (§5.2) | Rueda y "Entrando…", foco en el botón, sin error ni aviso, y el campo conserva lo escrito | En las 8 capturas: rueda y "Entrando…", anillo en el botón y `012345` en el campo, sin mensajes |
| Estados 3 y 4 (§5.2) | Borde `danger` de 2 px, icono "!", texto exacto, lo escrito se conserva y el foco va en el campo | En las 16 capturas: borde rojo dentro del anillo violeta, círculo "!" y texto semibold en rojo bajo la ayuda. Se conservan `012345` (3) y `12345` (4) |
| Estado 5 (§5.2, D-029) | Campo sin ensancharse, con el texto desplazado dentro. Correo partido en varias líneas, sin desplazamiento horizontal | A 1366, 1024 y 640: el correo en 7 líneas y "Cambiar correo" debajo. A 320: 9 líneas ("unas 8"). Los 200 dígitos se desplazan dentro del campo (se ve el final, `…456789`). La tarjeta no se sale en ningún ancho |
| Alto con el correo de 254 a 1366 × 768 (§5.5) | **Puede** pasar del borde | La página mide 798 px: pasa unos 30 px del borde. Es el caso "puede" previsto, y el campo con foco (y 563 a 607) queda a la vista |
| Estado 7 (§5.2) | `Alert` `danger` bajo la tarjeta, el campo conserva lo escrito sin borde rojo y el foco va en **Entrar** | En las 8 capturas: aviso rosado con franja roja (en oscuro, granate con texto rojo claro) e icono "!". El anillo está en **Entrar** y el campo tiene borde normal |
| "Un mensaje a la vez" (§5.2) | El error del campo y el aviso no se muestran juntos | Los estados 3, 4 y 5 no tienen aviso, y el 7 no tiene error de campo |
| Estado 8 (§5.1, CA-31) | Panel de F-001 en su estado 3, foco en "Dirección larga" y sin mensaje de bienvenida | En las 8 capturas: "ShortApp · Panel", h1 "Acortar un enlace", campos vacíos, anillo en "Dirección larga" y ningún mensaje |
| **Entrar** y **Acortar** según el ancho | Ancho natural a la izquierda en ≥ 640 px y a todo el ancho en 320 px | Así en todos los estados. A 320, **Entrar** va de x 33 a 287 |
| Líneas de los mensajes a 320 px (F-004 §5.5) | Mensaje neutro en "unas 5–6"; errores y avisos en "3–5" | Mensaje neutro en 5 líneas, CA-32 en 4 y error general en 3. CA-33 ocupa 2, porque es más corto que lo que supuso la cuenta. No es un defecto: sigue con el icono arriba a la izquierda y no desborda |
| Foco de VS-001 con el teclado (F-001 §5.2, DT-004) | Anillo en el botón que tiene el foco en los estados 4, 11, 12 y 13 | Anillo `focus-ring` visible en las 32 capturas: violeta en claro y lila en oscuro, separado 2 px del botón |
| Tokens en `styles.css` | Ningún color ni medida fuera de los tokens | Los 18 valores con `#` o `px` están solo en las definiciones de `:root` (líneas 5 a 32) y en el corte `@media (max-width: 639px)` |
| Contraste | No hay pares nuevos. `focus-ring` frente a `bg` y `surface` ya está verificado (7,1 y 6,8 en claro; 7,3 y 6,5 en oscuro) | Los colores de las capturas coinciden con los tokens |

**Textos exactos** (F-004 §5.3 contra las capturas y `web/src/ui/texts.ts`, líneas 56 a 63):
- "Entrando…" (con un solo carácter "…") ✅
- CA-32: "El código no es válido o ya venció. Revise el último correo que recibió. Para pedir otro, use Cambiar correo." ✅
- CA-33: "El código debe tener 6 números, sin letras ni espacios." ✅
- Error general: "No se pudo comprobar el código. Revise su conexión e inténtelo de nuevo." ✅
- "Código de acceso" ✅ · "Los 6 números que le llegaron al correo" ✅ · "Entrar" ✅ · "Enviando…" (F-003, línea 41) ✅
- Panel de VS-001: "No se pudo crear el enlace. Revise su conexión e inténtelo de nuevo.", "Esta dirección larga ya está guardada. No se creó un enlace nuevo." (la primera frase en negrita), "Enlace creado", "Dirección corta copiada." y "Acortando…" ✅. Son iguales a las originales.

**Matriz de revisión (tabla del skill design-system §9 × estado × ancho × modo).** C = claro · O = oscuro · ✅ = coincide. Los estados de F-004 y los estados 4, 10, 11, 12 y 13 de VS-001 tienen 8 capturas cada uno (1366, 1024, 640 y 320, en C y O). F-003 estado 2 tiene 7 (1366 O, 1024 C/O, 640 C/O y 320 C/O). El estado 6 de VS-001 tiene 1 (1366 O).

| Fila \ Estado | F-004 2 | F-004 3 | F-004 4 | F-004 5 | F-004 7 | F-004 8 | F-003 2 (7) | VS-001 4 | VS-001 10 | VS-001 11 | VS-001 12 | VS-001 13 | VS-001 6 (1) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 Estructura y orden | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×7 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ |
| 2 Textos exactos | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×7 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ |
| 3 Estado como en §5.2 (foco incluido) | ✅ ×8: en el botón | ✅ ×8: en el campo | ✅ ×8: en el campo | ✅ ×8: en el campo | ✅ ×8: en **Entrar** | ✅ ×8: en "Dirección larga" | ✅ ×7: en el botón | ✅ ×8: anillo en el botón | ✅ ×8: en "Dirección larga" | ✅ ×8: anillo en **Acortar** | ✅ ×8: anillo en **Copiar** | ✅ ×8: anillo en **Copiar** | ✅ |
| 4 Formato de los valores (correo tal como se escribió, dirección corta) | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8: partido en cualquier carácter | ✅ ×8 | ✅ ×8 | ✅ ×7 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8: a 320, en 2 líneas | ✅ ×8 | ✅ |
| 5 Solo tokens (C y O) | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×7 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ |
| 6 Accesibilidad visible (44 px, etiquetas, icono además del color, foco visible) | ✅ ×8 | ✅ ×8: "!" y texto | ✅ ×8 | ✅ ×8 | ✅ ×8: "!" y texto | ✅ ×8 | ✅ ×7 | ✅ ×8 | ✅ ×8: triángulo y texto | ✅ ×8 | ✅ ×8: ✓ y texto | ✅ ×8 | ✅ |
| 7 Anchos sin desborde | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8: sin barra, incluso a 320 | ✅ ×8 | ✅ ×8 | ✅ ×7 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ |
| 8 Detalles finos | ✅ ×8 (ver mejora 2) | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×7 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ ×8 | ✅ |

- **No es hallazgo:** en el estado 3, las capturas usan `012345` y la maqueta usa `483920`. Son datos de ejemplo distintos y no cambian el diseño.
- **No es hallazgo (ya conocido desde el lote 1):** en oscuro, el texto del botón principal parece algo más delgado. Es la forma en que Windows dibuja esa letra; el peso es el mismo.

**Lo que estas capturas no pueden mostrar** (queda para la prueba E2E, la revisión del código o el dispositivo real):
- Que el doble clic o el Enter durante "Entrando…" no mande una segunda petición (F-004 §5.6). Prueba E2E. En el código, `LoginScreen.tsx`, línea 188, corta el segundo envío.
- Que "Cambiar correo" no responda mientras dice "Entrando…" (F-004 §5.2). Está en `SentToEmail.tsx`, línea 24; lo confirma una prueba o el portátil.
- `role="alert"` del error general y `aria-invalid` solo en los estados 3 y 4: están en el código; el anuncio del lector de pantalla se confirma en el dispositivo real.
- Que el foco esté de verdad donde se ve el anillo (`document.activeElement`). En el panel de VS-001, que se llegó con el teclado (DT-004) es lo que dice el tester. La captura muestra el anillo, que sale con `:focus-visible`.
- El recorrido real con el código del Gmail y que el panel quede con el foco en "Dirección larga" (F-004 §5.7, P-8 y P-10).
- El teclado numérico, la sugerencia del código (`one-time-code`) y la tecla "Ir" en el celular.
- El estado 6 de F-004 (bloqueo): es de P-9 y no está en este lote.

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- **Cerrar DT-004** (`_project/tech-debt.md`). Las 32 capturas de los estados 4, 11, 12 y 13 de VS-001 ya muestran el anillo de foco en el botón, que era lo que pedía la deuda. Lo registra el Manager si está de acuerdo.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de la tabla §9, en cada estado y cada ancho del lote (matriz completa) | ✅ | Matriz de 8 filas × 13 grupos de estados, que cubre las 96 capturas. Vi las 96 PNG una por una. Para comparar, abrí además 2 del lote 6 y 7 originales de VS-001 lote 7 |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | Hallazgo 1: los nombres de archivo del estado 10. Hallazgo 2: F-004 §5.2, `mockup.html` línea 211 y `SentToEmail.tsx` línea 23 |
| 3 | Ningún bloqueante basado en algo que no estaba en el diseño aprobado | ✅ | 0 bloqueantes. El hallazgo 2 no estaba en el diseño, así que va como mejora futura |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | Lista "Lo que estas capturas no pueden mostrar" |

STATUS: DONE

# Lote 9 - revision visual
**Fecha:** 2026-12-11 · **Trabajo:** Revisión visual (lote 9, paso P-9: bloqueo tras 5 códigos equivocados; commit `c897c2e`)

## Resumen
Revisé una por una las 8 capturas nuevas de `evidence/capturas/lote-9/`: F-004, estado 6 (bloqueo), a 1366, 1024, 640 y 320 px, en claro y en oscuro. No se omitió ninguna por hash. Las comparé con F-004 §5.1, §5.2 (estado 6), §5.3 (texto de CA-36) y §5.5, con el estado 6 de la maqueta (`_project/design/F-004/mockup.html`, línea 245) y con `design-system.md` (tokens `warning-*` y `Alert`). **Resultado: 0 bloqueantes, 0 mejoras futuras y 0 pegas menores.**

## Archivos creados o modificados
- `_project/slices/VS-002/reports/designer.md`: esta sección, agregada al final.

## Cómo revisar
- Abra `f004-estado-6-bloqueo-1366-claro.png`. El campo conserva `012345` con su borde gris normal, no rojo. El anillo violeta está en **Entrar**. Debajo de la tarjeta aparece el aviso ámbar con el triángulo "!" y el texto "Hubo demasiados intentos con códigos equivocados. Espere 15 minutos e inténtelo de nuevo."
- Abra `f004-estado-6-bloqueo-320-oscuro.png`. **Entrar** ocupa todo el ancho, con el anillo lila. El aviso tiene fondo café oscuro, texto amarillo y 4 líneas, y no hay barra horizontal.

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| — | `/login`, F-004 estado 6 | Ninguno | — |

**Comprobaciones tomadas de las capturas y comparadas con el diseño:**
| Qué | Diseño aprobado | Captura |
|---|---|---|
| Orden (F-004 §5.1) | h1 → `Alert` `info` → tarjeta (correo y "Cambiar correo" → "Código de acceso" → ayuda → **Entrar**) → aviso bajo el formulario | Mismo orden en las 8. El mensaje neutro, el correo y "Cambiar correo" siguen visibles (§5.1) |
| Estado 6 (§5.2) | `Alert` `warning` bajo el formulario. El campo conserva lo escrito y **no** se marca en rojo. Foco en **Entrar** | En las 8: aviso ámbar con franja izquierda de 4 px y triángulo "!", `012345` en el campo con borde normal y anillo `focus-ring` en **Entrar** |
| Igual a la maqueta (estado 6) | `stepCode({ code: '012345', alert: 'locked', focus: 'submit' })` | Mismo dato, el mismo aviso y el foco en el mismo lugar |
| "Un mensaje a la vez" (§5.2) | No aparece error de campo junto al aviso | En las 8 no hay mensaje rojo bajo el campo |
| No se muestran intentos restantes ni tiempo que falta (§5.2, fuera de alcance) | Solo el texto fijo de CA-36 | Así en las 8: ni contador ni reloj |
| Tokens del aviso | Claro: texto `#92400E` sobre `#FFFBEB`, borde `#F59E0B`. Oscuro: `#FCD34D` sobre `#422006`, borde `#B45309` | Los colores de las capturas corresponden a esos tokens. Es el mismo `Alert` `warning` del aviso de enlace repetido (VS-001) y de los límites de F-003. `styles.css` no cambió en el lote |
| Contraste | `warning-text` sobre `warning-surface`: 6,8:1 en claro y 10,1:1 en oscuro, ya verificado. No hay pares nuevos | Sin cambios |
| Anchos (§5.5) | ≥ 640 px: columna de 480 px y **Entrar** con su ancho natural a la izquierda. 320 px: **Entrar** a todo el ancho y el aviso de bloqueo en 3–5 líneas con el icono arriba a la izquierda | A 1366, 1024 y 640: el aviso en 3 líneas y **Entrar** a la izquierda. A 320: el aviso en 4 líneas con el icono arriba a la izquierda y **Entrar** a todo el ancho. Sin desplazamiento horizontal en ninguno |
| Alto 1366 × 768 (§5.5) | Con aviso suma "unos 680 px": cabe | El aviso termina cerca de y 707: cabe sin desplazarse |

**Texto exacto** (F-004 §5.3 contra las capturas, `web/src/ui/texts.ts`, línea 63, y la maqueta, línea 154):
- CA-36: "Hubo demasiados intentos con códigos equivocados. Espere 15 minutos e inténtelo de nuevo." ✅ Coincide letra por letra, con las tildes de "códigos" e "inténtelo".
- "Código de acceso" ✅ · "Los 6 números que le llegaron al correo" ✅ · "Entrar" ✅ · "Cambiar correo" ✅ · el mensaje neutro de F-003 ✅

**Matriz de revisión (tabla del skill design-system §9 × ancho × modo).** C = claro · O = oscuro · ✅ = coincide.

| Fila \ Captura | 1366 C | 1366 O | 1024 C | 1024 O | 640 C | 640 O | 320 C | 320 O |
|---|---|---|---|---|---|---|---|---|
| 1 Estructura y orden | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 2 Textos exactos | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3 Estado como en §5.2 (aviso, campo sin rojo, foco en **Entrar**) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 4 Formato de los valores (correo tal como se escribió) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 5 Solo tokens | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 6 Accesibilidad visible (triángulo además del color, foco visible, 44 px, etiqueta) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 7 Anchos sin desborde | ✅ 3 líneas | ✅ 3 líneas | ✅ 3 líneas | ✅ 3 líneas | ✅ 3 líneas | ✅ 3 líneas | ✅ 4 líneas | ✅ 4 líneas |
| 8 Detalles finos | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

- **No es hallazgo (ya conocido desde el lote 1):** en oscuro, el texto del botón principal parece algo más delgado. Es la forma en que Windows dibuja esa letra; el peso es el mismo.

**Lo que estas capturas no pueden mostrar** (queda para la prueba E2E, la revisión del código o el dispositivo real):
- `role="status"` del aviso: está en el código (`Alert.tsx`, línea 42, y `LoginScreen.tsx`, líneas 225 a 227, con `tone="warning"`). Que el lector de pantalla lo anuncie sin interrumpir se confirma en el dispositivo real.
- Que el foco esté de verdad en **Entrar** (`document.activeElement`) y que el campo no tenga `aria-invalid`: lo comprueba la prueba E2E (TC-091, F-004 §5.6). La captura solo muestra el anillo.
- Que durante los 15 minutos **cualquier** código, incluido el bueno, dé este mismo aviso, y que a los 15 minutos exactos se pueda entrar: son pruebas de integración (TC-089, TC-090, TC-101). La pantalla no cambia.
- El anillo de foco al moverse con Tab y el aspecto en el celular real (F-004 §5.7).

## Preguntas para el usuario
- Ninguna.

## Decisiones o lecciones propuestas
- Ninguna.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de la tabla §9, en cada ancho y modo del lote (matriz completa) | ✅ | Matriz de 8 filas × 8 capturas. Vi las 8 PNG una por una y comparé con la maqueta (línea 245) y `texts.ts` (línea 63) |
| 2 | Cada hallazgo cita la captura y lo aprobado | ✅ | No hay hallazgos. Cada comprobación cita su sección (§5.1, §5.2, §5.3, §5.5) y lo que se ve en la captura |
| 3 | Ningún bloqueante basado en algo que no estaba en el diseño aprobado | ✅ | 0 bloqueantes |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | Lista "Lo que estas capturas no pueden mostrar" |

STATUS: DONE
