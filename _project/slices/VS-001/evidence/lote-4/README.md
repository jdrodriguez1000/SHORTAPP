# Evidencia del lote 4 (P-5) — 2026-12-07

Verificación del Manager.

- CI corrida 47868373251 (commit 58ddad7): verde. `npm test` 28/28; `npm run db:migrate` aplicado en PostgreSQL 17; E2E 38 pasan, 28 omitidas (capturas).
- Vercel, previsualización `shortapp-2u2i34aa5` (commit 58ddad7): `vercel-build` → "migrations applied successfully" en la rama de Neon `preview/feature/VS-001-acortar-y-abrir`.
- `neon-preview-indices-links.jpg`: en esa rama, tabla `links` con `links_pkey`, `links_short_code_unique` y `links_normalized_url_unique` (consulta de solo lectura a `pg_indexes`).
- `neon-dev-indices-links.jpg`: los mismos índices en la rama `dev` (migración aplicada por el coder).
- Local: lint, tipos y 28/28 unitarias; `drizzle-kit generate` → "No schema changes".
