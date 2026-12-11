# Lote 2 — Migración en la previsualización (Neon)

**Fecha:** 2026-12-10 · **Commit:** `bc3c3df` (CI 48556620372 en verde; despliegue de Vercel en `success`) · **Rama de Neon:** `preview/feature/VS-002-entrar-con-codigo`
**Método:** consulta de solo lectura con `pg` a la rama de Neon (conexión obtenida con `neonctl connection-string`, escrita a un archivo temporal y borrada; nunca en pantalla). En lugar de la captura de la consola, se guarda la salida de la consulta, que es verificable igual.

| Comprobación | Esperado (plan §5.5) | Resultado |
|---|---|---|
| Tablas en `public` | `links`, `access_codes`, `sessions` | `access_codes`, `links`, `sessions` ✓ |
| `access_codes` | `id` entero no nulo · `code_hash` varchar(64) no nulo · `created_at`, `expires_at` timestamptz no nulos · `used_at`, `voided_at` timestamptz nulos | Igual ✓ |
| `sessions` | `id` entero no nulo · `token_hash` varchar(64) no nulo · `created_at`, `expires_at` timestamptz no nulos | Igual ✓ |
| Índice único | `sessions_token_hash_unique` sobre `token_hash` | `CREATE UNIQUE INDEX sessions_token_hash_unique ON public.sessions USING btree (token_hash)` ✓ |
| Migraciones aplicadas (`drizzle.__drizzle_migrations`) | 2 (`create_links` y `create_access_codes_and_sessions`) | 2 filas, id 1 y 2 ✓ |

**CI 48556620372:** lint, tipos, unitarias 17/17 archivos (290 pruebas según el coder), `db:migrate` "migrations applied successfully", E2E 105 en verde (140 capturas saltadas, como en el lote 1).
