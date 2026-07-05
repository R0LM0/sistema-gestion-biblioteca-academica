# Prompt para Kimi Code — Responsive de /prestamos + validación final

> Copiá TODO lo que está debajo de la línea y pegalo en Kimi Code.
> Diagnóstico ya hecho: la causa raíz y el fix están indicados. No investigues de cero.

---

## Contexto

Next.js 15 (App Router) + React 19 + TypeScript + Prisma 6 + Tailwind CSS v4. Los 4 fixes previos (token `--color-surface-0`, permisos de `/api/users`, forma de respuesta del dashboard, textos del ISBN) YA están aplicados y verificados. Ahora hay que resolver el responsive de la página de préstamos y hacer una validación general.

---

## FIX 5 — `/prestamos` desborda en móvil (CRÍTICO)

**Síntoma:** en móvil (p.ej. 412px), en `http://localhost:3000/prestamos` el botón "Registrar préstamo", los filtros, la tabla y la paginación quedan cortados a la derecha; toda la página hace scroll horizontal. El resto de páginas se ven bien.

**Causa raíz (bug de flexbox, no de la tabla):** en `src/app/(app)/layout.tsx` el contenedor principal es un flex item sin `min-w-0`:

```tsx
<div className="mx-auto flex max-w-7xl">
  <aside className="hidden w-64 shrink-0 p-4 lg:block">...</aside>
  <main className="flex-1 p-4">   {/* ← le falta min-w-0 */}
    <ProtectedRoute>{children}</ProtectedRoute>
  </main>
</div>
```

Por defecto, un flex item tiene `min-width: auto`, así que NO puede encogerse por debajo del ancho de su contenido. La tabla de préstamos es ancha (7 columnas), entonces empuja a `<main>` más allá del viewport y se corta todo. El componente `Table` (`src/components/ui/Table.tsx`) YA tiene `overflow-x-auto`, pero no se activa porque el padre no puede encoger.

**Fix principal (una línea, resuelve el 100% del problema y beneficia a todas las páginas):** agregá `min-w-0` a `<main>` en `src/app/(app)/layout.tsx`:

```tsx
<main className="min-w-0 flex-1 p-4">
```

Con esto `<main>` se encoge al ancho del viewport y solo la tabla hace scroll horizontal interno (que es el comportamiento deseado). El header, los filtros y la paginación pasan a ocupar el ancho correcto.

**Mejora recomendada de UX móvil en `/prestamos` (opcional pero deseable):** una tabla de 7 columnas con scroll horizontal es usable pero incómoda en el teléfono. Convertí la lista a **tarjetas apiladas en móvil** y tabla en pantallas `sm` o mayores, sin duplicar la lógica de datos:

- En `src/app/(app)/prestamos/page.tsx`, envolvé el `<Table>` en un contenedor `hidden sm:block` y agregá, con `sm:hidden`, una vista de tarjetas que recorra `loans` y muestre por cada préstamo: usuario (nombre + email), libro, código de copia, fecha de préstamo, vencimiento con el texto de días restantes (reutilizá `daysRemaining` y `resolveLoanStatus`), el `Badge` de estado y el botón "Registrar devolución" cuando corresponda.
- Reutilizá los mismos helpers y estilos ya existentes; no reimplementes el formato de fechas ni los colores de estado.
- Mantené el resaltado de "VENCIDO" (borde/fondo rojo) también en la tarjeta.

Si preferís no hacer las tarjetas ahora, el `min-w-0` por sí solo ya deja la página funcional en móvil; en ese caso dejá al menos el scroll horizontal de la tabla correctamente contenido.

**Verificación:** en DevTools con Samsung Galaxy A51/71 (412px), abrir `/prestamos` y confirmar que nada se corta a la derecha, que la página no hace scroll horizontal global y que el botón/filtros/paginación se ven completos. Probar también `/usuarios`, `/admin/autores` y `/catalogo` para confirmar que el `min-w-0` no rompió nada.

---

## VALIDACIÓN DEL FLUJO ISBN (confirmación, no es bug)

El flujo actual es **correcto y estándar** para una biblioteca; no lo cambies, solo confirmalo:

1. El **ISBN** es el identificador de la *edición del libro* y lo provee la editorial → el usuario lo carga a mano y es obligatorio y único. El backend ya valida unicidad: `book.service.ts` → `ensureUniqueIsbn` lanza `409 "ISBN already exists"` si se repite.
2. El **"Número de copias iniciales"** genera N **ejemplares físicos**, cada uno con su propio código interno (`LIB-XXXXXX-001`, `-002`, …). Una biblioteca puede tener varias copias del mismo ISBN; cada ejemplar se presta por separado. Por eso, al guardar, aparece el modal "Códigos de ejemplar generados" listando esos códigos.

Es decir: **ISBN ≠ código de ejemplar**. El usuario siempre pone el ISBN; el sistema siempre genera los códigos de ejemplar. El flujo está bien.

Ajustes menores de UX a aplicar en `src/app/(app)/libros/nuevo/page.tsx`:
- Agregar `placeholder` al input de ISBN, p.ej. `placeholder="Ej.: 978-84-08-04364-5"` (o `"ISBN de la editorial"`). El texto de ayuda debajo del campo debe quedar como texto de ayuda, NO como placeholder.
- Confirmar que el mensaje de error de ISBN duplicado (409) se muestre claro en el formulario (toast o texto bajo el campo) cuando el backend responde "ISBN already exists". Traducilo a español: p.ej. *"Ya existe un libro con ese ISBN."*

---

## VALIDACIÓN GENERAL (checklist "validar todo")

Recorré y confirmá lo siguiente; corregí solo si algo falla:

1. **Consistencia de colores:** buscá clases sueltas tipo `bg-white`, `text-slate-*`, `border-blue-*`, `text-red-*`, `text-amber-*` que quedaron fuera del sistema de tokens (`surface`, `primary`, `danger`, `warning`, `success`, `info`). En `prestamos/page.tsx` y `LoanModal.tsx` hay `text-slate-*`, `bg-white`, `border-blue-500`, `text-red-600`, `text-amber-600`. Unificalos a los tokens del tema para mantener coherencia visual (no es urgente, pero dejalo consistente).
2. **Responsive de todas las páginas con tabla:** `/usuarios`, `/admin/autores`, `/admin/categorias`, `/admin/libros`, `/libros`, `/mis-prestamos`. Confirmá que ninguna desborda en móvil tras el `min-w-0`.
3. **Roles y permisos:** confirmá que un `ESTUDIANTE` no accede a `/prestamos` ni `/dashboard` (ya hay `ProtectedRoute`/`withRole`), y que el `BIBLIOTECARIO` sí puede registrar préstamos y listar usuarios.
4. **Estados vacíos y de carga:** que cada tabla/lista muestre su `EmptyState` y su `Spinner` correctamente.
5. **Manejo de errores de red:** que los `catch` muestren un toast o mensaje y no dejen la UI en blanco.

## Reglas

- No rompas la arquitectura en capas ni el contrato `{ success, message, data }`.
- TypeScript estricto, sin `any`. Respetá el estilo existente.
- Al terminar: `npm run lint`, `npm run test` y `npm run build` deben pasar sin errores nuevos.
- Entregá un resumen corto por cambio: archivo, qué cambiaste y cómo lo verificaste (incluí captura o descripción del móvil a 412px).
