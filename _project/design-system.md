# Sistema de diseño — ShortApp

**Versión:** 1 · **Aprobado:** alternativa C "Grafito" (usuario, 2026-12-06) · **Referencia visual:** `_project/design/sistema/alternativa-c.html`

> Este archivo es la **única fuente** de valores visuales (colores, letra, espacios, componentes, textos). El **cómo** se usa está en la skill `design-system`. Los componentes se nombran en inglés (idioma del código); los textos de pantalla, en español de Colombia y de **usted**.
> La librería de componentes y estilos aún no está decidida (D-004): la columna "base en la librería" se completa cuando se decida.

## 1. Principios
1. **Portátil primero.** El dispositivo principal es el **portátil** (Windows, navegador) para todas las pantallas, también las públicas. El celular es secundario: todo funciona en él, sin desplazamiento horizontal, desde **320 px** de ancho.
2. **La tarea frecuente en pocos pasos.** Acortar es pegar la dirección, escribir la descripción, pulsar **Acortar** y pulsar **Copiar**. Nada se interpone.
3. **El dato importante, siempre legible.** La dirección corta se muestra completa, en letra de ancho fijo y nunca recortada.
4. **Sobrio y neutro: el color significa algo.** La pantalla es blanca, negra y gris. El color aparece solo para un estado (rojo para error, ámbar para aviso, verde para confirmación) o para el foco (violeta).
5. **Nada ambiguo.** Cada estado se dice con texto y con icono, nunca solo con color. Cada mensaje dice qué pasó y, si no es obvio, qué hacer.
6. **Claro y oscuro.** La app sigue el modo del sistema operativo o del navegador (`prefers-color-scheme`). No hay interruptor dentro de la app; si un día se quiere, se pide como funcionalidad.

### Anchos (tramos)
| Tramo | Ancho de ventana | Referencias | Ancho más angosto (donde se comprueba que cabe) |
|---|---|---|---|
| Portátil | ≥ 1024 px | 1440 × 900 y 1366 × 768 | 1024 px |
| Intermedio | 640 a 1023 px | ventana del navegador a media pantalla | 640 px |
| Celular | 320 a 639 px | 390 × 844 | 320 px |

- El contenido del panel ocupa una columna centrada de **640 px como máximo** (`width-content`) en los tramos portátil e intermedio.
- **Por debajo de 640 px** se aplican las reglas de celular: márgenes de `space-4`, tarjetas con relleno `space-4`, título en `text-xl`, dirección corta del resultado en `text-lg` y botones de acción a todo el ancho (si hay dos juntos, se reparten el ancho; VS-003).

## 2. Tokens de color
Contraste calculado con la fórmula de WCAG 2 y redondeado hacia abajo. Mínimos: **4,5:1** para el texto y **3:1** para los bordes de controles y el foco. El Manager verificó 9 pares con herramienta el 2026-12-06 y coinciden con esta tabla.

| Token | Uso | Claro | Oscuro | Contraste verificado (claro · oscuro) |
|---|---|---|---|---|
| `bg` | Fondo de página y de campos | #FFFFFF | #09090B | — (fondo) |
| `surface` | Fondo de tarjetas | #FAFAFA | #18181B | — (fondo) |
| `text` | Texto principal | #18181B | #FAFAFA | `bg` 17,7 · 19,0 — `surface` 16,9 · 16,9 |
| `text-muted` | Ayudas, etiquetas secundarias, textos de apoyo | #52525B | #A1A1AA | `bg` 7,7 · 7,7 — `surface` 7,4 · 6,9 |
| `border` | Bordes decorativos (tarjetas, separadores) | #E4E4E7 | #27272A | decorativo, sin mínimo |
| `border-input` | Borde de los campos | #71717A | #71717A | `bg` 4,8 · 4,1 — `surface` 4,6 · 3,6 (mín. 3) |
| `primary` | Fondo del botón principal | #18181B | #FAFAFA | — |
| `primary-hover` | Botón principal con el mouse encima | #3F3F46 | #E4E4E7 | — |
| `primary-foreground` | Texto del botón principal | #FFFFFF | #18181B | `primary` 17,7 · 16,9 — `primary-hover` 10,4 · 13,9 |
| `danger` | Texto e icono de error; borde del campo con error | #B91C1C | #F87171 | `bg` 6,4 · 7,1 — `surface` 6,1 · 6,4 — `danger-surface` 5,9 · 5,8 |
| `danger-surface` | Fondo del aviso de error general | #FEF2F2 | #450A0A | — (fondo) |
| `danger-border` | Borde del aviso de error (decorativo) | #FCA5A5 | #991B1B | decorativo, sin mínimo |
| `warning-text` | Texto e icono del aviso | #92400E | #FCD34D | `warning-surface` 6,8 · 10,1 |
| `warning-surface` | Fondo del aviso | #FFFBEB | #422006 | — (fondo) |
| `warning-border` | Borde del aviso (decorativo) | #F59E0B | #B45309 | decorativo, sin mínimo |
| `success` | Texto e icono de confirmación | #15803D | #4ADE80 | `bg` 5,0 · 11,4 — `surface` 4,8 · 10,1 |
| `focus-ring` | Anillo de foco (teclado) | #6D28D9 | #A78BFA | `bg` 7,1 · 7,3 — `surface` 6,8 · 6,5 (mín. 3) |

