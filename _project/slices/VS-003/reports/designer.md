# Diseno de F-005 y F-006 — VS-003
**Fecha:** 2026-12-14 · **Trabajo:** Diseño de feature

## Resumen
"Mis enlaces" va en la misma pantalla, debajo del formulario y del resultado, en la columna de 640 px. Cada fila muestra la descripción, la dirección corta, la dirección larga completa, la fecha sin hora y los botones **Abrir** y **Copiar**. Debajo de la lista van **Anterior** y **Siguiente**. "Cerrar sesión" va a la derecha de la cabecera, como texto subrayado.

Hay dos opciones de disposición para el listado; recomiendo la A. **No vi las maquetas en pantalla:** las medidas son cálculos y faltan las capturas del Manager.

## Archivos creados o modificados
- `_project/features/F-005.md` §5 — 12 estados, textos, foco, anchos y transiciones.
- `_project/features/F-006.md` §5 — 4 estados, textos, foco, anchos y transiciones.
- `_project/design/F-005/mockup-a.html` — maqueta de F-005, con los 12 estados uno debajo de otro.
- `_project/design/F-005/mockup-b.html` — abre la opción B. El dibujo de la B está dentro de `mockup-a.html` (`?opcion=b`), para que las dos tengan los mismos datos y textos; los dos archivos deben quedar en la misma carpeta.
- `_project/design/F-006/mockup.html` — maqueta de F-006, con los 4 estados.
- `_project/design-system.md` — fecha sin hora (ya aprobada, Q-2) y, pendientes de aprobación, los componentes y verbos nuevos. Todo está en su historial.

## Cómo revisar
- **Usuario:** abra `mockup-a.html` y luego `mockup-b.html`, a 1366 px. Compare el estado 2 (10 enlaces) y el 11 (texto largo). Después abra la maqueta de F-006, estados 1 a 3.
- El contorno violeta marca dónde queda el foco (dónde actúa el teclado). La línea punteada marca hasta dónde se ve sin desplazarse.
- **Manager, para las capturas:** la dirección acepta `?estado=N&ancho=1366|1024|640|320&modo=claro|oscuro&limpio=1`. Cada marco tiene `id="marco-N"`; conviene capturar ese elemento, porque varios estados miden más que la ventana.
- **Lo que más necesito ver:** F-005 estados 2, 6, 9, 10 y 11 en los 4 anchos; la opción B, estados 2, 9 y 11 a 1366 y 1024; F-006 estados 1 a 3 a 1366 y 320. En cada marco, comprobar que `scrollWidth` no pase de `clientWidth`.

## Hallazgos (solo en revisión visual)
No aplica (trabajo B).

## Preguntas para el usuario
- **QD-1 — ¿Cómo se dispone el listado?**
  - **A (recomendada):** columna de 640 px, alineada con el formulario y con una sola forma en todos los tamaños de pantalla. La contra: 10 enlaces miden unos 1.800 px, más de dos pantallas del portátil.
  - **B:** listado de 960 px con tres columnas en el portátil. Calculo unos 1.100 a 1.250 px para 10 enlaces, así que se recorre más rápido. La contra: queda más ancho que el formulario, agrega una medida nueva y hay que construir y probar dos formas de fila.
  - Recomiendo A porque es más simple, y la búsqueda de VS-004 será la forma rápida de encontrar un enlace.
- **QD-2 — ¿La dirección larga se muestra siempre completa?** CA-45 lo pide. Una de 2048 caracteres ocuparía cerca de 590 px en el portátil y 1.250 px en el celular. **Recomiendo dejarla completa:** una dirección normal ocupa 1 o 2 líneas. Recortarla pediría un botón "Ver completa", que hoy CA-59 no permite. Si con sus enlaces reales molesta, se cambia después.
- **QD-3 — ¿Qué se ve si falla al pasar de página?** **Recomiendo** el mismo aviso que al abrir, en el lugar de la lista. La contra: los enlaces que estaba viendo desaparecen hasta recargar, y recargar borra lo que hubiera escrito en el formulario. La alternativa es dejar la lista anterior con el aviso debajo, pero son dos avisos distintos para construir y probar.
- **QD-4 — ¿Pueden verse dos confirmaciones de copiado a la vez?** Pasa si copia desde "Enlace creado" y después desde una fila. El portapapeles tiene la última. **Recomiendo aceptarlo en esta slice,** porque quitar la primera exige cambiar el resultado de F-001, que está fuera de alcance. Puede ir al lote de mantenimiento, junto con el aviso de "copiar falla".
- **QD-5 — ¿Algún mensaje después de cerrar sesión?** **Recomiendo ninguno:** ver la pantalla de entrada ya lo confirma.

