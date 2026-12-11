# VS-002 · Lote 9 (P-10) — JOURNEY-2 contra la previsualización

**Fecha:** 2026-12-11 · **Quién lo corrió:** el Manager, desde `SHORTAPP-VS-002/web` · **Commit publicado:** `27dc9cf` (código igual a `d6bece3`; CI 48827522242 de `c897c2e` en verde: unitarias 600/600, E2E 210 pasadas y 269 omitidas, que son las capturas; después solo documentos) · **BASE_URL:** `https://shortapp-git-feature-vs-0-d0089e-jdrodriguez1000-8207s-projects.vercel.app`

| Corrida | Hora (UTC) | Variables | Resultado |
|---|---|---|---|
| Rojo de control | 16:45:36 | `RESEND_READ_API_KEY=" "` (un espacio: la prueba lo trata como vacía) | ✗ 1 failed en **"3. leer el código (plan §5.7)"** con `Error: RESEND_READ_API_KEY_MISSING`; no llegó a "Acortar un enlace" |
| Verde | 16:46:52 (76 s después, por A-012) | `RESEND_READ_API_KEY` y `AUTHORIZED_EMAIL` de `web/.env.local` | ✓ 1 passed (11,1 s): `/admin` sin cookie → `/login` → pedir el código → leerlo de Resend → entrar → acortar una dirección única → abrirla sin cookie y llegar a la dirección larga (TC-077, TC-078, TC-096) |

- Cada corrida envió 1 correo real al Gmail autorizado (2 en total).
- TC-095 (nombres, plan §7.2): `git grep -n -E "ADMIN_USER|ADMIN_KEY|adminUser|adminKey" -- web .github` → **0 resultados**.
