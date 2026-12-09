# Restricciones del proyecto
**Última actualización:** 2026-12-09
**Último ID usado:** C-020

> **Reglas del archivo:**
> - Tablas por tema con: `ID` · `Restricción` · `Tipo` (`Dura`: no se rompe · `Blanda`: se flexibiliza con aprobación) · `Origen` · `Cómo se aplica en el modelo` · `Estado` · `Revisar el` · `Relacionada con`.
> - Estados: `Vigente` · `Por validar con experto` · `Retirada` (sale del archivo, queda en git: `git log --grep "C-XXX"`).
> - **La regla aquí, el número en `assumptions.md`**: referenciar el `A-XXX` del valor.
> - **No se lee al inicio de sesión.** Antes de diseñar o proponer algo, leer la(s) tabla(s) del tema que toca.
> - Si una propuesta viola una **dura**, no se propone; si viola una **blanda**, se propone avisando cuál rompe.
> - Flexibilizar o retirar una restricción dura exige una decisión `D-XXX`.

## Enlaces
| ID | Restricción | Tipo | Origen | Cómo se aplica en el modelo | Estado | Revisar el | Relacionada con |
|---|---|---|---|---|---|---|---|
| C-001 | La dirección larga debe ser una dirección web válida que empiece por `http://` o `https://` | Dura | Usuario (2026-12-04) | Se valida al crear y al editar; si no es válida, se rechaza con mensaje. Precisión del usuario (2026-12-06): una dirección con espacios en medio es inválida; el máximo de A-009 se mide después de quitar lo del inicio y del final (C-015) | Vigente | — | C-015 |
| C-002 | No puede haber dos enlaces con la misma dirección larga (activos o inhabilitados); si ya existe, la app avisa y no la registra | Dura | Usuario (2026-12-04) | Unicidad en base de datos + aviso en pantalla, al crear y al editar | Vigente | — | — |
| C-003 | El código corto lo genera la app al azar; es único, **nunca se edita** y nunca se reutiliza | Dura | Usuario (2026-12-04) | Sin campo editable; unicidad en base de datos; longitud y caracteres en A-001 y A-002 | Vigente | — | — |
| C-004 | La descripción es obligatoria y tiene un largo máximo | Dura | Usuario (2026-12-04) | Validación al crear y editar; máximo en A-003. Precisión del usuario (2026-12-06): se guarda sin espacios al inicio y al final, y el máximo se cuenta después de quitarlos | Vigente | — | — |
| C-005 | Ningún enlace se borra: solo se inhabilita y se restaura. Inhabilitar pide confirmación | Dura | Usuario (2026-12-04) | Sin borrado en la app ni en la base de datos; estado `isActive` | Vigente | — | — |
| C-006 | Los enlaces inhabilitados no aparecen en el listado ni en la búsqueda principal; se consultan en una vista propia desde donde se restauran | Dura | Usuario (2026-12-04) | Filtro por `isActive` en cada consulta | Vigente | — | C-005 |
| C-007 | Abrir la dirección corta de un enlace inhabilitado (o de un código inexistente) no redirige: muestra una página "Enlace inhabilitado" (o "Enlace no encontrado") | Dura | Usuario (2026-12-04) | Redirección pública revisa el estado antes de redirigir | Vigente | — | C-005 |
| C-018 | La redirección es temporal: el navegador no la guarda para siempre y cada apertura de la dirección corta consulta a la app, para que editar (VS-005) o inhabilitar (VS-006) tenga efecto también para quien ya abrió el enlace | Dura | Usuario (2026-12-06) aceptó la recomendación del architect | Respuesta de redirección temporal y sin guardar; el contrato exacto lo fija el plan de VS-001 (F-002, CA-18) | Vigente | — | C-007, C-012 |
| C-008 | Búsqueda: encuentra texto parcial sin distinguir mayúsculas ni tildes; busca en la descripción y en la dirección larga, mostrando primero las coincidencias en la descripción y luego las de la dirección larga (cada grupo del más reciente al más antiguo); con la búsqueda vacía muestra todos los activos del más reciente al más antiguo | Dura | Usuario (2026-12-04) | Consulta con orden por grupo y fecha de creación | Vigente | — | A-004 |
| C-009 | El listado y los resultados siempre se muestran paginados | Dura | Usuario (2026-12-04) | Tamaño de página en A-004 | Vigente | — | A-004 |
| C-015 | Para comparar direcciones largas (C-002) se normalizan: se quitan espacios al inicio y al final, el esquema y el dominio se comparan sin distinguir mayúsculas y se ignora una barra `/` final en la ruta. `http` y `https` son distintas, y con y sin `www.` también (no son duplicados); el resto de la ruta, los parámetros (`?…`) y el fragmento (`#…`) se comparan tal cual | Dura | Usuario (2026-12-04) aceptó la referencia del Manager | Se guarda la dirección como la escribió el usuario (sin espacios) y una versión normalizada única para comparar. Precisión del usuario (2026-12-06): tabuladores y saltos de línea del inicio y del final se quitan como los espacios; la barra final se ignora también cuando siguen parámetros (`/a/?x=1` = `/a?x=1`) | Vigente | — | C-002 |
| C-017 | Un enlace inhabilitado no se edita: primero se restaura | Dura | Usuario (2026-12-04) | La vista de inhabilitados no ofrece editar; el servidor rechaza editar un inhabilitado | Vigente | — | C-005, C-006 |
| C-010 | Cada enlace guarda solo su fecha de creación y de última modificación (sin historial de cambios) | Dura | Usuario (2026-12-04) | Columnas `createdAt` / `updatedAt` | Vigente | — | — |

