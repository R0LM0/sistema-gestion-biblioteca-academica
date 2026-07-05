# Prompt para Kimi Code — Préstamos de ejemplo en el seed

> Copiá TODO lo que está debajo de la línea y pegalo en Kimi Code.

---

## Objetivo

Extender `prisma/seed.ts` para que, además de usuarios/categorías/autores/libros/ejemplares que ya existen, genere **estudiantes de ejemplo y préstamos en distintos estados** (activos, vencidos, devueltos a tiempo y devueltos tarde). Así el Panel (KPIs, "Préstamos vencidos", "Últimos préstamos") y la página `/prestamos` se ven con datos reales desde el arranque.

Contexto: Next.js 15 + Prisma 6 + PostgreSQL. El seed corre con `npm run db:seed` (`tsx prisma/seed.ts`) y es **idempotente (upsert)**. Mantené esa propiedad.

---

## Reglas de negocio que el seed DEBE respetar

Están en `src/server/services/loan.service.ts`. Como el seed escribe directo con Prisma (sin pasar por el service), replicá estas reglas a mano:

1. Un préstamo **ACTIVO** implica que su `BookCopy.status = "PRESTADO"`.
2. Al devolver: `Loan.status = "DEVUELTO"` (si `returnDate <= dueDate`) o `"DEVUELTO_TARDE"` (si `returnDate > dueDate`), `Loan.returnDate` seteado, y `BookCopy.status = "DISPONIBLE"`.
3. **"VENCIDO" NO es un valor almacenado.** Un préstamo vencido es un `Loan` con `status = "ACTIVO"` y `dueDate < ahora`. El panel lo cuenta así. Es decir: para simular un vencido, creá un ACTIVO con `dueDate` en el pasado y dejá la copia en `PRESTADO`.
4. **Máximo 3 préstamos ACTIVOS por usuario** (incluye los vencidos, porque son ACTIVO). No superes 3 activos+vencidos por estudiante.
5. Una misma `BookCopy` no puede tener dos préstamos ACTIVO a la vez. Cada préstamo activo/vencido usa una copia distinta.
6. `LoanStatus` válidos: `ACTIVO | DEVUELTO | DEVUELTO_TARDE | VENCIDO`. `BookCopyStatus`: `DISPONIBLE | PRESTADO | DAÑADO | PERDIDO`. (No uses `VENCIDO` como valor guardado, ver regla 3.)

---

## PASO 1 — Agregar estudiantes de ejemplo

En el array de usuarios del seed, sumá varios `ESTUDIANTE` (además de los 3 usuarios actuales), para distribuir préstamos y que el KPI "Usuarios" tenga volumen:

```
Ana Torres        ana@biblio.edu       ESTUDIANTE   Estudiante123!
Luis Gómez        luis@biblio.edu      ESTUDIANTE   Estudiante123!
María Fernández   maria@biblio.edu     ESTUDIANTE   Estudiante123!
Carlos Ruiz       carlos@biblio.edu    ESTUDIANTE   Estudiante123!
Sofía Castro      sofia@biblio.edu     ESTUDIANTE   Estudiante123!
```

Se crean con el mismo `upsert` por `email` que ya usa el seed (idempotente).

---

## PASO 2 — Definir los préstamos de ejemplo (datos)

Definí un array de préstamos de ejemplo. Cada uno referencia al estudiante por `email`, al libro por `isbn` y a la copia por su índice (usá el helper `copyCode(isbn, copyIndex)` que ya existe en el seed para obtener el `code` de la copia). Las fechas son relativas a hoy (agregá un helper `daysFromNow(n: number): Date`).

Usá exactamente esta tabla (respeta las reglas 4 y 5):

