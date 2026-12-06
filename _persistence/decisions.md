# Decisiones del proyecto
**Última actualización:** 2026-12-06
**Último ID usado:** D-007

> **Reglas del archivo:**
> - Dos capas: (1) *Índice de decisiones vigentes*, una línea `D-XXX — decisión`, máx. ~30 líneas, se lee al inicio; (2) *Registro completo*, se consulta por demanda, siempre antes que el resto de la memoria fría.
> - Formato del registro: `### D-XXX — fecha — título` + `Decisión` · `Razón` · `Alternativas descartadas` · `Estado` (`Vigente` / `Reemplazada por D-YYY (fecha)`) · `Relacionada con`.
> - **Solo se agrega.** Única edición permitida: el campo `Estado`. Al reemplazar una decisión, sale del índice y entra la nueva.
> - **El agente propone durante la sesión y registra en el cierre lo no objetado, sin volver a preguntar.** Solo decisiones con impacto (alcance, modelo, metodología, herramientas, reglas de trabajo). Los IDs nunca se reutilizan.
> - Si el índice pasa de ~30 líneas, se resume agrupando decisiones del mismo tema en una línea.

## Índice de decisiones vigentes (memoria caliente — leer al inicio)
- D-001 — Repositorio en GitHub (`jdrodriguez1000/SHORTAPP`, público), rama `main`; cada cierre hace commit y push.
- D-002 — Los agentes se lanzan en paneles de Herdr.
- D-003 — VS-001 protege el panel con una clave temporal (autenticación básica, en variable de entorno); se retira en VS-002 con el código por correo.
- D-004 — Stack preferido (por confirmar al planear VS-001): React + TypeScript, Node.js + TypeScript, PostgreSQL, alojado en Vercel (subdominio gratuito).
- D-005 — La clave temporal de VS-001 (D-003) es autenticación básica con **usuario y clave**, los dos en variables de entorno.
- D-006 — El dispositivo principal es **siempre el portátil** (Windows, navegador) en todas las pantallas, incluida la redirección pública; el celular funciona sin desbordes desde 320 px.
- D-007 — Sistema de diseño = alternativa C "Grafito" (`_project/design-system.md` v1): modo claro y oscuro según el sistema, letra del sistema, trato de **usted**.

## Registro completo (memoria fría — consultar por demanda)

### D-001 — 2026-12-04 — Repositorio en GitHub, rama main
- **Decisión:** el proyecto vive en `https://github.com/jdrodriguez1000/SHORTAPP.git` (público), rama `main`; cada cierre de sesión hace commit y `git push origin main --tags`.
- **Razón:** el protocolo de cierre usa git como memoria ultrafría; el usuario dio el remoto.
- **Alternativas descartadas:** solo repositorio local (sin respaldo).
- **Estado:** Vigente
- **Relacionada con:** C-013 (por ser público, sin secretos)

### D-002 — 2026-12-04 — Agentes en Herdr
- **Decisión:** el Manager lanza los subagentes en paneles de Herdr, según `orchestrator-playbook`.
- **Razón:** Herdr ya está instalado y la sesión corre en él (`HERDR_ENV=1`); el usuario ve cada agente trabajar.
- **Alternativas descartadas:** abrir agentes a mano en otras terminales.
- **Estado:** Vigente
- **Relacionada con:** —

### D-003 — 2026-12-04 — Clave temporal en VS-001
- **Decisión:** se divide la walking skeleton: VS-001 (acortar y abrir) protege el panel con autenticación básica y una clave en variable de entorno; VS-002 trae el acceso por código de correo y retira la clave. C-011 queda flexibilizada solo durante VS-001; la redirección sigue pública (C-012).
- **Razón:** la VS-001 con acceso por correo + toda la instalación pasaba de 10 pasos; el panel no puede quedar abierto en internet.
- **Alternativas descartadas:** VS-001 con todo (demasiado grande); panel sin protección (rompe C-012); protección de despliegue de Vercel (bloquearía también la redirección pública).
- **Estado:** Vigente
- **Relacionada con:** C-011, C-012, C-013, roadmap VS-001 y VS-002

### D-004 — 2026-12-04 — Stack preferido (por confirmar)
- **Decisión:** preferencia del usuario: frontend React + TypeScript, backend Node.js + TypeScript, base de datos PostgreSQL, alojamiento en Vercel con subdominio gratuito. Se confirma o ajusta (con documentación vigente y planes gratuitos) al planear VS-001; ahí se llenan los `COMPLETAR AL DECIDIR:`.
- **Razón:** el usuario conoce o quiere aprender ese stack y ya usa Vercel.
- **Alternativas descartadas:** app local en el PC (no permite compartir enlaces ni abrirlos en el celular).
- **Estado:** Vigente
- **Relacionada con:** D-001, C-013

### D-005 — 2026-12-06 — Usuario y clave temporales en el entorno
- **Decisión:** la protección temporal del panel en VS-001 (D-003) usa autenticación básica con usuario y clave; ambos valores viven solo en las variables de entorno.
- **Razón:** la autenticación básica pide los dos datos; tenerlos fuera del código cumple C-013 en un repositorio público.
- **Alternativas descartadas:** usuario fijo escrito en el código (queda visible en el repositorio).
- **Estado:** Vigente
- **Relacionada con:** D-003, C-012, C-013, F-001

### D-006 — 2026-12-06 — Portátil como dispositivo principal
- **Decisión:** toda pantalla se diseña y se construye primero para el portátil (navegador en Windows); el celular es secundario y debe funcionar sin desbordes desde 320 px. Aplica también a la página pública "Enlace no encontrado".
- **Razón:** el usuario usa el panel sobre todo en el portátil (Fase 0) y lo confirmó al diseñar VS-001.
- **Alternativas descartadas:** celular primero (lo había escrito el architect en F-001 §5 y se corrigió).
- **Estado:** Vigente
- **Relacionada con:** D-007, `_project/design-system.md`

### D-007 — 2026-12-06 — Sistema de diseño "Grafito"
- **Decisión:** el sistema de diseño es la alternativa C "Grafito" tal cual: blanco, negro y grises; color solo para estados y foco; modo claro y oscuro según el sistema operativo (sin interruptor propio); letra del sistema y de ancho fijo para la dirección corta; la app trata al usuario de usted.
- **Razón:** el usuario pidió "sobria pero elegante", con claro y oscuro, y eligió entre tres maquetas concretas (A Azul tinta, B Piedra y petróleo, C Grafito).
- **Alternativas descartadas:** A (menos elegante), B (botón cercano al verde de éxito); letra descargada (agrega una descarga); trato de tú.
- **Estado:** Vigente
- **Relacionada con:** D-006, `_project/design-system.md`, `_project/design/sistema/`
