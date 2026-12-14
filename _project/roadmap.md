# Roadmap de vertical slices
**Última actualización:** 2026-12-14

> **Reglas del archivo:**
> - Lista ordenada de vertical slices (`VS-XXX`) por valor para el usuario; la define el usuario con el Manager.
> - Cada slice atraviesa las capas que necesita (pantalla → lógica → datos) y cumple las **reglas de tamaño y valor** de abajo; si no las cumple, se parte.
> - Una slice solo entra aquí si su tema ya está definido; lo que falta por definir va en "Fuera del roadmap".
> - El detalle de cada slice vive en `_project/slices/VS-XXX.md` y sus features en `_project/features/F-XXX.md` (plantilla en `_project/templates/feature.md`).
> - Cambiar el orden o agregar/quitar slices requiere aprobación del usuario; los IDs `VS-XXX` nunca se reutilizan.
> - Estados: `Por definir` · `Definida` · `En construcción` · `Terminada` · `Cancelada`. El seguimiento diario va en `_persistence/tasks.md`.
> - Los lotes de mantenimiento (`MANT-XXX`) agrupan deuda técnica o ajustes pequeños; siguen las mismas reglas de lotes y de riesgo.

## Reglas de tamaño y valor — se aplican a toda slice
1. **Pequeña:** **8 a 10 pasos como máximo** y **1 o 2 features**. Si el architect o el planner pasan de ahí, **se recorta el alcance** (lo que sobra va a una slice posterior) antes de aprobarla; **nunca** se juntan varios pasos en uno más grande para cumplir el número.
2. **Genera valor:** al terminarla, el usuario puede **usar algo nuevo ese mismo día**. Una slice que solo deja infraestructura no se acepta (salvo la walking skeleton, que ya deja algo usable).
3. **Primero el camino feliz:** cada slice construye el caso normal. Validaciones extremas, casos de borde poco probables, seguridad avanzada y estados especiales van en **slices propias**, cuando aporten valor. **Bordes:** el architect los identifica y los anota en "Bordes que esperan" de `VS-XXX.md` con una slice propuesta; el **usuario** elige la slice y el Manager la lleva a su fila del roadmap. Los bordes de las restricciones duras (regla 7) se prueban siempre en la slice en curso. El tester no agrega bordes por su cuenta.
4. **Pregunta obligatoria al aprobar** (alcance, diseño y plan): *"¿qué de esto puede esperar a la siguiente slice?"*. Lo que pueda esperar, sale.
5. **Pruebas solo de la slice en curso:** el tester escribe las pruebas de aceptación de esa slice, no de las siguientes; la **CI queda en verde al cerrar cada slice**.
6. **E2E mínimas:** un solo dispositivo o entorno (Chromium de escritorio a 1366 × 768, el portátil de D-006; D-010) salvo que la slice trate de compatibilidad.
7. **Restricciones duras siempre:** las de `_persistence/constraints.md` (tema Técnicas y las del dominio) se cumplen aun en la versión más pequeña.
8. **Pasos pequeños y de una sola naturaleza:** cada paso es lo más pequeño posible para poder hacerle seguimiento, trata de **una sola cosa** (p. ej. solo datos, solo pantalla, solo despliegue) y deja **algo verificable** que el usuario puede ver o comprobar.
9. **Infraestructura justo a tiempo:** la slice es funcional; la infraestructura es solo la necesaria y suficiente para el trabajo funcional y se construye **cuando la necesita el siguiente paso**, no toda de una vez ni "por si acaso".
10. **Esbozo de pasos antes del plan:** el architect entrega las features y un esbozo de los pasos (nombre, naturaleza y valor de cada uno), que el usuario aprueba; el planner detalla esos mismos pasos y no agrega otros sin justificarlo y pedir aprobación.

## Diseño
- Si el proyecto tiene pantallas: **sistema de diseño** en `_project/design-system.md`, aprobado por el usuario en la primera slice con pantallas y ampliado solo cuando una slice lo necesite.
- **Diseño por slice:** cada feature incluye su sección "Diseño de interfaz", aprobada antes de programar (DoR) y verificada al terminar (DoD).
- El agente `designer` puede trabajar **una slice adelante**.

## Bloque A — Gestionar mis enlaces
| Slice | Nombre | Qué puede hacer el usuario al terminarla | Fuera a propósito | Reglas | Depende de | Estado |
|---|---|---|---|---|---|---|
| VS-001 | Acortar y abrir un enlace (**walking skeleton**) | Desde el panel publicado en Vercel (protegido por ahora con una clave temporal), acortar una dirección larga con su descripción, copiar la dirección corta y abrirla desde cualquier dispositivo | Acceso por código de correo (VS-002), listado, búsqueda, editar, inhabilitar | C-001 a C-004, C-007 (solo "Enlace no encontrado"), C-012 a C-015, A-001 a A-003, A-009; protección temporal (D-003) en lugar de C-011 | — | Terminada |
| VS-002 | Entrar con código por correo | Entrar al panel con el código de un solo uso que llega a su Gmail; la clave temporal de VS-001 se retira | Varios usuarios | C-011, C-012, C-016, A-005 a A-008 | VS-001 | Terminada |
| VS-003 | Ver mis enlaces | Ver sus enlaces activos paginados, del más reciente al más antiguo, con los botones **Abrir** y **Copiar**; **cerrar la sesión** desde el panel | Búsqueda; los pendientes de la entrada y el formulario (lote de mantenimiento entre VS-003 y VS-004) | C-005, C-006, C-009, C-011, C-012, C-014, C-018, C-019, A-004, A-007 | VS-002 | Definida |
| VS-004 | Buscar enlaces | Buscar por la descripción y la dirección larga, con resultados paginados | — | C-008, C-009 | VS-003 | Por definir |
| VS-005 | Editar un enlace | Cambiar la dirección larga o la descripción; la corta sigue igual | Editar inhabilitados | C-001 a C-004, C-010, C-015 | VS-003 | Por definir |
| VS-006 | Inhabilitar y restaurar | Inhabilitar con confirmación, ver los inhabilitados y restaurarlos; la dirección corta de un inhabilitado muestra "Enlace inhabilitado" | Borrado definitivo | C-005 a C-007, C-017 | VS-003 | Por definir |

## Fuera del roadmap (pendientes de definición)
- Respaldo o exportación de los enlaces (F1, 2026-12-04: fuera de la primera versión).
- Dominio propio más corto (por ahora, el subdominio gratuito de Vercel).
