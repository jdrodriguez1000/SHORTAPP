# Lote 1 — trabajo A — VS-001
**Fecha:** 2026-12-07

## Resumen
Escribí `SMOKE-1` (P-1, y la CI de P-2 lo corre) en `web/tests/acceptance/e2e/home.spec.ts`, con dos pruebas: el portátil a 1366 × 768 y el ancho mínimo de 320 px. Las comprobaciones viven en `home-checks.ts`, para poder probarlas contra una página de referencia sin copiarlas. El archivo de capturas `home.captures.spec.ts` toma el único estado del inicio en claro y oscuro, a 1366 y 320. Las dos SMOKE-1 fallan **por el título** (`"Create Next App"` en lugar de `"ShortApp"`), no por compilación ni por el servidor: la respuesta 200 sí pasa. Queda un archivo temporal que el Manager debe borrar (ver Preguntas).

## Cobertura
| Caso | Prueba (archivo) | Tipo | Restricción | Resultado (y razón del rojo en el trabajo A) |
|---|---|---|---|---|
| SMOKE-1 (P-1, P-2) | `SMOKE-1 — la página de inicio muestra ShortApp` (`e2e/home.spec.ts`) | E2E, Chromium 1366 × 768 | — | 🔴 `expect.poll(page.title()).toBe("ShortApp")` → recibido `"Create Next App"`. `status()` = 200 pasó antes |
| SMOKE-1 (P-1 "Terminado", design-system principio 1) | `SMOKE-1 — a 320 px de ancho la marca ShortApp se ve completa y sin desplazamiento horizontal` (`e2e/home.spec.ts`) | E2E, 320 × 568 | — | 🔴 la misma aserción de título → `"Create Next App"`. La parte de desbordes se comprobó con daños (punto 9) |
| Capturas (designer) | `captura inicio — {1366,320} — {claro,oscuro}` (`e2e/home.captures.spec.ts`) | Capturas, no aceptación | — | Corre: 4 en rojo por `getByTestId('app-brand')` no encontrado. Se detiene **antes** de capturar, así que no escribió nada en `evidence/`. Se salta en la CI (`process.env.CI`) |

Lo que comprueba cada aserción y su origen:
- `GET /` responde 200: §5.4.
- Título de la pestaña exactamente `ShortApp`: §6.3.
- `<html lang="es-CO">`: §3 P-1.
- `data-testid="app-brand"` con el texto `ShortApp`, comparado con los espacios normalizados como pide §6, y visible: §5.5 y §6.3.
- `data-testid="app-section"` ausente, porque el inicio lleva `AppHeader` sin sección: §5.4 y §5.5.
- A 320 px, `scrollWidth` ≤ `clientWidth`, la marca entera dentro de la ventana y sin recortarse: design-system principio 1 y P-1 "Terminado".

## Resultados de la ejecución
- Pruebas del coder: no aplica (trabajo A).
- Pruebas del tester: 0 en verde / 2 en rojo (`home.spec.ts`), las dos por la razón correcta. Capturas: 4 en rojo por la guarda de la marca, como se espera antes del código.
- Regresión: la CI (la verifica el Manager).
- Evidencia: ninguna guardada (no hay verde todavía). Ruta prevista de las capturas: `_project/slices/VS-001/evidence/capturas/lote-1/inicio-{1366,320}-{claro,oscuro}.png`.

## Fallos
| # | Caso | Clasificación | Cómo reproducirlo | Evidencia |
|---|---|---|---|---|
| — | Ninguno (los rojos son los esperados antes del código) | — | — | — |

## Preguntas para el usuario o el Manager
- **Borrar el archivo temporal** `web/tests/acceptance/e2e/zz-reference.temp.spec.ts` antes del commit `test(acceptance)`. Mi guarda no me deja borrar. Antes de borrarlo, si quiere verificar el punto 9, córralo con `cd web` y luego `npx playwright test tests/acceptance/e2e/zz-reference.temp.spec.ts --reporter=dot`. Resultado esperado: **17 passed**, es decir, la referencia en verde y cada daño en rojo con su razón impresa. Después, confirme con una búsqueda de `zz-reference` que no queda nada.
- **Segunda prueba SMOKE-1 a 320 px:** el plan solo nombra la de 1366. La agregué porque P-1 "Terminado" y el principio 1 de design-system exigen "sin desplazamiento horizontal desde 320 px", y así no queda solo a mano. **Recomiendo dejarla.** Si prefiere solo lo literal del plan, se borra el segundo `test(...)` de `home.spec.ts`.
- **Capturas en la CI:** las salté con `test.skip(!!process.env.CI)` porque en la CI no sirven y escribirían en `_project/`. Si prefiere que la CI las suba como artefacto, se quita esa línea.
- **Para el rojo de la CI (P-2):** el fallo que se verá es `título de la pestaña = ShortApp (plan §6.3)`, con `Expected: "ShortApp"` y `Received: "Create Next App"`, en las dos pruebas SMOKE-1.

## Fallo sin explicar
Ninguno.

## Lecciones propuestas
- Poner las aserciones de una E2E en un módulo propio (p. ej. `home-checks.ts`) y probarlas contra una página de referencia servida con `page.route` + `route.fulfill`. Cada daño se envuelve en `try/catch` y se compara con su mensaje: la prueba de las pruebas se repite en una sola corrida, sin editar entre una y otra. — Categoría Herramienta. Hace el punto 9 barato y reproducible por el Manager.
- Un título con espacios al final no se puede detectar como daño: el navegador limpia `document.title`. Los daños de "título parecido" deben cambiar letras, no espacios de los bordes. — Categoría Herramienta. Evita contar como "no detectado" un daño que no existe para el usuario.

