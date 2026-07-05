# Prompt para Kimi Code — Ajustes visuales del login (pulir)

> Copiá TODO lo que está debajo de la línea y pegalo en Kimi Code.

---

## Contexto

El login usa `src/components/layout/AuthLayout.tsx` (hero de 2 columnas: panel morado a la izquierda + formulario a la derecha). Queremos **pulir el diseño actual**, sin rehacerlo. Estilos con tokens del tema (`primary`, `surface`, etc.) definidos en `src/app/globals.css`. No rompas nada del formulario ni de la lógica.

---

## FIX 1 — El badge "Sistema de gestión bibliotecaria" debe ir DEBAJO del título (principal)

**Síntoma:** en el hero, el badge "Sistema de gestión bibliotecaria" aparece en la **misma línea**, al costado de "Biblioteca Académica", y se ve desalineado. Debería quedar **debajo** del logo/título.

**Causa raíz:** en `AuthLayout.tsx`, dentro del componente `Hero`, el `<Link>` del logo y el `<div>` del badge son **ambos `inline-flex`**, por lo que fluyen en la misma línea (los elementos inline no se apilan aunque tengan `mb-*`).

**Fix:** hacé que el logo sea un elemento de bloque para que el badge caiga en la línea siguiente. En el `<Link>` del logo cambiá `inline-flex` por `flex` y dejalo con ancho de contenido (`w-fit`), ajustando el margen inferior. Por ejemplo:

```tsx
<Link href="/" className="mb-8 flex w-fit items-center gap-2">
  ...
</Link>

<div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm">
  <BookOpen className="h-3.5 w-3.5" />
  Sistema de gestión bibliotecaria
</div>
```

Resultado esperado: primero el logo "Biblioteca Académica" en su renglón, y debajo el badge, alineados a la izquierda. Verificá que el badge NO quede a ancho completo (que envuelva solo su contenido, por eso `w-fit`).

Aplicá el mismo criterio al branding móvil (el bloque `lg:hidden` en `AuthLayout`) si hiciera falta que el badge también aparezca ahí; si en móvil no se muestra el badge, dejalo como está.

---

## FIX 2 — El formulario "flota"; darle una tarjeta (pulido)

**Síntoma:** el lado derecho se ve vacío y el formulario flota sobre el fondo plano `bg-surface-50`.

**Fix:** envolvé el bloque del formulario (el `div` con `w-full max-w-sm space-y-6` dentro del `<main>`) en una **tarjeta** para darle presencia, sin cambiar su contenido:

- Contenedor tipo card: `rounded-2xl border border-surface-200 bg-surface-0 p-8 shadow-sm`.
- Mantené el `max-w-sm` (o subilo levemente a `max-w-md`) y el centrado vertical.
- Conservá el título/subtítulo y el footer link como están.

El objetivo es que el formulario se vea como una tarjeta contenida y no como texto suelto sobre el fondo.

---

## FIX 3 — Inputs se ven celestes por el autofill de Chrome (pulido)

**Síntoma:** al autocompletar email/contraseña, Chrome pinta el fondo del input de celeste y rompe el estilo.

**Fix:** agregá en `src/app/globals.css` una regla para neutralizar el fondo del autofill y respetar el color del tema:

```css
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus {
  -webkit-text-fill-color: var(--color-surface-900);
  -webkit-box-shadow: 0 0 0 1000px var(--color-surface-0) inset;
  caret-color: var(--color-surface-900);
  transition: background-color 9999s ease-in-out 0s;
}
```

Esto hace que los campos autocompletados mantengan el fondo del tema en vez del celeste del navegador. Verificá que no afecte otros inputs de la app de forma negativa.

---

## Reglas

- Solo tocar `AuthLayout.tsx` y `globals.css`. No modificar la lógica de `login/page.tsx` ni `register/page.tsx`.
- Usar tokens del tema, sin colores sueltos. TypeScript estricto.
- Verificar en desktop (≥1024px) y en móvil (≤640px) que: el badge queda debajo del título, el formulario se ve como tarjeta centrada, y los inputs autocompletados no se ven celestes.
- `npm run lint` y `npm run build` sin errores nuevos.