## Decisiones o lecciones propuestas
- **Decisión:** diseño de VS-003, según las respuestas a QD-1 a QD-5.
- **Decisión:** al pasar de página, el foco va al título "Mis enlaces" — se lee desde la primera fila y el lector de pantalla dice la página.
- **Decisión:** el control de página que no aplica no existe, en vez de verse apagado — no hay nada que pulsar sin efecto.
- **Para el planner:**
  - Pasar de página no puede borrar lo escrito en el formulario ni el resultado; una recarga completa de la página no sirve.
  - Tras crear un enlace desde la página 2, recargar muestra la página 1.
  - **Abrir** no se carga por adelantado: contaría como una apertura (C-018, TC-123).
  - Las filas necesitan identificadores propios, porque las pruebas actuales exigen un solo `short-url`, `copy-button` y `copy-status`.
  - Las pruebas que buscan un botón por su función deben tratar **Abrir**, **Anterior** y **Siguiente** como enlaces (`link`), no como `button`.
- **Para el architect, sin cambio pedido:** `<descripción>` puede repetirse entre enlaces; por eso cada botón se asocia también con su dirección corta.

## Autorrevisión
**Trabajo:** B · **Rondas:** 2 · **Ronda 1:** 4 ❌ → corregí en F-005 §5:
- "Fondo blanco" y "negro" no valían en modo oscuro; ahora dice los tokens.
- Faltaba qué página se ve al recargar después de crear un enlace desde otra página, y cuál gana si otra se estaba cargando.
- Faltaba qué página pide una recarga tras el aviso del estado 8.
- Faltaba decir que el elemento de la confirmación existe vacío en cada fila.

