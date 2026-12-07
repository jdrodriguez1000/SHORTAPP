# Preparación de VS-001 — pruebas de humo R-4 y R-5 (plan §9)

**Fecha:** 2026-12-07 · **Quién:** Manager · **Herramientas:** `@playwright/test` 1.64.1 (copia de `web/`), Chromium sin pantalla, servidor local en `localhost`.
El script vive fuera del repositorio (carpeta de borradores del Manager); aquí queda solo el resultado.

## R-4 — Portapapeles en Chromium sin pantalla
| Prueba | Resultado |
|---|---|
| Con `grantPermissions(["clipboard-read", "clipboard-write"])`: `writeText` y luego `readText` | ✔ devuelve el mismo texto (`https://short.example/AbC123`) |
| **Control** sin permisos | ✔ falla: `NotAllowedError: Failed to execute 'writeText' on 'Clipboard': Write permission denied.` |

**Conclusión:** el portapapeles real se puede probar en la E2E de TC-004 (no hace falta el plan B de R-4).

## R-5 — Distinguir "llegó a la app" de "salió de la caché"
Sesión CDP con `Network.requestWillBeSent`, abriendo la misma dirección dos veces (con otra página en medio).

| Prueba | 1.ª apertura | 2.ª apertura |
|---|---|---|
| **Control:** 301 sin `no-store` | `fromDiskCache: false` | `fromDiskCache: true` ✔ (la caché se detecta) |
| Caso real: 307 + `Cache-Control: no-store` | `fromDiskCache: false` | `fromDiskCache: false` ✔ |

**Conclusión:** el control funciona, así que TC-056 puede afirmar `fromDiskCache` distinto de `true` en las dos aperturas (plan §9, R-5).