- `danger-surface` y `danger-border` se agregaron al pasar la alternativa C a este sistema (2026-12-06), para el aviso de error general (por ejemplo, cuando falla la conexión). Sus pares no están entre los 9 que verificó el Manager.
- **Sombras:** `shadow-card: none` en los dos modos. Las tarjetas se separan del fondo solo con un borde fino (`border`).

## 3. Tipografía
| Token | Valor | Uso |
|---|---|---|
| `font-sans` | `"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif` | Todo el texto (la letra del sistema: Segoe UI en Windows, San Francisco en Mac y Roboto en Android) |
| `font-display` | = `font-sans` | Títulos y marca |
| `font-mono` | `"Cascadia Mono", Consolas, ui-monospace, "SF Mono", Menlo, monospace` | Dirección corta (y código corto si se muestra solo) |
| `text-sm` | 14 px (0,875 rem) | Etiquetas de campo, ayudas, errores, confirmaciones |
| `text-base` | 16 px (1 rem) | Cuerpo y campos (16 px evita que el celular agrande la página al escribir) |
| `text-lg` | 18 px (1,125 rem) | Marca, títulos de tarjeta, dirección corta en celular |
| `text-xl` | 22 px (1,375 rem) | Dirección corta en portátil, título de página en celular |
| `text-2xl` | 28 px (1,75 rem) | Título de página en portátil |
| `weight-regular` / `weight-semibold` / `weight-title` | 400 / 600 / 600 | Cuerpo / etiquetas, botones, errores / títulos |
| `tracking-title` | −0,02 em | Títulos y marca |
| `leading-tight` / `leading-normal` | 1,2 / 1,5 | Títulos / cuerpo |

## 4. Espacios y formas
- **Escala de espacios (4 px):** `space-1` 4 · `space-2` 8 · `space-3` 12 · `space-4` 16 · `space-5` 24 · `space-6` 32 · `space-7` 48.
- **Esquinas:** `radius-sm` 4 px (pequeños) · `radius-md` 6 px (campos, botones, avisos) · `radius-lg` 8 px (tarjetas).
- **Bordes:** `border-width` 1 px · `border-width-strong` 2 px (campo con error, rueda de carga) · `border-width-accent` 4 px (franja izquierda de los avisos).
- **Foco:** `focus-ring-width` 2 px · `focus-ring-offset` 2 px.
- **Medidas:** `size-control` 44 px (alto mínimo de campos y botones) · `size-icon` 20 px · `width-content` 640 px (columna del panel) · `width-message` 480 px (columna de las páginas de mensaje).
- **Sombras:** ninguna (`shadow-card: none`).

