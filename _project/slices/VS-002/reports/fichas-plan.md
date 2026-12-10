# VS-002 — Fichas de evaluación del plan (etapa 4a)
**Fecha:** 2026-12-10 · **Manager** · Preguntas del planner (`reports/planner.md`). Decisión del usuario: 2026-12-10, aprobó el plan con estos veredictos.

| Cambio | Impacto | Probabilidad | Costo y riesgo | Urgencia | Veredicto | Regla |
|---|---|---|---|---|---|---|
| Q1: `RESEND_READ_API_KEY` (permiso total) solo en el portátil para leer el código en P-10 | Medio: sin ella P-10 no es automática | Alta (cada corrida publicada) | Bajo | No | Ahora | 4 |
| Q2: `AUTH_HASH_SECRET` distinto por entorno | Alto: una sesión de producción serviría en una previsualización copiada (D-020) | Baja | Bajo | No | Ahora | 4 |
| Q3: DT-005 y DT-015 en P-8 (~12 líneas) | Medio: 500 sin control si falta `DATABASE_URL` | Baja | Bajo | Sí (P-8 es su disparador) | Ahora | 5 + urgencia |
| Q4: DT-009 (complejidad en ESLint) en commit aparte del Manager antes del lote 1 | Bajo (proceso) | — | Bajo | Sí (asignada a VS-002) | Ahora | 5 + urgencia |
| Q5: quitar `ADMIN_USER`/`ADMIN_KEY` de Production después de fusionar | — (orden de pasos, no defecto) | — | — | — | Aceptado como está | 1 |
| Q6: fallar cerrado si la base falla en `/admin` | — (comportamiento propuesto) | — | — | — | Aceptado | 1 |
| Q7: cookie `SameSite=Lax` | — (comportamiento propuesto) | — | — | — | Aceptado | 1 |
| Q8: con varios límites, el más largo primero | Bajo | Baja | — | No | Aceptado; borde que espera | 5 |
| Q9: `dueno@gmail.`/`dueno@.com` válidos; forma inválida durante el bloqueo | Bajo: no abren nada | Baja | — | No | Bordes que esperan (VS-002.md §7) | 5 |
| Q10: dependencia `resend` | Alto: sin ella no sale el correo (P-4) | Alta | Medio (dependencia, riesgo Alto 6) | No | Ahora: 6.43.1 (npm, 2026-12-10), auditoría antes y después | 3 |

**Verificación 4a:** 16 de 16 puntos confirmados contra `plan.md` en disco: pasos = esbozo; 51 TC (25 + 26) trazados; archivos a modificar existen y los nuevos no; textos de §6 idénticos a F-003/F-004 §5; lecciones citadas existen; DT-016 nombra los 4 archivos con `20_000`. Diferencia: npm muestra `resend` 6.43.1 (el plan citaba 6.41.0 de Context7 y prevé tomar la 6.x más nueva).
