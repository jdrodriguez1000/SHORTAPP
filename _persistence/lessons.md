# Lecciones aprendidas
**Última actualización:** 2026-12-07
**Último ID usado:** L-009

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
- L-005 — `create-next-app` de Next.js 16 ofrece crear su propio `AGENTS.md`: en un proyecto VEGU se responde **No** (chocaría con el `AGENTS.md` del proyecto). → VEGU
- L-007 — Al planear versiones exactas, cruzar sus dependencias "peer" con lo que trae la plantilla del framework: Vitest 5 chocó con el `@types/node@^20` de `create-next-app`. → VEGU
- L-008 — `create-next-app@16.4.5` agrega una pregunta de "agent feedback" que el plan no preveía: se responde **No**; en modo no interactivo, pasar cada respuesta como opción (`--no-agent-feedback`).
- L-002 — Insertar texto con caracteres especiales (`&`, `/`) en archivos con Python, no con `sed`: el `&` del reemplazo se vuelve el texto encontrado.

### Datos y supuestos

### Proceso y memoria
- L-003 — Pedir al designer que sus maquetas acepten `?estado=&ancho=&modo=` en la dirección, para que el Manager tome las capturas sin tocar sus archivos. → VEGU
- L-006 — Un agente puede cerrar con `STATUS: BLOCKED` cuando lo único pendiente son decisiones del usuario (su regla dice `DONE`): el Manager lee el reporte y verifica en disco, no se guía solo por el estado. → VEGU
- L-009 — Toda prueba de humo lleva su **control** (el caso malo provocado a propósito): demuestra que la prueba sabe detectar el problema, como el rojo en TDD. → VEGU
- L-004 — Contrastar lo que escribe un agente sobre el uso (dispositivo, tono) con lo que dijo el usuario en la Fase 0, y preguntar ante respuestas que se contradicen. → VEGU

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

