# Prompt para Kimi Code — Mejoras Sistema de Biblioteca Académica

Copia todo lo que está debajo de la línea y pégalo en Kimi Code.

---

## Contexto del proyecto

Sistema de biblioteca académica en **Next.js 15 (App Router) + React 19 + TypeScript + Prisma 6 + PostgreSQL + Tailwind CSS 4 + Zod**. Autenticación con JWT en cookies (`src/lib/auth.ts`, `src/middleware.ts`). Tres roles: `ADMIN`, `BIBLIOTECARIO`, `ESTUDIANTE`.

Arquitectura en capas que DEBES respetar en todo lo que agregues:

```
src/app/api/**/route.ts        → rutas (solo delegan al controller, protegidas con withAuth/withRole)
src/server/controllers/*.ts    → parsean request, llaman al service, responden con apiResponse
src/server/services/*.ts       → lógica de negocio (transacciones Prisma, reglas)
src/server/validators/*.ts     → esquemas Zod
src/app/(app)/**/page.tsx      → páginas frontend (client components que usan apiClient)
src/components/ui/*            → componentes reutilizables (Button, Card, Input, Badge, Spinner, EmptyState)
```

**El backend ya está casi completo.** Ya existen y funcionan estos endpoints (NO los reescribas, solo extiéndelos donde se indique):

- `GET/POST /api/loans`, `POST /api/loans/[id]/return`, `GET /api/loans/my-loans`
- `GET/POST /api/authors`, `GET/PUT/DELETE /api/authors/[id]`
- `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/[id]`
- `GET/POST /api/users`, `/api/users/[id]`, `/api/users/[id]/status`
- `GET/POST /api/book-copies`, `/api/book-copies/[id]`, `/api/book-copies/[id]/status`
- `GET/POST /api/books`, `/api/books/[id]`, `/api/books/[id]/status`
- `GET /api/dashboard/summary`

Modelos Prisma (`prisma/schema.prisma`): `User`, `Author`, `Category`, `Book` (isbn único, authorId, categoryId), `BookCopy` (code único, status: DISPONIBLE/PRESTADO/DAÑADO/PERDIDO), `Loan` (status: ACTIVO/DEVUELTO/DEVUELTO_TARDE/VENCIDO).

**El problema es el frontend:** solo existen `/dashboard`, `/catalogo`, `/catalogo/[id]`, `/libros`, `/libros/nuevo`, `/mis-prestamos`, login y register. Falta toda la UI de préstamos y administración, y el estilo actual es muy plano y poco interactivo.

## Tareas (en orden de prioridad)

### 1. Flujo completo de préstamos (UI) — `/prestamos`

Nueva página para ADMIN y BIBLIOTECARIO que consuma los endpoints de loans existentes:

- Tabla de préstamos con paginación y filtros por estado (ACTIVO, DEVUELTO, DEVUELTO_TARDE, VENCIDO) y búsqueda por nombre/email del usuario.
- Badges de color por estado (verde=devuelto, azul=activo, ámbar=devuelto tarde, rojo=vencido) y resaltado de préstamos vencidos.
- Botón "Registrar préstamo" que abra un modal con: buscador de usuario (autocomplete contra `/api/users`), buscador de libro/copia disponible (solo copias con status DISPONIBLE), y fecha de vencimiento con default de 14 días.
- Botón "Registrar devolución" por fila (llama a `POST /api/loans/[id]/return`) con confirmación.
- En `/catalogo/[id]`: si el usuario es ADMIN/BIBLIOTECARIO, botón "Prestar esta copia" en cada copia disponible que abra el mismo modal con la copia preseleccionada.
- Mejorar `/mis-prestamos` (estudiante): tarjetas con título del libro, fechas, días restantes, y aviso visual si está vencido o por vencer (≤3 días).

### 2. Generación automática del código de copia

Hoy `POST /api/book-copies` exige `code` manual. Cambiar a generación automática en el servidor:

- En `src/server/services/bookCopy.service.ts`: si no llega `code`, generarlo con formato `LIB-{6 primeros chars del bookId en mayúscula}-{secuencia de 3 dígitos}` (ej. `LIB-3F2A9B-001`, `-002`...). Calcular la secuencia contando copias existentes del libro dentro de una transacción Prisma para evitar colisiones, con reintento si choca el unique.
- En `bookCopy.validator.ts`: hacer `code` opcional en creación.
- En el frontend, al crear un libro (`/libros/nuevo`) agregar campo "Número de copias iniciales" (default 1) que cree las copias automáticamente; mostrar los códigos generados como confirmación.

### 3. Crear autores y categorías desde la UI

- En el formulario de libro (`/libros/nuevo` y edición): junto a los selects de autor y categoría, botón "+ Nuevo" que abra un modal inline para crear autor (name, bio) o categoría (name, description) usando `POST /api/authors` / `POST /api/categories`, y al guardar refresque el select y lo seleccione automáticamente. Convertir los selects en combobox con búsqueda.

### 4. Panel de administración para ADMIN

Nueva sección `/admin` (solo rol ADMIN, proteger con `ProtectedRoute` y `withRole` donde aplique):

- `/admin/usuarios`: tabla con búsqueda y filtro por rol; crear usuario (modal), editar nombre/rol, activar/desactivar (usa `/api/users/[id]/status`). Impedir que el admin se desactive a sí mismo.
- `/admin/autores`: CRUD completo con modal (los endpoints ya existen).
- `/admin/categorias`: CRUD completo con modal.
- `/admin/libros` puede redirigir a `/libros` (ya existe gestión de libros).
- Agregar al `Sidebar` (`src/components/layout/Sidebar.tsx`) una sección "Administración" visible solo para ADMIN con estos links, y "Préstamos" para ADMIN/BIBLIOTECARIO.

### 5. Mejora general de UI/UX

Mantener Tailwind 4 (sin librerías de UI pesadas; puedes usar lucide-react para iconos):

- Definir paleta consistente con variables CSS en `globals.css` (primario índigo/azul, superficie slate) y soporte de estados hover/focus/disabled en todos los componentes de `src/components/ui`.
- Crear componentes reutilizables nuevos: `Modal`, `Table` (con paginación), `Select/Combobox` con búsqueda, `Toast` (notificaciones de éxito/error en vez de solo texto de error), `ConfirmDialog`, `Skeleton` (loading states en vez de spinner genérico).
- Sidebar con iconos, estado activo más claro, colapsable en móvil (drawer con overlay). Navbar con menú de usuario (nombre, rol, logout).
- Dashboard más rico: tarjetas de métricas con iconos y colores, lista de "préstamos vencidos" y "últimos préstamos" accionables.
- Catálogo: grid de tarjetas con portada placeholder, filtros por categoría/autor/disponibilidad, búsqueda con debounce, estados vacíos con `EmptyState`.
- Formularios: validación en cliente con mensajes por campo, botones con estado de carga, foco automático en el primer campo.
- Transiciones suaves (transition en hover, animación de entrada de modales/toasts). Accesibilidad: labels, aria-*, navegación por teclado en modales y combobox.

## Reglas obligatorias

- Respeta la arquitectura en capas existente: nada de lógica de negocio en rutas ni componentes; validación con Zod en `validators/`; errores con `AppError` y `apiResponse`.
- TypeScript estricto, sin `any`. Reutiliza `apiClient`, `useAuth`, `cn`.
- No cambies el esquema de Prisma salvo que sea imprescindible; si lo haces, genera la migración.
- Todos los endpoints nuevos o modificados deben mantener protección `withAuth`/`withRole` correcta según rol.
- Agrega tests Vitest para la generación de códigos de copia y para el service de préstamos si lo modificas (ya hay ejemplos en `*.test.ts`).
- Textos de UI en español. Código y comentarios en inglés (como el código existente).
- Al terminar cada tarea, verifica que `npm run lint` y `npm run test` pasen y que `npm run build` compile.

Trabaja tarea por tarea en el orden indicado, mostrando un resumen breve de archivos creados/modificados al final de cada una.