**Ronda 2:** 0 ❌

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada CA visible con su elemento o estado | ✅ | **F-005:** CA-45 → est. 1 · 46 → orden de las filas · 47 → est. 1 a 4 · 48 y 49 → est. 5 · 50 → "Creado el" · 51 → est. 2 · 52 → reglas de recargar y "Atrás" · 53 → est. 9 · 54 → **Abrir** · 55 → est. 10 y 12 · 56 → entrada de F-003 · 57 → est. 7 y 8 · 58 → est. 1 o 2 tras recargar · 59 → fila con dos acciones. **F-006:** CA-60, 61, 62 y 64 → est. 4 · 63 → est. 3. CA-65, 66 y 67 no se ven en pantalla |
| 2 | Todos los estados, con disparador y dibujo | ✅ | F-005 §5.2: 12 filas; F-006 §5.2: 4 filas, cada una con "Qué lo provoca" y el mismo número en la maqueta. Vacío y texto largo no aplican en F-006 y está dicho. La entrada por sesión vencida está dibujada en la maqueta de F-003 |
| 3 | Textos exactos, iguales a los CA | ✅ | Tablas §5.3 comparadas con el objeto `T` de las dos maquetas: coinciden. Los CA remiten a la sección 5; `31/12/2026` cumple CA-50 |
| 4 | Mismo verbo para la misma acción | ✅ | **Copiar** y su confirmación son los de F-001. **Abrir** estaba reservado. **Cerrar** es nuevo y quedó en la lista |
| 5 | Solo tokens | ✅ | Revisión del CSS de las dos maquetas: las medidas y colores sueltos están en la definición de tokens o en "VISOR". Quedan `0.8s` y `639px`, ya aprobados en F-001, y `1024px`, el corte del tramo portátil, solo en la opción B. `width-content-wide` es de la B y está sin aprobar |
| 6 | Contraste, 44 px, etiquetas, nunca solo color, foco | ✅ | Calculado para los pares nuevos (claro · oscuro): texto sobre `border` al pasar el mouse, 13,9 · 14,2; `border-input` sobre `border`, 3,8 · 3,0 (mín. 3). Los demás pares ya estaban verificados. Todos los controles usan `size-control` de alto. La confirmación y los avisos llevan icono y texto. Foco violeta en botones, enlaces y título |
| 7 | Anchos en el más angosto de cada tramo | ✅ | Cuentas en §5.5: 542 px útiles a 1024 y 640 (640 − 48 − 50) y 254 px a 320 (320 − 32 − 34). Opción B a 1024: 910 px útiles, con 372 para la dirección corta. **Es cálculo, no lo vi:** lo confirman las capturas |
| 8 | Lo que depende de la letra dice "puede" | ✅ | Alto de la dirección de 2048, primera fila visible al abrir, aviso de F-006 en una o dos líneas, anillo del título con el mouse |
| 9 | Cada transición dice qué la comprueba | ✅ | F-005 §5.6: 8; F-006 §5.6: 5 |
| 10 | Lo que solo confirma el dispositivo real | ✅ | §5.7 de las dos features |
| 11 | Formato de los valores del dominio | ✅ | Fecha `DD/MM/AAAA` sin hora (C-014, Q-2), corregida en `design-system.md` §6. Dirección corta completa y en `font-mono` |
| 12 | Componentes nuevos en `design-system.md` y avisados | ✅ | `Button` `secondary`, `LinkList`, `LinkRow`, `Pager`, `AppHeader` con acción y `Button` `link` enviando; historial "Pendiente de aprobación" |
| 13 | Solo la sección de diseño; nada fuera de la slice | ✅ | En las features solo edité la sección 5. Sin buscar, editar, inhabilitar ni números de página |
| 14 | `Aprobación del diseño: Pendiente` | ✅ | F-005 línea 38 y F-006 línea 33 |
| 15 | El tester y el coder pueden trabajar sin preguntar | ✅ | Sí en los 16 estados: disparador, textos, foco y función de cada control. Lo que fija el plan por regla: identificadores, dirección de cada página y respuestas del servidor |
| 16 | Prueba del usuario real | ✅ | "Abre el panel, ve sus enlaces más recientes y con un clic en **Copiar** tiene la dirección corta lista para pegar". Cumple los principios 2 (pocos pasos) y 3 (dirección corta siempre completa) |

STATUS: DONE

# Lote 2 - revision visual
**Fecha:** 2026-12-14 · **Trabajo:** Revisión visual · **Lote:** 2 (paso P-3)

## Resumen
Revisé las 40 capturas de `evidence/capturas/lote-2/`: F-005 estados 1, 5, 7, 11 y "cargando al abrir", a 1366, 1024, 640 y 320 px, en claro y en oscuro. Las comparé con F-005 §5 (opción A), con el bloque "NUEVO VS-003" de `mockup-a.html` y con `design-system.md`. **No hay bloqueantes.** Quedan 1 mejora futura y 2 pegas menores de la evidencia. Para lo que una captura no muestra, también leí `web/src/ui/LinkList.tsx`, `texts.ts`, el `role` de `Alert.tsx` y las clases nuevas de `web/public/styles.css`. Las clases `link-*`, `section-title` y `page-position` son iguales, línea por línea, a las de la maqueta.

## Archivos creados o modificados
- `_project/slices/VS-003/reports/designer.md`: esta sección, agregada al final.

## Cómo revisar
- Abrir, una al lado de la otra, `f005-estado-1-una-sola-pagina-1366-claro.png` y `mockup-a.html?estado=1&ancho=1366&limpio=1`. Las dos deberían verse iguales, salvo los botones **Abrir** y **Copiar**, que llegan en el lote 4.
- A 320 px, mirar `f005-estado-11-texto-largo-320-*.png`: ningún texto se sale de la tarjeta.

