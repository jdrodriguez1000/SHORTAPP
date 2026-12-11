# Registro de cambios (CHANGELOG)

Versionado `X.YYY.ZZZ`: **X** mayor (cambio que rompe lo anterior: plataforma o metodología) · **YYY** menor (funcionalidad nueva compatible) · **ZZZ** parche (correcciones y ajustes). Al subir un número, los de la derecha vuelven a cero. `0.YYY.ZZZ` = en construcción; `1.000.000` = primera versión de uso real: VS-001 a VS-006 terminadas y en producción.
Solo versionan los cambios al producto (catálogo, reglas o app); los cambios a la memoria del agente no. Cada versión lleva etiqueta git `vX.YYY.ZZZ`. Lo más reciente va arriba.

## [0.006.000] — 2026-12-11
### Agregado
- **VS-002 "Entrar con código por correo" en producción**: el panel `/admin` pide un código de 6 números que llega al Gmail del dueño (Resend), válido 10 minutos y de un solo uso; sesión de 7 días en una cookie `HttpOnly`; bloqueo de 15 minutos tras 5 códigos equivocados; límite de envíos (1 por minuto, 10 por hora, 20 por día); solo vale el último código pedido.
- Pruebas contra PostgreSQL real (grupo `pg`) en la CI, para lo que solo se ve con peticiones a la vez.
### Quitado
- La clave temporal de VS-001 (usuario y clave del navegador) y la página "Acceso restringido".
### Corregido (antes de publicar)
- Con peticiones a la vez se saltaban el bloqueo, el límite de envíos y "solo el último código": ahora pasan de a una por un candado de la base (P-11).

## [0.005.000] — 2026-12-09
### Agregado
- **VS-001 "Acortar y abrir un enlace" en producción** (https://shortapp-bice.vercel.app): panel `/admin` protegido con usuario y clave temporales; acortar una dirección larga con su descripción y copiar la dirección corta; la dirección corta abre la larga para cualquiera (redirección temporal); aviso de dirección repetida; páginas "Enlace no encontrado", "No se pudo abrir el enlace" y "Acceso restringido".
- Base de datos PostgreSQL (Neon) con la tabla `links`; CI en GitHub Actions; encabezados de seguridad contra marcos en todas las respuestas.

## [0.004.000] — 2026-12-06
### Agregado
- Plan de trabajo de VS-001 aprobado (`_project/slices/VS-001/plan.md`): 10 pasos en 8 lotes, contratos del servidor y textos exactos.
- Stack confirmado (D-008 a D-015): Next.js 16 + TypeScript en `web/`, PostgreSQL en Neon con Drizzle, Vitest + PGlite, Playwright, GitHub Actions, CSS propio; alojamiento en Vercel.

## [0.003.000] — 2026-12-06
### Agregado
- Definición de VS-001 "Acortar y abrir un enlace": features F-001 y F-002, 18 criterios, 57 casos de prueba y esbozo de 10 pasos.
- Sistema de diseño v1 "Grafito" (`_project/design-system.md`): claro y oscuro, portátil primero, trato de usted; maquetas de F-001 y F-002.
- Regla C-018: la redirección es temporal (el navegador no la guarda para siempre).
### Cambiado
- C-001, C-004 y C-015 precisadas: limpieza de espacios, tabuladores y saltos de línea en los extremos; dirección con espacios en medio inválida; máximos contados después de limpiar; barra final ignorada también antes de parámetros.

## [0.002.000] — 2026-12-04
### Agregado
- Definición del producto (Fase 0): identidad, glosario, reglas del dominio (C-001 a C-017), valores (A-001 a A-009), casos borde y roadmap de 6 slices.

## [0.001.000] — 2026-11-25
### Agregado
- Proyecto creado desde VEGU 2.0.
