# Progreso del proyecto
**Última actualización:** 2026-12-14 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-003 "Ver mis enlaces" (slice 3 de 6) **en construcción: lote 1 de 6 terminado** (P-1 y P-2). VS-001 y VS-002 en producción (`v0.006.000`).
- **Producción:** https://shortapp-bice.vercel.app — sin cambios en esta sesión.
- **Carpetas:** la principal (`main`) y `../SHORTAPP-VS-003` (rama `feature/VS-003-ver-mis-enlaces`, subida a GitHub, último commit `7ef2dcf`). Sin paneles de agentes.

## Última sesión (2026-12-14, la tercera del día; checkpoint, sin cierre completo)
- **Lote 1 de VS-003:** `GET /api/links?page=N` entrega los enlaces activos de a 10, solo con sesión, y `formatDate` da la fecha en hora de Bogotá. 102 líneas (estimación ~115).
- **Pruebas:** tester 107 casos (rojo confirmado por el Manager, `892cda7`); cierre del coder `npm test` 730/730, E2E del lote 14/14 y `shorten.spec.ts` 36/36.
- **CI:** verde en `ab36804` (730 unitarias, 19 pg, 224 E2E, 269 omitidas = las mismas de `main`). Después solo hubo un ajuste de pruebas del coder (una base por grupo, IDs de TC) y documentos.

## En curso
- **T-022** (construcción de VS-003), entre el lote 1 y el lote 2.

## Próximos pasos (desde tasks.md)
1. **Confirmar la CI de `7ef2dcf`** en verde: `gh run list --branch feature/VS-003-ver-mis-enlaces`. El lote 2 no arranca con ella en rojo.
2. **Prueba de humo H-1 del Manager** (plan §9, R-1), todavía sin hacer: "Atrás" conserva lo escrito. Si falla, se usa la salida del plan (`admin/layout.tsx`) y se anota ahí.
3. **Lote 2 (P-3):** tester (pruebas, capturas y ajustes de §5.9) → rojo de control de `LIST-3` contra la app compilada (Manager) → coder → capturas → designer.
4. Al cerrar VS-003: T-023 y T-024, antes de VS-004. T-004 y T-020, cuando haya un hueco.

## Bloqueos / pendientes del usuario
- Comprobar que `RESEND_API_KEY` esté en `web/.env.local` si quiere recibir el código por correo en la app local (sin verificar; las pruebas no la necesitan).
- En el lote 6: recorrido a mano en portátil y celular; confirmar que "Atrás" no muestra los enlaces tras cerrar sesión.
- Las pruebas de pantalla cierran la sesión abierta en la app local.
- Opcional: borrar en Resend la clave "Full access" (`RESEND_READ_API_KEY`).
- Comprobar que Neon borró las ramas `preview/` de VS-002 y de `chore/T-021-guardas`, si se crearon.
- Sin decidir: "Atrás" después de **entrar** en la versión publicada; lanzar el debugger (T-020); cuándo llevar `para-vegu.md` a VEGU (recomendación: al cerrar VS-003).

## Por registrar (PV-P2)
- **Tarea:** T-022 pasa a `In Progress`.
- **Lección (Herramienta):** a `web/.env.local` de la carpeta principal le faltaban `AUTH_HASH_SECRET` y `AUTHORIZED_EMAIL` y 9 E2E no corrían; causa probable, sin confirmar: solo estaban en la carpeta borrada de VS-002. Antes de borrar la carpeta de una slice, comprobar que la principal tiene todas las variables de `.env.example`. El usuario agregó las dos (secreto nuevo en el portátil: SEC-2 atendida ahí).
- **Lección (Herramienta):** el Manager no puede copiar `.env.local` (permiso denegado): lo corre el usuario con `!`. Ajustar playbook §8 y plan §2.4 → candidata a T-024.
- **Lección (Pruebas):** "la base falla" en una prueba unitaria se simula con un objeto que lanza el error, no con otra base en memoria (pasó de 5 s).
- **Lección (Pruebas):** el plan citaba L-064 y L-069 y el coder igual creó una base por caso: evaluar un punto en su lista (retrospectiva de VS-003).
- **Propuesta del tester:** un lugar fijo, ignorado por git, para sus archivos temporales, porque no puede borrarlos → evaluar con ficha en T-024.