## 5. Componentes
| Componente | Base en la librería | Variantes | Cuándo se usa |
|---|---|---|---|
| `AppHeader` | Por decidir (D-004) | con sección ("Panel") · sin sección (páginas públicas) · con acción a la derecha (VS-003, solo el panel: "Cerrar sesión") | Barra superior con la marca "ShortApp". La acción es un `Button` `link`; un margen negativo de `space-2` arriba y abajo conserva el alto de la barra con la zona de 44 px completa |
| `PageTitle` | Por decidir | — | Título `h1` de la pantalla, con texto de apoyo opcional (`text-muted`) |
| `Card` | Por decidir | — | Agrupa un formulario o un resultado: `surface`, borde `border`, `radius-lg` y relleno `space-5` (`space-4` en celular) |
| `TextField` | Por decidir | normal · con foco · con error | Campo con etiqueta visible arriba, ayuda abajo y error debajo de la ayuda. Con error: borde `danger` de 2 px, `aria-invalid="true"` y mensaje con icono enlazado por `aria-describedby` |
| `Button` | Por decidir | `primary` · estado enviando | Una acción principal por tarjeta. Enviando: rueda de carga + texto en gerundio (p. ej. "Acortando…"), `aria-busy="true"` y no acepta otro clic |
| `Spinner` | Por decidir | — | Rueda de carga dentro de un botón; se queda quieta si el sistema pide reducir el movimiento |
| `Alert` | Por decidir | `warning` (`role="status"`) · `danger` (`role="alert"`) · `info` (`role="status"`, VS-002) | Mensaje de toda la pantalla, no de un campo: icono + texto, franja izquierda de 4 px. **`info`** es un mensaje neutro, sin color de estado: fondo `bg`, texto `text`, borde `border` y franja `border-input`, icono de sobre (p. ej. el mensaje neutro tras pedir el código, F-003) |
| `Button` `link` (VS-002) | Propio (variante de `Button`) | — | Acción secundaria con aspecto de enlace: texto `text`, `weight-semibold`, subrayado, sin fondo ni relleno lateral, alto mínimo `size-control` y el mismo anillo de foco. Es un `<button type="button">`, no navega (p. ej. "Cambiar correo"). Enviando (VS-003, "Cerrar sesión"): rueda + gerundio, como `primary` |
| `Button` `secondary` (VS-003) | Propio (variante de `Button`) | normal · cargando (rueda + gerundio) | Acción que se repite o que no es la principal: fondo `bg`, texto `text`, borde `border-input`, relleno lateral `space-4`; con el mouse encima, fondo `border` (texto 13,9 · 14,2; borde 3,8 · 3,0). Si lleva a otra dirección es un `<a>` con este aspecto (**Abrir**, **Anterior**, **Siguiente**); si no, un `<button type="button">` (**Copiar** en una fila) |
| `LinkList` (VS-003) | Propio (sobre `Card`) | con enlaces · vacío · no se pudieron cargar | Sección "Mis enlaces": título `h2` en `text-lg`, posición "Página 1 de 3" a la derecha (`text-sm`, `text-muted`) y una `Card` con las filas, separadas por una línea `border` |
| `LinkRow` (VS-003) | Propio | normal · copiada | Un enlace del listado: descripción (`h3`, `text-base`, `weight-semibold`), dirección corta, dirección larga, fecha y los botones **Abrir** y **Copiar**; confirmación `role="status"` al final. En celular la fecha va encima de los botones |
| `Pager` (VS-003) | Propio (sobre `Button` `secondary`) | primera · intermedia · última | **Anterior** a la izquierda y **Siguiente** a la derecha, debajo de la lista. El control que no aplica no existe; con una sola página no hay `Pager` |
| `SentToEmail` (VS-002) | Propio | — | Correo escrito en la pantalla del código: etiqueta "Correo" (`text-sm`, `weight-semibold`, `text-muted`) y debajo el correo (`text-base`, `weight-semibold`, pasa de línea en cualquier carácter) junto a un `Button` `link`; por debajo de 640 px el botón va debajo del correo |
| `ShortUrlResult` | Propio (sobre `Card` y `Button`) | sin copiar · copiada | Resultado de acortar: título con icono de éxito, dirección corta en `font-mono`, botón **Copiar** y confirmación `role="status"` |
| `MessagePage` | Propio | — | Página pública de un solo mensaje (p. ej. "Enlace no encontrado"): `AppHeader` sin sección + `PageTitle` + texto, en una columna de `width-message` |

Iconos: trazos simples de 20 px que toman el color del texto (`currentColor`): error (círculo con "!"), aviso (triángulo con "!"), éxito (círculo con ✓) y sobre (rectángulo con solapa, para `Alert` `info`; VS-002). Siempre `aria-hidden="true"`, porque el texto de al lado ya dice lo mismo.