## Acceso
| ID | Restricción | Tipo | Origen | Cómo se aplica en el modelo | Estado | Revisar el | Relacionada con |
|---|---|---|---|---|---|---|---|
| C-011 | Solo un correo autorizado (el Gmail del dueño) puede entrar al panel, con un código de acceso de un solo uso enviado por correo. A cualquier otro correo no se le envía código | Dura | Usuario (2026-12-04) | Correo autorizado en variable de entorno; valores del código, sesión e intentos en A-005 a A-008. **Flexibilizada solo durante VS-001** por D-003 (clave temporal); se cumple completa desde VS-002 | Vigente | — | A-005, A-006, A-007, A-008 |
| C-016 | Solo vale el último código de acceso pedido: pedir uno nuevo invalida el anterior, y un código usado no sirve otra vez | Dura | Usuario (2026-12-04) | Al generar un código se anulan los pendientes | Vigente | — | C-011 |
| C-012 | La redirección de los enlaces cortos es pública (no pide sesión); todo lo demás exige sesión | Dura | Usuario (2026-12-04) | Solo la ruta de redirección queda abierta | Vigente | — | C-011 |
| C-019 | Los códigos de acceso y las sesiones se guardan solo como huella (*hash*, resumen de una sola vía), nunca en texto; la huella de un código no debe poder calcularse solo con los datos guardados | Dura | Usuario (2026-12-09, T-005) | Las previsualizaciones nacen como copia de producción (D-020): con esto la copia no sirve para entrar. La forma de la huella la fija el plan de VS-002 | Vigente | — | C-011, D-020 |
| C-020 | Hay un límite de envíos de códigos de acceso, con un solo conteo para cualquier correo de formato válido; un pedido por encima del límite no genera ni envía código y muestra un aviso; un pedido cuyo envío falla no cuenta | Dura | Usuario (2026-12-09) | Números en A-012 y A-013; protege el cupo gratuito de Resend (D-030) | Vigente | — | C-011, A-012, A-013 |

## Técnicas
| ID | Restricción | Tipo | Origen | Cómo se aplica en el modelo | Estado | Revisar el | Relacionada con |
|---|---|---|---|---|---|---|---|
| C-013 | El repositorio es público: ningún secreto ni dato personal (correo autorizado, claves, contraseñas, cadenas de conexión) va en el código ni en la memoria; van en variables de entorno | Dura | Manager (2026-12-04), repositorio público | `.gitignore` excluye `.env`; revisión de secretos antes de cada commit | Vigente | — | — |
| C-014 | Las fechas se guardan en UTC y se muestran en hora de Bogotá (`America/Bogota`) con formato `DD/MM/AAAA` | Dura | Usuario (2026-12-04) | Conversión solo al mostrar | Vigente | — | — |
