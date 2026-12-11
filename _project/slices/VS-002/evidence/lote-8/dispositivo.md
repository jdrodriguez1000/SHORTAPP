# VS-002 · Lote 8 (P-8) — lo que solo confirma el dispositivo

**Fecha:** 2026-12-11 · **Dispositivo:** el portátil del usuario (D-006) · **Previsualización:** `https://shortapp-git-feature-vs-0-d0089e-jdrodriguez1000-8207s-projects.vercel.app` · **Commit de código:** `35b3d4d` (CI 48797554275 en verde: unitarias 567, E2E 203 + 261 omitidas de capturas); la rama estaba en `25aaae5` (después de `35b3d4d` solo documentos)

| # | Qué hizo el usuario | Esperado | Respuesta del usuario |
|---|---|---|---|
| 1 | Abrió `/admin` | Pantalla "Entrar al panel", pestaña "Entrar al panel · ShortApp" | ✓ |
| 2 | Escribió su Gmail y pulsó **Enviar código** | "Enviando…", aviso gris neutro, campo "Código de acceso" y "Cambiar correo" | ✓ |
| 3 | Abrió su Gmail | Correo de ShortApp, asunto "Su código de acceso a ShortApp", código en el cuerpo | ✓ |
| 4 | (Opcional) Código equivocado `000000` | Error rojo de `INVALID_CODE` (texto exacto de §6.2) | ✓ (sin detalle de si lo hizo) |
| 5 | Escribió el código correcto y pulsó **Entrar** | "Entrando…" y el panel "Acortar un enlace" | ✓ |
| 6 | Acortó un enlace | "Enlace creado" con la dirección corta y "Copiar" | ✓ |
| 7 | Pulsó **Copiar** | "Dirección corta copiada." | ✓ |
| 8 | Abrió la dirección corta en incógnito | Llega a la dirección larga, sin pedir código | ✓ |
| 9 | Pestaña nueva, `/admin` en la ventana normal | Entra directo al panel (sesión de 7 días) | ✓ |
| 10 | `/admin` en incógnito | Pide el correo | ✓ |

- Respuesta del usuario en una sola frase: "ya verifiqué y funcionó correctamente". Sin fotos; el código no se compartió en el chat.
