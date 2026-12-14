# Progreso del proyecto
**Última actualización:** 2026-12-14 · **Versión del producto:** 0.006.000

> **Reglas del archivo:** gerencial, no acumulativo: se **reemplaza** en cada cierre (historial en git). Máx. **50 líneas**. Estructura fija: Última actualización · Dónde estamos · Última sesión · En curso · Próximos pasos (desde `tasks.md`) · Bloqueos / pendientes del usuario · Por registrar (PV-P2, D-043: lo propuesto que espera al cierre completo).

## Dónde estamos
- **Fase actual:** VS-003 "Ver mis enlaces" (slice 3 de 6) **en construcción: lotes 1 y 2 de 6 terminados** (P-1 a P-3). VS-001 y VS-002 en producción (`v0.006.000`).
- **Producción:** https://shortapp-bice.vercel.app — sin cambios en esta sesión.
- **Carpetas:** la principal (`main`) y `../SHORTAPP-VS-003` (rama `feature/VS-003-ver-mis-enlaces`, subida, último commit de código `685419f`). Sin paneles de agentes.

## Última sesión (2026-12-14, la tercera del día; checkpoint, sin cierre completo)
- **Lote 1 (P-1, P-2):** `GET /api/links?page=N` y `formatDate`. 102 líneas (~115). CI verde en `7ef2dcf`.
- **H-1 pasó** (`evidence/H-1.md`): "Atrás" conserva lo escrito, (a) y (b) 5 de 5, control 5 de 5; repetida por el Manager. Sin `layout.tsx`.
- **Lote 2 (P-3):** el panel muestra "Mis enlaces" con cargando, vacío, falla y 401 → entrada; `/admin` con `no-store`. 163 líneas (~175). Tester 23 E2E (rojo 21+4 y `LIST-3` en rojo contra la app compilada, verificados por el Manager); coder: `npm test` 730/730 (1.ª corrida 6 de 39 archivos cortados, T-020; 2.ª en verde), E2E de cierre 112/112. CI verde en `b5e494d`: 730 · 19 pg · 247 E2E · 309 omitidas (269 + 40 capturas). 40 capturas en `evidence/capturas/lote-2/`; designer C: 0 bloqueantes.

## En curso
- **T-022** (construcción de VS-003), entre el lote 2 y el lote 3.

## Próximos pasos (desde tasks.md)
1. **Lote 3** (abajo). Decisiones del designer ya tomadas: M-1 → DT-040, P-1 → DT-041 (el usuario eligió Deuda), P-2 → recorrido a mano del lote 6.
2. **Lote 3 (P-4 y P-5):** tester (incluye `expireTestSession`, §5.9) → coder → capturas de los estados 2, 3, 4, 6, 8, 10 y 12 → designer.
3. Lote 4 (P-6, P-7) puede prepararse en paralelo con el 3 (plan §4.1), solo si el usuario lo pide.
4. Al cerrar VS-003: T-023 y T-024, antes de VS-004. T-004 y T-020, cuando haya un hueco.

## Bloqueos / pendientes del usuario
- Comprobar que `RESEND_API_KEY` esté en `web/.env.local` si quiere recibir el código por correo en la app local (sin verificar; las pruebas no la necesitan).
- En el lote 6: recorrido a mano en portátil y celular; confirmar que "Atrás" no muestra los enlaces tras cerrar sesión, y que la dirección corta de producción cabe bien a 1024, 640 y 320 px (P-2 del designer).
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
- **T-020 (Fallo repetido):** en el lote 2, `npm test` cortó 6 de 39 archivos ("Hook timed out") en la 1.ª corrida y pasó en la 2.ª. Segundo aviso desde T-018: la propuesta del debugger sigue pendiente del usuario.
- **Lección (Herramienta):** con poca memoria, el sistema detiene las esperas en segundo plano del Manager (pasó en el lote 2); el usuario avisa con "revisa".
- **Fichas del designer, lote 2** (decididas el 2026-12-14: M-1 y P-1 a deuda DT-040 y DT-041; P-2 al recorrido del lote 6): M-1 "Cargando…" sin `aria-busy` para lector de pantalla: impacto Bajo, probabilidad Baja, costo Bajo, urgencia no → **Deuda** (disparador: revisión de accesibilidad o usuario con lector), regla 5. P-1 las 8 capturas del estado 11 muestran códigos distintos en la 2.ª fila (contador del apoyo): impacto Bajo (evidencia), probabilidad Alta, costo Bajo (solo pruebas), urgencia no → **Ahora, solo si sale con el tester del lote 3; si no, Deuda**. P-2 las capturas usan `localhost` (27 caracteres), no la dirección de producción (39): no es defecto → **Descartar**, y se agrega al recorrido a mano del lote 6 (dirección corta a 1024, 640 y 320 px).
