# VS-002 · Lote 9 (P-9, P-10) — lo que solo confirma el dispositivo

**Fecha:** 2026-12-11 · **Previsualización:** `https://shortapp-git-feature-vs-0-d0089e-jdrodriguez1000-8207s-projects.vercel.app` · **Commit publicado:** `27dc9cf` (código igual a `d6bece3`; CI 48827522242 de `c897c2e` en verde)

| # | Dispositivo | Qué hizo el usuario | Esperado | Respuesta del usuario |
|---|---|---|---|---|
| 2a | Celular | Tocó "Correo" | Teclado con `@`, sin mayúscula inicial ni autocorrección | ✓ "muy bien" |
| 2b | Celular | Abrió el correo en Gmail | El código se selecciona con un toque | ✓ |
| 2c | Celular | Tocó "Código de acceso" | Teclado numérico | ✓ |
| 2d | Celular | Escribió el código y entró | Panel "Acortar un enlace", sin barra horizontal | ✓ |
| 3a | Portátil, incógnito | Pidió un código | Aviso gris neutro | ✓ |
| 3b | Portátil, incógnito | `000000` → Entrar, 4 veces | Error rojo de `INVALID_CODE` | ✓ |
| 3c | Portátil, incógnito | 5.º `000000` | Aviso amarillo de bloqueo; campo sin borde rojo | ✓ |
| 3d | Portátil, incógnito | El código correcto durante el bloqueo | El mismo aviso amarillo | ✓ |
| 3e | Portátil, incógnito | Pasados 15 min: "Cambiar correo", código nuevo | Entra al panel | ✓ "lo realicé y funcionó" |

- Respuestas por texto, sin fotos; el código no se compartió en el chat.
- No preguntado aparte: "Atrás" después de entrar en la versión publicada (sospecha del breaker-user, ronda 1).