## Hallazgos (solo en revisión visual)
| # | Pantalla | Hallazgo | Severidad |
|---|---|---|---|
| M-1 | Cargando al abrir (todas las capturas `f005-cargando-al-abrir-*`) | Coincide con el diseño (§5.2, nota QP-1: tarjeta con `Cargando…`, la letra del estado 5, sin "Página…"). El diseño no dice cómo se entera un lector de pantalla de que la lista está cargando. En el código es un `<p>` sin `role="status"` ni `aria-busy`. Propuesta para más adelante: `aria-busy="true"` en la sección mientras carga, como en el estado 6 | Mejora futura (no estaba en el diseño aprobado) |
| P-1 | Estado 11, segunda fila (las 8 capturas `f005-estado-11-*`) | La dirección corta de la segunda fila cambia entre capturas (`Lk0026` en 1366 claro, `Lk0028` en 1366 oscuro… hasta `Lk0040` en 320 oscuro): cada captura salió de una base con datos nuevos. No afecta el diseño, pero las 8 capturas no muestran exactamente el mismo enlace | Pega menor (evidencia) |
| P-2 | Estados 1 y 11, todas las anchuras | La dirección corta de las capturas es `http://localhost:3000/XXXXXX` (27 caracteres), no la de producción (39 caracteres, §5.5). Por eso estas capturas no confirman que la de producción cabe en una línea a 1024 y 640 px ni que ocupa dos líneas a 320 px. A 320 px, la de localhost deja un solo carácter en la segunda línea (`…/T2yUc` / `A`), lo que el diseño permite ("pasa de línea en cualquier carácter"). Se confirma en la vista previa (preview) | Pega menor (evidencia) |

### Matriz completa: filas de la tabla del skill (§9) × estado × ancho
Cada celda cubre los dos modos, claro y oscuro (C/O). ✅ = coincide con el diseño aprobado. "n/a" = en ese estado no hay nada que comparar en esa fila.

**Estado 1 · Una sola página** (3 enlaces, "Página 1 de 1", sin Pager)
| Fila | 1366 | 1024 | 640 | 320 | Evidencia |
|---|---|---|---|---|---|
| 1 Estructura y orden | ✅ C/O | ✅ C/O | ✅ C/O | ✅ C/O | El formulario va arriba, "Mis enlaces" (h2) a la izquierda y "Página 1 de 1" a la derecha. Cada fila: descripción → dirección corta → dirección larga → "Creado el…". Separadores `border` entre filas, sin Pager. Las filas no tienen botones (son del lote 4: no es hallazgo) |
| 2 Textos exactos | ✅ | ✅ | ✅ | ✅ | `Mis enlaces`, `Página 1 de 1`, `Creado el 14/12/2026`. `<b>Año</b> & "ñ"` se ve como texto. "Dos  espacios  seguidos" conserva los dos espacios (`pre-wrap`) |
| 3 Estado construido | ✅ | ✅ | ✅ | ✅ | El foco está en "Dirección larga" (anillo violeta), como pide §5.2 |
| 4 Valores del dominio | ✅ | ✅ | ✅ | ✅ | Fecha `DD/MM/AAAA` sin hora. Dirección corta completa, en `font-mono` semibold `text-base`, sin "…". Dirección larga completa en `text-sm` `text-muted` |
| 5 Tokens | ✅ | ✅ | ✅ | ✅ | `styles.css` 120-134 y 147-148 son iguales a la maqueta, todo con `var(--…)`. Tarjeta `surface` con borde `border` en los dos modos |
| 6 Accesibilidad | ✅ | ✅ | ✅ | ✅ | Pares ya verificados: `text` y `text-muted` sobre `surface` (16,9 · 16,9 y 7,4 · 6,9). Foco visible. No hay controles nuevos en este lote (los 44 px no aplican todavía) |
| 7 Anchos sin desborde | ✅ | ✅ | ✅ | ✅ | A 320 px, la dirección corta y la larga pasan de línea dentro de la tarjeta. Nada se sale |
| 8 Detalles finos | ✅ | ✅ | ✅ | ✅ | Espacios iguales a la maqueta: `space-5` + `space-5` antes del título, `space-2` sobre la fecha |

