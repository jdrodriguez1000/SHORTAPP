---
name: project-context
description: Shared context of this project — product summary, domain glossary with its code names, technical rules, agent flow and where each piece of information lives. Preloaded by every agent of the project.
---

# Contexto del proyecto

> Este skill es un **mapa, no una copia**: dice qué es cada cosa y **dónde** está. Los valores que cambian (supuestos, catálogo, restricciones) se leen siempre en su archivo, nunca de aquí.
> Molde de VEGU 2.0: se llena en la Fase 0 (T-001) y se amplía con cada slice (el glosario crece cuando aparece un término nuevo). Lo marcado `COMPLETAR AL DECIDIR:` es del stack: se llena cuando el Manager decide esa pieza (D-XXX), no antes.

## 1. El producto
- **Qué es:** app web publicada en internet con dos partes: un **panel** privado (crear, buscar, editar, inhabilitar y restaurar enlaces) y la **redirección** pública de cada enlace corto. Se usa sobre todo en el portátil (Windows) y a veces en el celular.
- **Para quién:** un **único usuario**, el dueño, en Colombia, en español. Las personas a quienes él les comparte un enlace corto solo lo abren; no entran al panel.
- **Problema que resuelve:** las direcciones web largas son incómodas de guardar, encontrar y compartir; ShortApp las acorta, las guarda con una descripción y permite encontrarlas, abrirlas o copiarlas en segundos.
- **Qué no hará:** varios usuarios o registro de cuentas; códigos cortos personalizados; editar la dirección corta; borrar enlaces definitivamente; estadísticas de clics; etiquetas o categorías; códigos QR; importar favoritos; app móvil nativa; respaldos o exportación (por ahora); historial de cambios (solo fecha de creación y de última modificación).
- Se construye por **vertical slices**, en el orden de `_project/roadmap.md` y con sus **reglas de tamaño y valor**.
- Si el usuario **aprende mientras se construye** (perfil en `AGENTS.md`), todo lo que entregues debe poder explicarse en lenguaje sencillo.

## 2. Glosario del dominio (término → nombre en código)
Usa **siempre** estos nombres en código, tablas, rutas y pruebas. Si necesitas un término que no está aquí, **no lo inventes**: proponlo en tu reporte.

| Término (pantalla) | En código | Significado |
|---|---|---|
| Enlace | `link` | Registro con dirección larga, código corto y descripción; tabla `links` |
| Dirección larga | `longUrl` | Dirección web original (`http`/`https`); editable y única entre todos los enlaces |
| Código corto | `shortCode` | Identificador aleatorio que genera la app; nunca se edita ni se reutiliza |
| Dirección normalizada | `normalizedUrl` | Versión de la dirección larga con la que se compara para no repetirla (C-015); columna `normalized_url` con índice único; no se muestra en pantalla |
| Dirección corta | `shortUrl` | Dominio de la app + `/` + código corto; se calcula, no se guarda aparte |
| Descripción | `description` | Texto corto obligatorio para encontrar el enlace; editable |
| Activo / Inhabilitado | `isActive` | Estado del enlace; inhabilitar no borra, oculta del listado y la redirección muestra "Enlace inhabilitado" |
| Inhabilitar / Restaurar | `disableLink` / `restoreLink` | Cambiar el estado de un enlace |
| Fecha de creación / de última modificación | `createdAt` / `updatedAt` | Se guardan en UTC y se muestran en hora de Bogotá |
| Panel | `admin` | Parte privada de la app, solo para el dueño con sesión iniciada |
| Redirección | `redirect` | Parte pública: abrir la dirección corta lleva a la dirección larga |
| Enlace no encontrado | `notFound` | Página pública para un código sin enlace (C-007); no redirige |
| Usuario y clave temporales | `adminUser` / `adminKey` | Protección del panel solo en VS-001 (D-003, D-005); en variables de entorno; se retiran en VS-002 |
| Código de acceso | `accessCode` | Código de un solo uso enviado por correo para iniciar sesión |
| Correo autorizado | `authorizedEmail` | El único correo que puede pedir códigos de acceso; se configura como variable de entorno |
| Sesión | `session` | Acceso al panel después de validar el código de acceso; vence sola |
| Cerrar sesión | `signOut` | Terminar la sesión del navegador donde se pulsa; las demás siguen (VS-003) |
| Listado | `linkList` | "Mis enlaces": los enlaces activos en el panel, del más reciente al más antiguo (VS-003) |
| Página del listado | `page` | Grupo de hasta 10 enlaces del listado (A-004) |

**Sin catálogo:** el producto no tiene datos maestros; los enlaces los crea el usuario.

