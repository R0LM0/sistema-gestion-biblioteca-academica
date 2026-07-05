# Prompt para Kimi Code — Corrección de bugs (Biblioteca)

> Copiá TODO lo que está debajo de la línea y pegalo en Kimi Code.
> El diagnóstico ya está hecho: cada tarea incluye la causa raíz exacta, el archivo y el fix. No hace falta que investigues de cero.

---

## Contexto

Sistema de biblioteca en **Next.js 15 (App Router) + React 19 + TypeScript + Prisma 6 + Tailwind CSS v4 + Zod**. Arquitectura en capas (route → controller → service → repository). No rompas esa separación. Todo el estilo usa tokens de color definidos en `@theme` dentro de `src/app/globals.css` (paletas `surface`, `primary`, `success`, etc., escala 50–900).

Aplicá los siguientes 4 fixes. Respetá el estilo de código existente, agregá validación donde corresponda y no reescribas módulos que ya funcionan.

---

## FIX 1 — Modales y componentes se ven transparentes (CRÍTICO)

**Síntoma:** al abrir cualquier modal (Nuevo autor, Nuevo libro, Registrar préstamo) el panel se ve transparente y se mezcla con el fondo. También afecta cards, navbar, inputs, dropdowns y filas de tabla.

**Causa raíz:** todos esos componentes usan la clase `bg-surface-0`, pero el token `--color-surface-0` **no está definido** en el bloque `@theme` de `src/app/globals.css` (la escala arranca en `surface-50`). Tailwind v4 genera la clase vacía → fondo transparente.

**Fix:** en `src/app/globals.css`, dentro del bloque `@theme`, agregá el token faltante junto al resto de la paleta surface:

```css
--color-surface-0: #ffffff;
```

Con eso quedan opacos de una sola vez: `Modal.tsx`, `Card.tsx`, `Navbar.tsx`, `Combobox.tsx`, `Input.tsx`, `Table.tsx`, `catalogo/page.tsx` y `(app)/layout.tsx` (todos consumen `bg-surface-0`). No cambies las clases de esos archivos; sólo definí el token.

**Verificación:** abrir cada modal y confirmar fondo blanco sólido; confirmar que el dropdown del combobox de usuarios ya no es transparente.

---

## FIX 2 — En "Registrar préstamo" no aparecen los usuarios/estudiantes (CRÍTICO)

**Síntoma:** el bibliotecario abre el modal de préstamo y el buscador de usuario no lista a nadie.

**Causa raíz:** `src/components/loans/LoanModal.tsx` pide los usuarios a `GET /api/users`, pero esa ruta (`src/app/api/users/route.ts`) está protegida sólo con `withRole(["ADMIN"], ...)`. Cuando el que registra el préstamo es un **BIBLIOTECARIO** recibe **403**, `fetchUsers` cae en el `catch` y hace `setUsers([])` → lista vacía. (El préstamo lo registra el bibliotecario, así que necesita poder listar usuarios.)

**Fix:** autorizar a `BIBLIOTECARIO` a **listar** usuarios. Editá `src/app/api/users/route.ts` y cambiá sólo el `GET`:

```ts
export const GET = withRole(["ADMIN", "BIBLIOTECARIO"], listUsers) as (...)
```

Dejá `POST/PUT/DELETE` de usuarios sólo para `ADMIN` (crear/editar/eliminar usuarios sigue siendo admin). Sólo se abre la lectura para el selector de préstamos.

**Nota de escala (2000+ estudiantes):** el backend YA soporta búsqueda server-side y paginación — `listUsers` (en `user.controller.ts` / `user.service.ts`) acepta `?search=`, `?page=`, `?pageSize=`. El `LoanModal` ya usa `Combobox` con `onSearchChange` que llama a `/api/users?search=...&pageSize=20`. O sea que NO carga los 2000 de golpe: filtra en el servidor. Sólo agregá una mejora de rendimiento:

- **Debounce** de ~300 ms en la búsqueda de usuarios del `LoanModal` para no disparar un fetch por cada tecla. Implementalo con un `setTimeout` limpiado en el `onSearchChange` (o un pequeño `useDebouncedCallback`). No cambies la lógica del `Combobox`.

