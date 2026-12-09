# JOURNEY-1 en local — VS-001, lote 8 (P-10)

**Fecha:** 2026-12-08 · **Quién:** tester · **Rama:** `feature/VS-001-acortar-y-abrir` (sobre 8435dfc, con las pruebas del lote 8 sin commit)
**Comando:** `cd web` y luego `npx playwright test tests/acceptance/e2e/published-journey.spec.ts`, sin `BASE_URL`: la configuración levanta `npm run dev` en `http://localhost:3000` y lee `ADMIN_USER` y `ADMIN_KEY` de `web/.env.local` (valores no mostrados).

## Salida

```
Running 1 test using 1 worker

[WebServer] (node:29160) Warning: SECURITY WARNING: The SSL modes 'prefer', 'require', and 'verify-ca' are treated as aliases for 'verify-full'.
[WebServer] In the next major version (pg-connection-string v3.0.0 and pg v9.0.0), these modes will adopt standard libpq semantics, which have weaker security guarantees.
[WebServer] 
[WebServer] To prepare for this change:
[WebServer] - If you want the current behavior, explicitly use 'sslmode=verify-full'
[WebServer] - If you want libpq compatibility now, use 'uselibpqcompat=true&sslmode=require'
[WebServer] 
[WebServer] See https://www.postgresql.org/docs/current/libpq-ssl.html for libpq SSL mode definitions.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
  ok 1 [chromium-desktop] › tests\acceptance\e2e\published-journey.spec.ts:11:7 › Recorrido publicado (P-10) › JOURNEY-1 — entrar con clave, acortar, copiar y abrir (3.8s)

  1 passed (8.4s)
```

## Qué recorre (5 pasos, `published-journey-checks.ts`)
1. Sin usuario ni clave: `/admin` responde 401 con `WWW-Authenticate` exacto y no hay `shorten-form`.
2. Contexto con `httpCredentials` (`ADMIN_USER`, `ADMIN_KEY`): `/admin` responde 200 y aparece `shorten-form`. **Aquí falla el rojo de control.**
3. Acorta `https://ejemplo.com/e2e/<marca de tiempo>`: un POST con 201, cuerpo con lo escrito, `shortUrl` = origen + `/` + 6 caracteres, igual en pantalla.
4. Copiar: el portapapeles tiene exactamente la `shortUrl` y aparece `Dirección corta copiada.`.
5. Contexto nuevo sin credenciales abre **lo copiado**: una sola redirección 307, que no sale de la caché (CDP), directa a la `longUrl`; llega a ella, no manda `Authorization` y no hay 401 ni `WWW-Authenticate`.

## Control local (temporal del tester, `zz-journey.temp.spec.ts`)
Las tres variantes de clave o usuario equivocados fallan en el paso 2, con este mensaje: `JOURNEY-1, entrada al panel con ADMIN_USER y ADMIN_KEY del entorno: se espera 200 (plan §5.4). Un 401 aquí es el rojo de control… Expected: 200 | Received: 401`. Cada una tarda menos de 0,6 s, así que no es un tiempo de espera. Los otros 6 daños salen en rojo, cada uno en su paso (ver el reporte del tester, lote 8).

Pendiente del Manager: la corrida contra la previsualización, el rojo de control con la `ADMIN_KEY` equivocada y TC-039.
