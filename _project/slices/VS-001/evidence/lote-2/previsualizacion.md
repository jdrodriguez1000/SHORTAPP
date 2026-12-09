# Lote 2 (P-3) — previsualización y cierre

**Fecha:** 2026-12-07 · **Commit:** `2641a92` · **Previsualización:** https://shortapp-cnnjg4ps5-jdrodriguez1000-8207s-projects.vercel.app

## CI
- Corrida 47843850432 (commit `2641a92`): verde. Unitarias 25/25 · E2E 22/22 (las 16 capturas se saltan sin `CAPTURES=1`).

## Verificación del Manager (curl contra la previsualización)
- `GET /admin` sin usuario ni clave: `401`, `WWW-Authenticate: Basic realm="ShortApp", charset="UTF-8"`, `Content-Type: text/html; charset=utf-8`, `Cache-Control: no-store`, h1 "Acceso restringido".
- Con usuario y clave equivocados: `401`.
- Con los valores de `web/.env.local` (no mostrados): `200`, h1 "Acortar un enlace" → los valores de Vercel coinciden con los locales.
- `GET /`: `200`.

## Confirmación del usuario en sus dispositivos
| # | Punto | Resultado |
|---|---|---|
| 1 | Abrir `/admin`: el navegador pide usuario y contraseña | ok |
| 2 | Cancelar: se ve "Acceso restringido" | ok |
| 3 | F5 y datos correctos: "ShortApp · Panel" y "Acortar un enlace" | ok |
| 4 | Celular: lo mismo, sin desplazamiento horizontal | ok |

## Capturas
- 16 en `evidence/capturas/lote-2/`, tomadas de la app compilada (`npm run build` + `CI=true CAPTURES=1`), sin el indicador "N" de desarrollo.
