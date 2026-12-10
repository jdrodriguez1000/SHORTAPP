# VS-002 — Fichas de evaluación del diseño (etapa 2a)
**Fecha:** 2026-12-10 · **Manager** · Propuestas del designer (trabajo B, F-003 y F-004). Decisión del usuario: 2026-12-10, aprobó el diseño con estos veredictos.

| Cambio | Impacto | Probabilidad | Costo y riesgo | Urgencia | Veredicto | Regla |
|---|---|---|---|---|---|---|
| P1: mensaje neutro "Si no lo ve en la bandeja de entrada, revise Spam y Promociones." | Medio: el remitente de prueba de Resend puede caer en Spam | Alta | Bajo (texto) | No | Ahora | 4 |
| P2: aviso del máximo diario "…Podrá pedir otro desde las 19:00, hora de Colombia." | Medio: "hoy" confunde (el día cambia a las 19:00) | Baja | Bajo (texto, ya en el diseño) | No | Ahora, sale con P1 | 5 + atajo |
| P3: enlace "Ya tengo un código" en el paso 1 | Medio: pedir otro código tras recargar o "Cambiar correo" | Media | Medio (comportamiento nuevo) | No | Deuda → DT-017, VS-003 | 5 |
| P4: código en el asunto del correo | — (propuesta de no hacerlo) | — | — | — | Descartar: queda fuera del asunto | 1 |
| P5: cabecera sin "Panel" en la entrada | — (comportamiento propuesto) | — | — | — | Descartar: se deja así | 1 |
| Campo del correo `type="text"` + `inputmode="email"` | Alto: `type="email"` deja pasar dominios con tilde, contra CA-22 | Baja | Bajo | No | Ahora | 4 |
| Mensaje neutro como `Alert` `info` (sin verde) | Alto: el verde afirmaría un envío que la app no puede afirmar (D-033) | Alta | Bajo | No | Ahora | 3 |

**Verificación 2a:** 16 de 16 puntos confirmados contra disco; 160 capturas (1366, 1024, 640 y 320 px, claro y oscuro) sin desbordes horizontales ni errores de JavaScript, tomadas con Chromium (Playwright 1.64.1) fuera del repositorio.
