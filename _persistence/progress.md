# Progreso del proyecto
**Última actualización:** 2026-12-10 · **Versión del producto:** 0.005.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario.

## Dónde estamos
- **Fase actual:** VS-002 "Entrar con código por correo" (slice 2 de 6) con **DoR cumplido y plan aprobado** (etapa 5). Sigue la etapa 6: rama y carpeta de la slice, y el lote 1 de 9. VS-001 en producción (`v0.005.000`).
- **Producción:** https://shortapp-bice.vercel.app (`/admin` con usuario y clave temporales hasta VS-002).
- **Producto:** ShortApp, acortador de enlaces personal en internet (panel privado, redirección pública). Roadmap de 6 slices en `_project/roadmap.md`.

## Última sesión (2026-12-10)
- **PR #4 fusionado** (`23b0c19`): `hookTimeout` de 60 s (D-032 reemplaza a D-027). Carpeta `../SHORTAPP-hook` y rama borradas.
- **Diseño de VS-002** (designer, trabajo B): F-003 y F-004 §5, maquetas en `_project/design/F-003` y `F-004`, piezas nuevas en `design-system.md`. Verificación 2a: 16/16 y 160 capturas sin desbordes. **Aprobado** (D-034); DT-017 ("Ya tengo un código") → VS-003. Commit `626760b`.
- **Plan de VS-002** (planner): `_project/slices/VS-002/plan.md`, 10 pasos en 9 lotes (1 y 6 Normal, el resto Alto). Verificación 4a: 16/16. **Aprobado** con las 10 recomendaciones (D-035), incluida la dependencia `resend` 6.43.1. Fichas en `reports/fichas-diseno.md` y `reports/fichas-plan.md`.
- Lecciones L-062 (clave de la app y de la prueba separadas) y L-063 (capturas de maqueta con ventana alta).

## En curso
- Nada abierto: sin paneles de agentes, sin ramas de trabajo.

## Próximos pasos (desde tasks.md)
1. **T-011:** crear `feature/VS-002-entrar-con-codigo` en `../SHORTAPP-VS-002` (`npm ci`, copiar `.env.local`), commit de DT-009 (regla de complejidad), tester A del lote 1 → commit en rojo → coder P-1 → cierre del lote (`git rm web/README.md`, DT-013) y push.
2. Lotes 2 y 3 (datos y lógica de pedir el código).
3. Antes del lote 4: cuenta de Resend del usuario, secretos `AUTH_HASH_SECRET` (uno por entorno), variables en Vercel Preview, prueba de humo H-1, instalar `resend` 6.43.1 con `npm audit` antes y después.
4. T-004 (propuesta VEGU) cuando convenga.

## Bloqueos / pendientes del usuario
- Crear la cuenta de Resend con su Gmail autorizado y una clave "Sending access" (antes del lote 4; no dictarla en el chat).
- Comprobar a mano en producción: acortar un enlace real en `/admin` y abrirlo en incógnito.
- Confirmar en la consola de Neon que la rama `preview/feature/VS-001-acortar-y-abrir` ya no está.
- La carpeta vacía `../SHORTAPP-VS-001-pending-tests` puede borrarse (pedir autorización).
- Bordes que esperan: BRK-U-3/4/5 → VS-003; BRK-C-1/4, REV-11, REV-12 → VS-005; los de VS-002 en `VS-002.md` §7. Deuda: DT-005 a DT-017.