## 6. Valores del dominio
| Valor | Cómo se muestra | Cómo se ingresa |
|---|---|---|
| Dirección corta (`shortUrl`) | Completa, con `https://`: dirección pública de la app + `/` + código. Va en `font-mono` y `weight-semibold`, `text-xl` (`text-lg` en celular); en una fila del listado, `text-base` en todos los anchos (VS-003). **Nunca se recorta con "…"**: si no cabe, pasa a la línea siguiente en cualquier carácter. Respeta mayúsculas y minúsculas | No se ingresa (la genera la app) |
| Código corto (`shortCode`) | Dentro de la dirección corta; si alguna vez se muestra solo, en `font-mono` | No se ingresa (C-003) |
| Dirección larga (`longUrl`) | Tal como se guardó y completa, sin "…". En el listado (VS-003), en `text-sm` y `text-muted`, pasando de línea en cualquier carácter | Campo de texto de una línea: `type="text"`, `inputmode="url"`, `autocomplete="off"`, `autocapitalize="none"`, `spellcheck="false"`. **Sin `maxlength`**: el límite se avisa con mensaje, nunca recortando en silencio. El formulario lleva `novalidate`, para que los mensajes del navegador no tapen los de la app |
| Descripción (`description`) | Tal como se guardó, en texto normal (en el listado, `weight-semibold` y con sus espacios repetidos); pasa de línea por palabras y, si una palabra no cabe, en cualquier carácter | Campo de texto de una línea (`type="text"`), sin `maxlength`, por la misma razón |
| Fechas (`createdAt`, `updatedAt`) | `DD/MM/AAAA`, **sin hora** (C-014), con el día y el mes de dos cifras, en hora de Bogotá (`America/Bogota`) y con **una sola función** `formatDate`. Ejemplo: `31/12/2026`. En el listado va precedida de "Creado el". `createdAt` se muestra desde VS-003; `updatedAt`, desde VS-005 | No se ingresan |
| Límites en los mensajes (150, 2048) | Cifras fijas escritas tal cual en el texto aprobado, sin separador de miles: "150", "2048" | — |
| Hora fija en un mensaje (VS-002) | `HH:mm` de 24 h, en hora de Colombia, dicho en el texto: "desde las 19:00, hora de Colombia" | — |
| Correo (`authorizedEmail` y el escrito) (VS-002) | Tal como se escribió, sin los espacios de los extremos y con sus mayúsculas; pasa de línea en cualquier carácter | Campo de una línea: `type="text"` (no `email`), `inputmode="email"`, `autocomplete="email"`, `autocapitalize="none"`, `spellcheck="false"`, sin `maxlength` |
| Código de acceso (`accessCode`) (VS-002) | No se muestra en la app; en el correo, solo en su propia línea | Campo de una línea: `type="text"`, `inputmode="numeric"`, `autocomplete="one-time-code"`, sin `maxlength` ni filtro |

No hay valores en cero ni negativos, ni moneda.

## 7. Navegación
- **Panel (VS-001):** una sola pantalla, "Acortar un enlace", bajo `AppHeader` con la sección "Panel". No hay menú. Cuando lleguen más pantallas, su navegación se diseña y se agrega aquí.
- **Panel (desde VS-003):** sigue siendo una sola pantalla, con un solo `h1`. Debajo del formulario y de su resultado va `LinkList` ("Mis enlaces"), con `Pager` para pasar de página. "Cerrar sesión" va a la derecha de `AppHeader`.
- **Páginas públicas** ("Enlace no encontrado" y, en VS-006, "Enlace inhabilitado"): `MessagePage`, sin enlaces al panel ni a otras páginas.
- **Acceso al panel (VS-001):** lo pide la ventana propia del navegador (autenticación básica, D-003). Esa ventana no es parte de este sistema: su aspecto y sus textos los pone el navegador. *(Se retira con VS-002.)*
- **Acceso al panel (desde VS-002):** sin sesión, el panel muestra la pantalla de entrada "Entrar al panel" (`AppHeader` sin sección, columna de `width-message`), con dos pasos en la misma página: pedir el código y escribirlo (F-003, F-004). Al entrar se ve el panel.
- En portátil y celular la estructura es la misma; solo cambian los márgenes y los tamaños (sección 1, Anchos).