## 3. Reglas técnicas (duras, en `_persistence/constraints.md` → Técnicas)
- **Idioma del código:** inglés en el código (archivos, variables, tablas, rutas, pruebas); español de Colombia solo en el texto que ve el usuario.
- **Stack:** TypeScript con **Next.js 16.4.5** (React y servidor Node.js en un solo proyecto, App Router; D-008); **PostgreSQL en Neon Free** con ramas `main` (producción), `preview` y `dev`, acceso con **Drizzle ORM + drizzle-kit** y el controlador `pg`; migraciones automáticas en cada despliegue con `vercel-build` (D-009); autenticación: **usuario y clave temporales** por autenticación básica en VS-001 (D-003, D-005), código por correo desde VS-002; estilos: **CSS propio** en `web/public/styles.css` con los tokens de "Grafito", sin librería (D-011); alojamiento en **Vercel** (Root Directory `web`); repositorio en GitHub (D-001). **Carpeta del proyecto:** `web/`. **Código de la app:** `web/src/` + `web/public/styles.css`. Pruebas de aceptación del tester: `web/tests/acceptance/` (`integration/` y `e2e/`).
- **Pruebas:** **Vitest 5** + **PGlite** (PostgreSQL en memoria, con las mismas migraciones) para unitarias e integración; **Playwright 1.64** para E2E en un solo dispositivo, Chromium de escritorio 1366 × 768; CI en **GitHub Actions** con PostgreSQL 17 (D-010). Comandos, todos dentro de `web/`: revisión estática `npm run lint` y `npm run typecheck` · unitarias e integración `npm test` (un archivo: `npx vitest run <ruta>`) · E2E `npm run test:e2e` (un archivo: `npx playwright test <ruta>`) · migración nueva `npx drizzle-kit generate --name=<etiqueta>` · aplicar migraciones `npm run db:migrate` · servidor local `npm run dev`. Están copiados en las guardas del coder y del tester (`.claude/agents/`). Las dependencias nuevas las decide el usuario y las instala el Manager; el coder solo corre `npm ci` (D-015).
- Reglas duras del dominio y técnicas: en `_persistence/constraints.md` (dirección larga única y válida, código corto inmutable, sin borrado, un solo correo autorizado, fechas en UTC, secretos fuera del código).
- Antes de usar una librería, verifica su **documentación vigente**, sin datos sensibles en la consulta.

## 4. Flujo de agentes
architect → designer → **aprobación del usuario** → planner → **aprobación** → coder (TDD) → tester → breaker-user ∥ breaker-code (el Manager clasifica sus hallazgos) → reviewer ∥ security (+ revisión visual del designer) → verificación del Manager → aceptación del usuario → producción. A pedido, con aprobación del usuario: **debugger** para un fallo sin causa clara.
- Qué revisiones corren en cada entrega lo decide su **nivel de riesgo** (`.claude/rules/risk-levels.md`). Los agentes que este proyecto no usa se quitan de este flujo en la Fase 0: Todos se usan (el proyecto tiene pantallas).
- El **Manager** (sesión principal) es el único que escribe en `_persistence/` y registra decisiones, lecciones y deuda técnica.
- Cada agente escribe **solo en su zona**; los hooks de `.claude/hooks/` lo hacen cumplir.
- Cada entrega termina en `_project/slices/VS-XXX/reports/<agent>.md` con `STATUS: DONE` o `STATUS: BLOCKED — <qué necesita>`.
- **El agente propone, el usuario confirma.** Si falta algo, te detienes y lo informas; no inventas.

## 5. Dónde está cada cosa
| Necesito… | Archivo |
|---|---|
| Reglas generales del proyecto | `AGENTS.md` |
| Principios de ingeniería y nivel de riesgo | `.claude/rules/` |
| Qué se decidió y por qué | `_persistence/decisions.md` (índice primero) |
| Valores del dominio | `_persistence/assumptions.md` |
| Reglas que no se pueden violar | `_persistence/constraints.md` (por tema) |
| Errores y aciertos previos | `_persistence/lessons.md` (por categoría) |
| Orden de las slices | `_project/roadmap.md` |
| Plantilla de feature, DoR y DoD | `_project/templates/feature.md` |
| Definición de una slice y sus features | `_project/slices/VS-XXX.md`, `_project/features/F-XXX.md` |
| Plan de una slice | `_project/slices/VS-XXX/plan.md` |
| Sistema de diseño y bocetos | `_project/design-system.md`, `_project/design/` |
| Deuda técnica | `_project/tech-debt.md` |

> Algunos archivos aún no existen (se crean con su slice). Si falta uno que necesitas, informa y continúa; no lo inventes.
