# Lista de comprobación en el dispositivo real — VS-001 (P-10)

> Lista del tester (2026-12-08), con la dirección de la previsualización completada por el Manager. Fuentes: F-001 §5.7, F-002 §5.7 y el "Recorrido a mano" de P-10 (plan §3). El usuario anota `<SHORT_URL>` en el paso 5.
> **Cómo llenarla:** en la última columna, ✓ si se vio lo esperado, ✗ si no, y una nota corta. Guarde las capturas o el video en esta carpeta, con el número del paso en el nombre (p. ej. `celular-07-redireccion.png`).
> **No escriba aquí el usuario ni la clave.**

## A. Celular, con datos móviles (wifi apagado) — panel

| # | Dirección | Qué tocar o escribir | Respuesta esperada | Respuesta del usuario |
|---|---|---|---|---|
| 1 | `https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app/admin` | Abrirla. Cuando aparezca la ventana del navegador, pulsar **Cancelar** | Aparece la ventana propia del navegador que pide usuario y clave (su aspecto lo pone el navegador). Al cancelar se ve **"Acceso restringido"** y el texto "Para entrar al panel se necesitan el usuario y la clave. Recargue la página para volver a intentarlo." No hay formulario || ✓ (confirmación global del usuario) |
| 2 | `https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app/admin` | Recargar. Escribir el usuario y la clave en la ventana del navegador | Se ve el panel: "ShortApp Panel", el título **"Acortar un enlace"** y el formulario. Sin desplazamiento a los lados || ✓ (confirmación global del usuario) |
| 3 | (panel) | Tocar el campo **Dirección larga** | Se abre el **teclado de dirección web** (con `/` y `.com`, o similar). La primera letra **no** sale en mayúscula. La tecla Enter dice **"Siguiente"** (o muestra una flecha) || ✓ (confirmación global del usuario) |
| 4 | (panel) | Escribir una dirección real que no haya acortado antes, p. ej. `https://www.google.com/search?q=shortapp-<día>-<hora>`, y pulsar **Siguiente** | El cursor pasa a **Descripción** y **no** se envía nada. La dirección escrita se conserva || ✓ (confirmación global del usuario) |
| 5 | (panel) | En **Descripción**, ver la tecla Enter. Escribir `Prueba celular` y pulsar **Ir** | La tecla Enter dice **"Ir"**. Se crea el enlace: aparece **"Enlace creado"** con la dirección corta (`https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app/` + 6 caracteres) y el botón **Copiar** a todo el ancho, debajo. **El teclado se cierra** y el resultado queda a la vista. Los dos campos quedan vacíos. Anote aquí la dirección corta: `<SHORT_URL>` = ________ || ✓ (confirmación global del usuario) |
| 6 | (panel) | Pulsar **Copiar** y pegar en una nota o en un chat | Aparece **"Dirección corta copiada."**. Lo pegado es **exactamente** la dirección corta, sin espacios ni texto de más || ✓ (confirmación global del usuario) |
| 7 | (panel) | Poner el teléfono en modo oscuro y volver al panel. Después, en modo claro | El panel se ve oscuro con el sistema en oscuro y claro con el sistema en claro. Todo se lee bien || ✓ (confirmación global del usuario) |

## B. Celular, con datos móviles — abrir el enlace (como lo haría quien lo recibe)

| # | Dirección | Qué tocar o escribir | Respuesta esperada | Respuesta del usuario |
|---|---|---|---|---|
| 8 | `<SHORT_URL>` | Abrir una **pestaña de incógnito** (o privada) y pegar la dirección corta | Llega directo a la dirección larga del paso 4. **No** pide usuario ni clave || ✓ (confirmación global del usuario) |
| 9 | `<SHORT_URL>` | En la misma pestaña, volver a escribir o pegar la dirección corta y abrirla **otra vez** | Vuelve a llegar a la dirección larga (no se queda en otra página ni muestra un error) || ✓ (confirmación global del usuario) |
| 10 | `https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app/noexiste1` | Abrir esta dirección inventada | Se ve **"Enlace no encontrado"** y el texto "La dirección corta que abrió no existe. Revise que esté completa y escrita igual, con las mismas mayúsculas y minúsculas." **No** lleva a otra página, **no** pide clave y no tiene enlaces || ✓ (confirmación global del usuario) |
| 11 | `https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app/noexiste1` | Ver la página en modo oscuro y en modo claro del teléfono | Se lee bien en los dos modos, con la letra del sistema. Sin desplazamiento a los lados || ✓ (confirmación global del usuario) |

## C. Portátil con Windows (Chrome o Edge)

| # | Dirección | Qué tocar o escribir | Respuesta esperada | Respuesta del usuario |
|---|---|---|---|---|
| 12 | `https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app/admin` | Abrirla en una ventana nueva de incógnito | La ventana propia de Chrome o Edge pide usuario y clave. Anote cómo se ve || ✓ (confirmación global del usuario) |
| 13 | (panel) | Entrar y mirar la letra. Acortar una dirección nueva | La letra del panel es **Segoe UI**. La dirección corta sale en letra de ancho fijo (**Cascadia Mono** o **Consolas**) || ✓ (confirmación global del usuario) |
| 14 | (panel) | Moverse con la tecla **Tab** por los campos y los botones | Cada elemento con foco muestra un **anillo violeta** visible || ✓ (confirmación global del usuario) |
| 15 | `https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app/admin` y `https://shortapp-git-feature-vs-0-c63cee-jdrodriguez1000-8207s-projects.vercel.app/noexiste1` | Cambiar Windows a modo oscuro y luego a claro (Configuración → Personalización → Colores) | Las dos páginas siguen el modo de Windows: oscuras solo con el sistema en oscuro. "Enlace no encontrado" usa Segoe UI || ✓ (confirmación global del usuario) |

## Resultado
- Fecha: 2026-12-08 · Celular y navegador: no informados · Portátil y navegador: no informados
- Pasos con ✗: ninguno. El usuario respondió en conjunto: "realicé las pruebas y funcionan tal como lo dices" (los 15 pasos). Sin capturas ni respuesta punto por punto: el Manager no revisó fotos.