### L-002 — 2026-12-06 — `sed` corrompe reemplazos que llevan `&`
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** al inyectar un script en una copia de la maqueta con `sed "s#</body>#...#"`, cada `&&` del script se convirtió en `</body></body>` (en `sed`, `&` en el reemplazo es el texto encontrado) y las 61 capturas salieron con el estado por defecto.
- **Lección:** para insertar bloques de código o texto con caracteres especiales, usar un script de Python que lea y escriba el archivo.
- **Por qué importa:** el error es silencioso: el comando termina bien y el resultado se ve "casi" correcto.
- **Cómo aplicarla:** `sed` solo para reemplazos cortos sin `&`, `\` ni el separador; lo demás con Python (`python -I`), y revisar el archivo resultante antes de usarlo.
- **Estado:** Vigente
- **Relacionada con:** —

### L-003 — 2026-12-06 — Maquetas que se puedan capturar sin clics
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** las maquetas de F-001 y F-002 cambian de estado, ancho y modo solo con botones; para las 61 capturas pedidas hubo que hacer copias con un script añadido que leía esos valores de la dirección.
- **Lección:** el paquete del designer (trabajo B) debe pedir que la maqueta acepte el estado, el ancho y el modo como parámetros de la dirección.
- **Por qué importa:** el Manager toma las capturas con el navegador sin pantalla (sin clics); con parámetros, cada captura es un solo comando y no se tocan archivos del designer.
- **Cómo aplicarla:** agregarlo al paquete del designer en VS-002 y, si funciona, proponerlo como punto de su lista.
- **Estado:** Vigente
- **Relacionada con:** D-007 → VEGU

### L-004 — 2026-12-06 — Contrastar con la Fase 0 y aclarar contradicciones
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** el architect escribió "celular primero" en F-001, aunque en la Fase 0 el usuario dijo que usa el panel sobre todo en el portátil; el usuario lo confirmó como portátil (D-006). Además, dos respuestas del usuario sobre la página "No se pudo abrir el enlace" se podían leer al revés; se preguntó antes de escribir la aprobación.
- **Lección:** al revisar un entregable, comparar lo que dice sobre el uso (dispositivo, tono, alcance) con `project-context`; y ante respuestas que se contradicen, preguntar con dos opciones concretas en lugar de elegir.
- **Por qué importa:** un supuesto de uso equivocado cambia todo el diseño; una aprobación mal interpretada cambia el alcance sin que el usuario lo sepa.
- **Cómo aplicarla:** en la verificación de cada autorrevisión, un vistazo a dispositivo, tono y alcance contra la Fase 0; aprobaciones ambiguas → pregunta A/B.
- **Estado:** Vigente
- **Relacionada con:** D-006, PI-1 → VEGU

### L-005 — 2026-12-06 — `create-next-app` y el `AGENTS.md` del proyecto
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** al verificar la documentación vigente, el planner encontró que `create-next-app` 16 pregunta si crea un `AGENTS.md` propio.
- **Lección:** en un proyecto VEGU, responder **No**; si lo crea dentro de `web/`, borrarlo antes del commit.
- **Por qué importa:** dos `AGENTS.md` darían instrucciones distintas a los agentes.
- **Cómo aplicarla:** en la preparación de VS-001 (plan §2.5, paso 2) y en cualquier proyecto nuevo con Next.js.
- **Estado:** Vigente
- **Relacionada con:** D-008, plan de VS-001 §2.5 → VEGU

### L-006 — 2026-12-06 — El estado del reporte no reemplaza la lectura
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** el planner terminó con `STATUS: BLOCKED` aunque el plan estaba completo y solo faltaban decisiones del usuario, que según su regla de terminado era `STATUS: DONE`.
- **Lección:** el Manager lee el reporte completo y verifica los puntos en disco antes de tratar un `BLOCKED` como bloqueo real.
- **Por qué importa:** un `BLOCKED` mal leído devolvería al agente un trabajo que ya estaba bien, gastando una sesión.
- **Cómo aplicarla:** ante `BLOCKED`, separar "error del agente" de "decisión del usuario"; si se repite, ajustar la regla de terminado del planner en la retrospectiva de VS-001.
- **Estado:** Vigente
- **Relacionada con:** orchestrator-playbook §2 etapa 4a → VEGU

### L-007 — 2026-12-07 — Versiones del plan contra la plantilla del framework
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** el plan fijó `vitest@5.0.3` (versión verificada), pero `create-next-app@16.4.5` instala `@types/node@^20` y Vitest 5 pide `^22 || >=24`; `npm install` falló con ERESOLVE y hubo que decidir D-016 en medio de la preparación.
- **Lección:** verificar una versión no basta; hay que cruzar sus dependencias "peer" con lo que instala la plantilla o el proyecto existente.
- **Por qué importa:** el conflicto aparece justo cuando se instala y obliga a una decisión no planeada (o tienta a forzar con `--legacy-peer-deps`).
- **Cómo aplicarla:** el planner, en su tabla de librerías verificadas, anota las dependencias "peer" de cada versión fijada y las compara con la plantilla; el Manager nunca fuerza la instalación.
- **Estado:** Vigente
- **Relacionada con:** D-016, plan de VS-001 §2.3

### L-008 — 2026-12-07 — Preguntas nuevas de create-next-app
- **Categoría:** Herramienta
- **Etapa:** Construcción
- **Qué pasó:** la documentación de `create-next-app@16.4.5` mostró una pregunta que el plan no tenía ("agent feedback": que los agentes preparen comentarios anónimos para Next.js). La terminal del Manager no responde preguntas interactivas.
- **Lección:** revisar la referencia de la versión exacta antes de correr el comando y pasar todas las respuestas como opciones.
- **Por qué importa:** una pregunta sin responder bloquea el comando o toma un valor por defecto que nadie eligió.
- **Cómo aplicarla:** `npx create-next-app@<versión> web --ts --eslint --no-react-compiler --no-tailwind --src-dir --app --no-cache-components --import-alias "@/*" --no-agents-md --no-agent-feedback --use-npm --disable-git`.
- **Estado:** Vigente
- **Relacionada con:** L-005, D-016

### L-009 — 2026-12-07 — Prueba de humo con control (acierto)
- **Categoría:** Proceso y memoria
- **Etapa:** Construcción
- **Qué pasó:** en R-4 y R-5 cada prueba tuvo su control: sin permiso, el portapapeles falló con `NotAllowedError`; una 301 sin `no-store` sí salió de la caché (`fromDiskCache: true`). Con eso, los resultados buenos del caso real son creíbles.
- **Lección:** una prueba que solo dice "todo bien" no prueba nada si no se demuestra que sabe ver el caso malo.
- **Por qué importa:** evita confiar en pruebas que pasarían aunque el problema existiera.
- **Cómo aplicarla:** cada prueba de humo o experimento del Manager incluye su control y registra los dos resultados en `evidence/`.
- **Estado:** Vigente
- **Relacionada con:** PI-5, plan de VS-001 §9 (R-4, R-5) → VEGU