## Autorrevisión
**Trabajo A — Rondas:** 2 · **Ronda 1:** 1 ❌ → el daño "título con espacio final" pasaba en verde. Comprobé que el daño sí estaba activo y que el navegador lo neutraliza (`document.title` quita los espacios), así que lo saqué de la lista. El archivo temporal sigue en disco y lo debe borrar el Manager. · **Ronda 2:** 1 ❌ (punto 9: retirar el temporal), que depende del Manager y está en Preguntas.

| # | Punto | Resultado | Evidencia |
|---|---|---|---|
| 1 | Cada caso con su prueba | ✅ | El lote no tiene `TC` (plan §7.1: SMOKE-1 es la prueba de P-1 y P-2). La búsqueda de `SMOKE-` da `home.spec.ts:7` y `:13`. No hay restricciones duras citadas por P-1 ni P-2 |
| 2 | Solo pruebas del lote | ✅ | Archivos: `home.spec.ts`, `home-checks.ts`, `home.captures.spec.ts` y el temporal `zz-reference.temp.spec.ts`. Nada de `/admin` ni de pasos posteriores, así que no hay archivo `*-later` |
| 3 | Aserciones apoyadas en el contrato | ✅ | Origen de cada una en "Cobertura". No hay estados intermedios |
| 4 | Textos exactos letra por letra, sin invisibles | ✅ | `ShortApp` y `es-CO` sin caracteres especiales. La búsqueda de U+00A0, U+200B a U+200D, U+FEFF, U+2009 y U+202F en `web/tests/acceptance` da 0 resultados |
| 5 | Rechazos con mensaje exacto y nada guardado | ✅ (no aplica) | El lote no tiene pruebas de rechazo |
| 6 | Bordes con valores límite | ✅ | Ancho: el mínimo soportado, 320 (design-system). No se prueba debajo de 320 porque no está soportado. No hay bordes de resultado indefinido ni pruebas viejas reescritas |
| 7 | Rojo por la razón correcta | ✅ | Las 2 pruebas fallan en `home-checks.ts:25`, título `"Create Next App"` ≠ `"ShortApp"`, después de pasar `status()` = 200. No hay errores de compilación ni de servidor. Las aserciones posteriores (lang, marca, sección, desbordes) se vieron en rojo con los daños del punto 9 |
| 8 | Ninguna pasa antes del código | ✅ | 2 de 2 en rojo |
| 9 | Prueba de las pruebas | ❌ (lo cierra el Manager) | La referencia, servida con `page.route` desde el plan, queda en verde a 1366 y a 320. Los 15 daños se vieron en rojo, cada uno por su razón: status 404 y 500 → "GET / responde 200"; título de la plantilla, con sección y en minúscula → "título de la pestaña"; lang `en` y `es` → "idioma"; sin `app-brand`, "Shortapp" y "ShortApp Panel" → "marca de AppHeader"; marca `display:none` → "la marca se ve"; con `app-section` → "inicio sin sección"; a 320, un elemento de 400 px → "sin desplazamiento horizontal" (scrollWidth 400 > 320); marca desplazada con `overflow-x:hidden` → "la marca termina dentro"; marca recortada a 20 px → "la marca no se corta". Corrida: 17 passed. El temporal no lo puedo borrar yo (Preguntas) |
| 10 | Medidas | ✅ | Solo se mide "nada se corta" con la letra de la máquina y sin tolerancia (enteros ≤). Margen en local con la referencia: la marca termina en 78,2 px de 320 y `scrollWidth` 62 = `clientWidth` 62. No se compara con medidas del diseño ni hay transiciones |
| 11 | Variantes y verbos | ✅ | Variantes en prosa de P-1: portátil 1366 y celular 320, cada una con su prueba. Claro y oscuro, a 1366 y 320, en las capturas (4 corridas). No hay frases con varios verbos |
| 12 | Capturas de todos los estados | ✅ | El inicio tiene un solo estado (§5.4) y hay 4 capturas. Cada una fija su tamaño, su `colorScheme`, `scrollTo(0,0)` y `blur()` dentro del propio test, sin preparación compartida |
| 13 | Tipos y lint de las pruebas | ✅ | `npx tsc --noEmit` y `npx eslint tests` (en `web/`) terminaron sin salida, es decir, en verde |
| 14 | Prueba del coder | ✅ | 1366: sí, con lo que pide §3 P-1 (layout con `es-CO`, metadata `ShortApp`, `AppHeader` con `app-brand`). 320: sí, con la cabecera de la maqueta (flex, padding 16). Ningún paso posterior cambia `/` (§5.4: "No tiene más contenido") |
| 15 | Prueba del saboteador | ✅ | Ver la lista de abajo |

Implementaciones equivocadas creíbles para SMOKE-1 y la aserción que atrapa cada una:
- El coder deja el `lang="en"` de la plantilla y solo cambia el título: lo atrapa `toHaveAttribute("lang","es-CO")`.
- Reutiliza el título del panel, `Acortar un enlace · ShortApp`: lo atrapa la igualdad exacta del título.
- Pone `AppHeader section="Panel"` también en el inicio: lo atrapa `app-section` con `toHaveCount(0)`.
- Escribe la marca sin `data-testid` o con `Shortapp`: lo atrapa `toHaveText("ShortApp")`.
- Pone en la cabecera un elemento de ancho fijo que desborda a 320: lo atrapa `scrollWidth ≤ clientWidth`.

STATUS: DONE
