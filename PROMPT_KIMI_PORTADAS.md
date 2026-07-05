# Prompt para Kimi Code — Portadas de libros

> Copiá TODO lo que está debajo de la línea y pegalo en Kimi Code.

---

## Objetivo

Agregar portadas a los libros para mejorar el catálogo visualmente, sin subir ni hostear imágenes propias. Propuesta ya decidida: **derivar la portada del ISBN** usando la **Open Library Covers API** y, opcionalmente, permitir una URL manual por libro como override.

Contexto: Next.js 15 (App Router) + React 19 + TypeScript + Prisma 6 + Tailwind v4. Ya existe el seed (`prisma/seed.ts`) con ~28 libros de ISBN real. Colores por tokens del tema (`surface`, `primary`, etc.) en `src/app/globals.css`.

---

## Enfoque de las portadas

URL de portada por ISBN (tamaño grande):

```
https://covers.openlibrary.org/b/isbn/{ISBN_SIN_GUIONES}-L.jpg
```

Tamaños: `-S`, `-M`, `-L`. Usar `-M` en grillas y `-L` en el detalle. Importante: quitar guiones y espacios del ISBN antes de armar la URL.

Detalle clave de Open Library: si NO tiene portada para ese ISBN, por defecto devuelve una imagen en blanco de 1x1. Para poder detectarlo y mostrar el placeholder, agregá `?default=false` a la URL → cuando no hay portada responde **404**, y ahí el `onError` del `<img>` dispara el fallback.

```
https://covers.openlibrary.org/b/isbn/{ISBN}-M.jpg?default=false
```

---

## PASO 1 — Componente `BookCover`

Creá `src/components/books/BookCover.tsx` (client component). Requisitos:

- Props: `{ isbn: string; title: string; coverUrl?: string | null; size?: "sm" | "md" | "lg"; className?: string }`.
- Fuente de la imagen, en orden de prioridad: `coverUrl` (si viene) → URL de Open Library por ISBN con `?default=false`.
- Estado local `hasError`. En `onError` del `<img>`, setear `hasError = true`.
- Si `hasError` (o no hay ISBN ni `coverUrl`), renderizar un **placeholder lindo**: un `div` con gradiente usando tokens del tema (p.ej. `bg-gradient-to-br from-primary-100 to-primary-300`), el ícono `BookOpen` de `lucide-react` y las **iniciales o el título** centrado y truncado. Que se vea intencional, no roto.
- Relación de aspecto de portada de libro: **2:3**. Usá `aspect-[2/3]`, `object-cover`, bordes redondeados y una sombra suave, consistentes con `Card`.
- `loading="lazy"` en el `<img>`. Texto `alt` = `Portada de ${title}`.
- Sin `any`, tipado estricto, un solo archivo, reutilizable.

Sugerencia de tamaños: `sm` ≈ w-16, `md` ≈ w-32/columna de grilla, `lg` ≈ w-48/detalle. Que el ancho lo pueda controlar el padre vía `className` también.

---

## PASO 2 — Usar `BookCover` en el catálogo y el detalle

- **Catálogo** (`src/app/(app)/catalogo/page.tsx`): mostrar los libros como **grilla de tarjetas** con la portada arriba (`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4`), y debajo título, autor y un `Badge` de disponibilidad. Cada tarjeta enlaza a `catalogo/[id]`. Reutilizá `Card` y respetá el diseño responsivo (que no desborde en móvil).
- **Detalle** (`src/app/(app)/catalogo/[id]/page.tsx`): portada `lg` a la izquierda (o arriba en móvil) y a la derecha los datos del libro (título, autor, categoría, año, descripción, ejemplares disponibles y acción de préstamo si corresponde).
- Verificá que la respuesta del libro incluya `isbn` (y `coverUrl` si hacés el Paso 3). Si el endpoint de catálogo no trae esos campos, extendé el `select`/`include` correspondiente en el service/controller SIN romper el contrato `{ success, message, data }`.

---

## PASO 3 — (Opcional, recomendado) Columna `coverUrl` para override manual

Para poder pegar una portada propia cuando Open Library no tenga la del ISBN:

1. **Schema** (`prisma/schema.prisma`): agregar al modelo `Book` el campo:
   ```prisma
   coverUrl String?
   ```
2. **Migración:** `npx prisma migrate dev --name add_book_cover_url`.
3. **Validadores** (`src/server/validators/book.validator.ts`): agregar `coverUrl: z.string().url().optional()` en create y update.
4. **Controller/Service de libros:** propagar `coverUrl` al crear/editar y devolverlo en las lecturas.
5. **Formulario** (`src/app/(app)/libros/nuevo/page.tsx` y edición si existe): campo opcional "URL de portada (opcional)" con `placeholder` y texto de ayuda: *"Si lo dejás vacío, se usa la portada por ISBN automáticamente."* Mostrar un preview con `BookCover`.
6. `BookCover` ya prioriza `coverUrl` sobre el ISBN, así que no hay que tocarlo.

Si preferís no tocar el schema todavía, el Paso 1 y 2 ya dan portadas automáticas por ISBN; dejá el Paso 3 documentado como mejora.

---

## Configuración e infra

- Si en algún lugar usás `next/image` en vez de `<img>`, agregá el dominio a `next.config.ts`:
  ```ts
  images: { remotePatterns: [{ protocol: "https", hostname: "covers.openlibrary.org" }] }
  ```
  (Con `<img>` normal no hace falta; recomiendo `<img>` para simplicidad y por el manejo de `onError`.)
- No bloquees el render por la imagen: `loading="lazy"` y placeholder inmediato.

## Reglas

- Respetá la arquitectura en capas y los tokens de color del tema (nada de colores sueltos).
- TypeScript estricto, sin `any`. Componentes de responsabilidad única y reutilizables.
- Al terminar: `npm run lint`, `npm run test` y `npm run build` deben pasar. Si tocaste el schema, corré también `npx prisma generate`.
- Entregá un resumen: archivos creados/modificados, cómo se ve el catálogo en desktop y móvil, y qué pasa con un ISBN sin portada (debe verse el placeholder, no una imagen rota).