## 8. Textos
- **Trato de usted**, en español de Colombia: "Escriba", "Revise", "inténtelo".
- **Verbos de las acciones** (el mismo en toda la app): **Acortar**, **Copiar**; desde VS-002, **Enviar** ("Enviar código"), **Entrar** y **Cambiar** ("Cambiar correo"); desde VS-003, **Abrir** y **Cerrar** ("Cerrar sesión"). Reservados para las siguientes slices: **Buscar**, **Guardar**, **Inhabilitar**, **Restaurar** y **Cancelar**.
- **Botones:** un verbo en infinitivo, sin punto; la excepción es `Pager` ("Anterior", "Siguiente"; VS-003). **Si un botón se repite en una lista,** su nombre accesible es el verbo, dos puntos y la descripción de su fila ("Copiar: Lista de mercado"). **Mientras se envía:** el gerundio con puntos suspensivos de un solo carácter ("Acortando…").
- **Títulos:** sin punto final. **Ayudas de campo:** frase corta, sin punto final.
- **Mensajes de error:** frase completa con punto final. Dicen qué pasó y, si no es obvio, qué hacer ("La dirección larga no es válida. Debe empezar por…"). No culpan al usuario y no muestran códigos técnicos.
- **Confirmaciones:** breves, con punto final ("Dirección corta copiada.").
- Los textos de cada pantalla son **exactos** y viven en la sección 5 de su feature.

## 9. Accesibilidad (mínimos del proyecto)
- Contraste **WCAG AA**: 4,5:1 para el texto y 3:1 para bordes de controles, iconos y foco. Todos los pares de la sección 2 lo cumplen.
- Zonas de clic o toque de al menos **44 × 44 px** (`size-control`).
- Todo campo con **etiqueta visible** (`<label>`), y su ayuda y su error enlazados con `aria-describedby`.
- **Nunca solo color:** error, aviso y confirmación llevan icono y texto. El campo con error, además, cambia su borde a 2 px.
- **Foco visible:** anillo de 2 px en `focus-ring`, separado 2 px, en todo control que se alcance con Tab.
- **Foco guiado:** después de una acción, el foco va adonde sigue el trabajo. Lo que define cada feature en su sección 5.
- Avisos y confirmaciones se anuncian al lector de pantalla con `role="status"`; los errores generales, con `role="alert"`.
- Idioma de la página `lang="es-CO"`. Cada página tiene un `<title>` propio.
- Con el movimiento reducido activado en el sistema, nada gira ni se anima.
- La página se puede ampliar al 200 % sin perder contenido ni crear desplazamiento horizontal.

## 10. Historial
| Fecha | Cambio | Motivo |
|---|---|---|
| 2026-12-06 | Creación a partir de la alternativa C "Grafito": modo claro y oscuro, letra del sistema, trato de usted, portátil primero | Elección del usuario entre las alternativas A, B y C (VS-001) |
| 2026-12-06 | Se agregan `danger-surface`, `danger-border`, `width-message` y los componentes `ShortUrlResult` y `MessagePage` | Los necesitan el error general de F-001 y las páginas públicas de F-002 |
| 2026-12-10 | **Aprobado por el usuario el 2026-12-10 (VS-002):** `Alert` `info`, `Button` `link`, `SentToEmail`, icono de sobre, verbos Enviar, Entrar y Cambiar, hora fija, correo y código de acceso en Valores del dominio, y acceso al panel en Navegación. Sin tokens nuevos | Pantalla de entrada con código por correo (F-003, F-004) |
| 2026-12-14 | **Fechas sin hora** (`DD/MM/AAAA`, función `formatDate`), aprobado por el usuario (Q-2 de VS-003). Antes: `DD/MM/AAAA HH:mm` | Chocaba con C-014 |
| 2026-12-14 | **Aprobado por el usuario el 2026-12-14 (VS-003):** `Button` `secondary`, `LinkList`, `LinkRow`, `Pager`, `AppHeader` con acción, `Button` `link` enviando, verbos Abrir y Cerrar, nombre accesible de los botones repetidos, tamaño de la dirección corta en el listado, corte de línea de la descripción y navegación del panel. Sin tokens nuevos; el listado va en la columna de 640 px (opción A) | Ver mis enlaces y cerrar sesión (F-005, F-006) |