**Estado 5 · Vacío**
| Fila | 1366 | 1024 | 640 | 320 | Evidencia |
|---|---|---|---|---|---|
| 1 Estructura | ✅ C/O | ✅ C/O | ✅ C/O | ✅ C/O | Título y mensaje dentro de una tarjeta. Sin "Página…", sin filas y sin Pager |
| 2 Textos | ✅ | ✅ | ✅ | ✅ | `No hay enlaces para mostrar. Los que acorte aparecerán aquí.` (CA-48), con tildes y punto final. A 320 px ocupa 2 líneas |
| 3 Estado | ✅ | ✅ | ✅ | ✅ | El foco está en "Dirección larga" y el formulario sirve |
| 4 Valores | n/a | n/a | n/a | n/a | Sin valores del dominio |
| 5 Tokens | ✅ | ✅ | ✅ | ✅ | `.card` y `.link-list-empty` (`text-muted`) |
| 6 Accesibilidad | ✅ | ✅ | ✅ | ✅ | `text-muted` sobre `surface` 7,4 · 6,9 |
| 7 Anchos | ✅ | ✅ | ✅ | ✅ | Sin desborde. La tarjeta usa `space-4` en celular |
| 8 Finos | ✅ | ✅ | ✅ | ✅ | — |

**Estado 7 · No se pudieron cargar, al abrir**
| Fila | 1366 | 1024 | 640 | 320 | Evidencia |
|---|---|---|---|---|---|
| 1 Estructura | ✅ C/O | ✅ C/O | ✅ C/O | ✅ C/O | `Alert` `danger` en el lugar de la lista. Sin mensaje de vacío, sin "Página…", sin filas y sin Pager |
| 2 Textos | ✅ | ✅ | ✅ | ✅ | `No se pudieron cargar los enlaces. Recargue la página para volver a intentarlo.` (CA-57): 2 líneas en portátil, 3 a 320 px |
| 3 Estado | ✅ | ✅ | ✅ | ✅ | El foco está en "Dirección larga" y el formulario sirve |
| 4 Valores | n/a | n/a | n/a | n/a | — |
| 5 Tokens | ✅ | ✅ | ✅ | ✅ | `danger-surface`, `danger-border`, franja `border-width-accent` y texto `danger` en los dos modos |
| 6 Accesibilidad | ✅ | ✅ | ✅ | ✅ | Icono de error + texto (nunca solo color). `danger` sobre `danger-surface` 5,9 · 5,8. `role="alert"` (`Alert.tsx`:46) |
| 7 Anchos | ✅ | ✅ | ✅ | ✅ | El texto pasa de línea junto al icono, sin desborde |
| 8 Finos | ✅ | ✅ | ✅ | ✅ | — |

**Estado 11 · Texto largo sin espacios** (descripción de 150 caracteres y dirección larga de 2048)
| Fila | 1366 | 1024 | 640 | 320 | Evidencia |
|---|---|---|---|---|---|
| 1 Estructura | ✅ C/O | ✅ C/O | ✅ C/O | ✅ C/O | Las dos filas en el orden de 5.1. La segunda fila no se mueve de lugar |
| 2 Textos | ✅ | ✅ | ✅ | ✅ | Los dos textos completos, sin "…". Termina en `…Descripcionsinespa` y `…aldeactividadesinf`, como los datos de 150 y 2048 caracteres |
| 3 Estado | ✅ | ✅ | ✅ | ✅ | "Página 1 de 1" y el foco en "Dirección larga" |
| 4 Valores | ✅ | ✅ | ✅ | ✅ | Dirección corta y larga completas; fecha `12/12/2026` |
| 5 Tokens | ✅ | ✅ | ✅ | ✅ | `overflow-wrap: anywhere` en descripción, dirección corta y dirección larga |
| 6 Accesibilidad | ✅ | ✅ | ✅ | ✅ | Los mismos pares del estado 1 |
| 7 Anchos | ✅ | ✅ | ✅ | ✅ | La página no se ensancha. La descripción ocupa 3 líneas en portátil y 5 a 320 px (el diseño decía "unas 6": depende de la letra). La dirección larga ocupa 26 líneas en portátil (unos 546 px; el diseño estimaba "cerca de 590") y unas 57 a 320 px (el diseño estimaba "unas 60"). Todo dentro de lo previsto |
| 8 Finos | ✅ | ✅ | ✅ | ✅ | — |

