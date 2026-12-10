# VS-002 · Lote 4 (P-4) — lo que solo confirma el dispositivo

**Fecha:** 2026-12-10 · **Dispositivo:** el portátil del usuario (D-006) · **Previsualización:** `https://shortapp-rnx75qz54-jdrodriguez1000-8207s-projects.vercel.app/login` · **Commit:** `9a4eca7` (CI 48604458986 en verde: unitarias 424/424, E2E 135 pasadas y 181 omitidas, que son las capturas)

| # | Qué hizo el usuario | Esperado | Respuesta del usuario |
|---|---|---|---|
| 1 | Escribió su Gmail autorizado y pulsó **Enviar código** | "Enviando…" y luego el aviso gris con el sobre y el mensaje neutro | ✓ "Sí" |
| 2 | Abrió su Gmail | 1 correo de **ShortApp**, asunto "Su código de acceso a ShortApp", con el código en su propia línea | ✓ "Sí a todo". Llegó a **Recibidos** (no a Spam ni a Promociones) |
| 3 | Recargó y, pasado al menos 1 minuto, pidió un código con un correo inventado | El mismo aviso gris | ✓ "Sí sale el mismo mensaje gris" |
| 4 | Revisó su Gmail unos minutos después | No llega ningún correo nuevo | ✓ "No llega ningún correo nuevo" |

- Sin foto del correo: el usuario respondió por texto. El código no se compartió en el chat.
- Pendiente: revisar en el panel de Resend que salió **1 solo** correo (plan P-4, TC-076). La clave de la app solo puede enviar, no leer el registro.
- "Selección con un toque" del código (F-003 §5.7) no se preguntó en esta pasada: queda para la prueba de P-6/P-8, cuando el código se escribe en la pantalla.
