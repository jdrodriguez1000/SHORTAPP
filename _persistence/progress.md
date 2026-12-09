# Progreso del proyecto
**Última actualización:** 2026-12-09 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** VS-001 "Acortar y abrir un enlace" terminada y en producción (slice 1 de 6, `v0.005.000`). Sigue **VS-002 "Entrar con código por correo"** (por definir; análisis previo hecho).
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-09, tercera)
- **T-008 terminada:** retrospectiva de VS-001 aplicada a architect, designer y planner (D-029), ficha `change-triage` en `VS-001/reports/clasificacion-9c.md`, nivel Bajo aprobado; PR #2 fusionado (`8a2269d`), CI en verde. Ruta: se comprueban en VS-002 y, con evidencia, van a VEGU.
- **Análisis de VS-002** (en el chat, sin documento): reglas C-011, C-012, C-016 y A-005 a A-008 ya decididas. Abiertas para architect/planner: (1) servicio de envío de correo (dependencia nueva, decide el usuario; revisar documentación y plan gratuito, p. ej. Resend o SMTP de Gmail); (2) mensaje igual para correo no autorizado (no revelar cuál es el autorizado); (3) T-005, copias de datos en previsualizaciones; (4) de quién cuentan los 5 intentos de A-008 (propuesta: en total). Riesgo esperado: Alto. Pone a prueba los 3 cambios de D-029 (correo con mayúsculas/espacios, correo largo, contratos de rutas nuevas).
- Sesión cortada por límite de tokens del usuario.

## En curso
- Nada en construcción.

## Próximos pasos (desde tasks.md)
1. **T-007:** lanzar el debugger de los tiempos de PGlite (45 min) sobre `main`; pedir la aprobación del usuario antes (leer `orchestrator-playbook`).
2. **VS-002:** lanzar al architect con la fila del roadmap, el análisis de arriba y T-005 como pregunta abierta.
3. T-004 (propuesta VEGU) cuando convenga.

## Bloqueos / pendientes del usuario
- Comprobar a mano en producción: acortar un enlace real en `/admin` y abrir su dirección corta en incógnito.
- Confirmar en la consola de Neon que la rama `preview/feature/VS-001-acortar-y-abrir` ya no está.
- La carpeta vacía `../SHORTAPP-VS-001-pending-tests` puede borrarse (pedir autorización).
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005. Deuda: DT-005 a DT-015.