**Verificación:** logueado como Bibliotecario, abrir "Registrar préstamo", escribir 2–3 letras de un nombre y confirmar que aparecen resultados; verificar en Network que `/api/users` responde 200.

---

## FIX 3 — El Dashboard no refleja los datos (KPIs muestran "—")

**Síntoma:** las tarjetas KPI (Libros, Ejemplares, Prestados, Préstamos activos, etc.) aparecen vacías / con guion, aunque ya se registró un préstamo. (El préstamo SÍ se guardó: aparece en "Últimos préstamos". El problema es sólo el render de los contadores.)

**Causa raíz:** desajuste de forma en la respuesta. El controller devuelve el resumen **anidado**:

```ts
// src/server/controllers/dashboard.controller.ts
return apiResponse.success({ summary }, { message: "..." });
```

…pero el frontend lo lee como si fuera plano:

```ts
// src/app/(app)/dashboard/page.tsx
apiClient<DashboardSummary>("/api/dashboard/summary")
  .then(([summaryRes]) => setSummary(summaryRes.data)); // data = { summary: {...} }, no el summary
```

Entonces `summary[key]` (p.ej. `summary.totalBooks`) es `undefined` → se renderiza vacío.

**Fix (elegí UNA opción y dejá todo consistente):**

Opción A (recomendada, mantiene la convención del resto de endpoints que anidan por clave):
- En `dashboard/page.tsx`, tipá la respuesta como `{ summary: DashboardSummary }` y hacé `setSummary(summaryRes.data.summary)`.

Opción B:
- En `dashboard.controller.ts`, devolver el objeto plano: `apiResponse.success(summary, ...)` (sin envolver en `{ summary }`).

**Verificación:** registrar un préstamo y recargar el panel; confirmar que "Prestados" y "Préstamos activos" incrementan y que ningún KPI queda vacío.

---

## FIX 4 — Aclaración de UX del ISBN al crear libro (no es bug, es claridad)

**Situación:** en "Nuevo libro" el campo **ISBN** es de carga manual y obligatorio (`src/app/(app)/libros/nuevo/page.tsx`). Al guardar aparece el modal "Copias generadas" con códigos tipo `LIB-XXXXXX-001`. Hay confusión porque se esperaba que el ISBN fuera automático.

**Aclaración del diseño (dejalo así, sólo mejorá la UX):** el **ISBN** es el identificador real y externo del libro (lo trae la editorial) → debe cargarse a mano, NO se autogenera. Lo que SÍ se autogenera son los **códigos de ejemplar/copia** (`LIB-...-001`), que son internos de la biblioteca y es correcto que se generen solos. Son dos cosas distintas.

**Mejoras a aplicar en `libros/nuevo/page.tsx`:**
1. Agregar texto de ayuda bajo el campo ISBN: *"Código ISBN del libro (lo provee la editorial). Los códigos de ejemplar se generan automáticamente al guardar."*
2. En el modal "Copias generadas", cambiar el título/copy para que quede claro que son **códigos de ejemplar internos**, no el ISBN. Ej.: *"Se generaron N códigos de ejemplar automáticamente:"*.
3. (Opcional) Si querés permitir libros sin ISBN, hacé el campo opcional tanto en el validador Zod (`src/server/validators/book.validator.ts`) como en el `validate()` del form, y generá un ISBN interno sólo en ese caso. **Preguntame antes de hacer esto**, porque cambia el contrato; por defecto NO lo hagas y dejá el ISBN manual obligatorio.

---

## Reglas para todos los fixes

- No rompas la arquitectura en capas ni el contrato `{ success, message, data }` de `apiResponse`.
- Mantené TypeScript estricto (sin `any`), y el estilo de nombres/formato existente.
- Después de cada cambio corré `npm run build` y `npm run test` (Vitest) y confirmá que no hay errores nuevos.
- Al terminar, entregá un resumen corto por fix: archivo tocado, qué cambiaste y cómo lo verificaste.