**Cargando al abrir** (QP-1)
| Fila | 1366 | 1024 | 640 | 320 | Evidencia |
|---|---|---|---|---|---|
| 1 Estructura | ✅ C/O | ✅ C/O | ✅ C/O | ✅ C/O | El título y una tarjeta con el mensaje. Sin filas, sin "Página…" y sin Pager. La tarjeta y la letra son las del estado 5 (`MessageCard` compartido) |
| 2 Textos | ✅ | ✅ | ✅ | ✅ | `Cargando…` con un solo carácter "…" (`texts.ts`:82; en la captura no se distingue) |
| 3 Estado | ✅ | ✅ | ✅ | ✅ | El foco está en "Dirección larga" y el formulario sirve |
| 4 Valores | n/a | n/a | n/a | n/a | — |
| 5 Tokens | ✅ | ✅ | ✅ | ✅ | `.card` y `.link-list-empty` |
| 6 Accesibilidad | ✅ | ✅ | ✅ | ✅ | `text-muted` sobre `surface`. Cómo se anuncia al lector de pantalla: ver M-1 (no estaba en el diseño) |
| 7 Anchos | ✅ | ✅ | ✅ | ✅ | Sin desborde |
| 8 Finos | ✅ | ✅ | ✅ | ✅ | — |

### Lo que una captura no puede mostrar (para el dispositivo real o la vista previa)
- **La letra real del portátil:** Segoe UI en el texto, y Cascadia Mono o Consolas en la dirección corta. En las capturas la letra de ancho fijo parece Cascadia Mono.
- **La dirección corta de producción** (39 caracteres): que quepa en una línea a 1024 y 640 px y ocupe dos a 320 px (P-2).
- **Con un lector de pantalla:**
  - que el aviso del estado 7 se anuncie solo (`role="alert"`);
  - que "Mis enlaces" se lea con "Página 1 de 1" (`aria-describedby`);
  - que cada descripción se anuncie como encabezado de nivel 3.
- **Al abrir el panel:** que el foco no se mueva de "Dirección larga" cuando la lista termina de cargar, y que el paso de "Cargando…" a la lista no haga saltar la vista.
- **La página ampliada al 200 %:** sin desplazamiento horizontal con el texto del estado 11.
- **Con sus enlaces reales:** si las filas quedan demasiado altas para encontrar un enlace de un vistazo (QD-1). Se juzga mejor cuando lleguen los botones (lote 4).

## Preguntas para el usuario
- Ninguna en este lote.

## Decisiones o lecciones propuestas
- **Lección:** las capturas de un estado deberían salir de los mismos datos en todos los anchos y modos (P-1), y con una dirección pública del largo de la de producción (P-2). Así comprueban las cuentas de "cabe" de §5.5 — sin eso, la cuenta del ancho queda sin verificar.

## Autorrevisión
**Trabajo:** C · **Rondas:** 1 (ronda única)

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada fila de la tabla §9 en cada estado y cada ancho, con la matriz completa | ✅ | 5 matrices (5 estados × 4 anchos × 8 filas, claro y oscuro): las 40 capturas abiertas una por una |
| 2 | Cada hallazgo cita la captura y lo que dice el diseño | ✅ | M-1: captura `f005-cargando-al-abrir-*` + §5.2 QP-1. P-1: los códigos `Lk0026`–`Lk0040` + §5.2 estado 11. P-2: estados 1 y 11 + §5.5 |
| 3 | Ningún bloqueante se basa en algo ajeno al diseño aprobado | ✅ | 0 bloqueantes. M-1 queda como mejora futura porque el diseño no fijaba cómo se anuncia el "Cargando…" al abrir |
| 4 | Lo que la captura no muestra, listado para el dispositivo real | ✅ | 6 puntos en "Lo que una captura no puede mostrar" |

STATUS: DONE