| Estudiante | ISBN | copyIndex | Estado final | loanDate | dueDate | returnDate |
|---|---|---|---|---|---|---|
| ana@biblio.edu | 978-0307474728 | 1 | ACTIVO | hoy-3 | hoy+11 | — |
| luis@biblio.edu | 978-0441013593 | 1 | ACTIVO | hoy-1 | hoy+13 | — |
| maria@biblio.edu | 978-0132350884 | 1 | ACTIVO | hoy-5 | hoy+9 | — |
| carlos@biblio.edu | 978-0451524935 | 1 | VENCIDO (ACTIVO+dueDate pasada) | hoy-20 | hoy-6 | — |
| sofia@biblio.edu | 978-0553293357 | 1 | VENCIDO (ACTIVO+dueDate pasada) | hoy-18 | hoy-4 | — |
| ana@biblio.edu | 978-8420633114 | 1 | DEVUELTO | hoy-30 | hoy-16 | hoy-18 |
| luis@biblio.edu | 978-0553380163 | 1 | DEVUELTO | hoy-25 | hoy-11 | hoy-12 |
| maria@biblio.edu | 978-8437604572 | 1 | DEVUELTO_TARDE | hoy-40 | hoy-26 | hoy-20 |

Notas: cada estudiante queda con máximo 1 préstamo ACTIVO/vencido (cumple regla 4). Los DEVUELTO/DEVUELTO_TARDE no cuentan como activos. Cada préstamo activo usa una copia distinta de un libro distinto (regla 5).

Modelá el estado con un tipo claro, p.ej. `"ACTIVO" | "VENCIDO" | "DEVUELTO" | "DEVUELTO_TARDE"`, donde `"VENCIDO"` es solo una etiqueta del seed que se traduce a un `Loan.status = "ACTIVO"` con `dueDate` pasada.

---

## PASO 3 — Insertar los préstamos (idempotente y consistente)

Después de crear libros y ejemplares, agregá una función `seedLoans()` que recorra la tabla y, **por cada préstamo**:

1. Buscar el usuario por `email` (`findUniqueOrThrow`), y la copia por `code = copyCode(isbn, copyIndex)` (`findUniqueOrThrow`).
2. **Idempotencia:** `const exists = await prisma.loan.findFirst({ where: { userId, bookCopyId } })`. Si ya existe, `continue` (no dupliques). Esto convive con préstamos reales que ya haya en la base.
3. Calcular el `Loan.status` y el `BookCopy.status` finales según la tabla:
   - `ACTIVO` o `VENCIDO` → `loan.status = "ACTIVO"`, `returnDate = null`, `copy.status = "PRESTADO"`.
   - `DEVUELTO` → `loan.status = "DEVUELTO"`, `returnDate` seteado, `copy.status = "DISPONIBLE"`.
   - `DEVUELTO_TARDE` → `loan.status = "DEVUELTO_TARDE"`, `returnDate` seteado, `copy.status = "DISPONIBLE"`.
4. Ejecutar en una `prisma.$transaction`: crear el `Loan` (con `loanDate`, `dueDate`, `returnDate`, `status`) y actualizar el `BookCopy.status` correspondiente.

No uses el `loan.service`: escribí directo con Prisma para poder fijar fechas y estados históricos. Mantené TypeScript estricto (sin `any`) y el estilo del seed.

---

## PASO 4 — Ajustar el log final

Al terminar, extendé el `console.log` para incluir cantidad de préstamos y su desglose, p.ej.:

```
Seed completado: N libros, M ejemplares, C categorías, A autores, L préstamos
  (activos: X, vencidos: Y, devueltos: Z, devueltos tarde: W)
```

Contá "vencidos" con la misma lógica del panel: `status = "ACTIVO"` y `dueDate < ahora`.

---

## Verificación

- `npm run db:seed` corre sin errores y es re-ejecutable sin duplicar (correlo dos veces y confirmá que los conteos no cambian en la segunda).
- En el Panel: "Prestados", "Préstamos activos" y "Vencidos" muestran números > 0; "Préstamos vencidos" lista a Carlos y Sofía; "Últimos préstamos" muestra registros.
- En `/prestamos`: se ven préstamos en los cuatro estados; los vencidos aparecen resaltados; los activos permiten "Registrar devolución".
- Coherencia: ninguna copia con préstamo ACTIVO queda en `DISPONIBLE`, y ninguna copia devuelta queda en `PRESTADO`.
- `npm run lint` y `npm run build` sin errores nuevos.
