# Prompt para Kimi Code — Fix: "Prestar esta copia" no actualiza el estado

> Copiá TODO lo que está debajo de la línea y pegalo en Kimi Code.

---

## Bug

En la página de detalle del catálogo (`src/app/(app)/catalogo/[id]/page.tsx`), al registrar un préstamo desde "Prestar esta copia" el ejemplar sigue mostrándose como **DISPONIBLE**, aunque el préstamo sí se creó en la base.

## Causa raíz

El `<LoanModal>` de esa página no recibe la prop `onSuccess`, así que cuando el préstamo se registra correctamente la página nunca vuelve a cargar el libro y muestra el estado viejo de las copias. (En `src/app/(app)/prestamos/page.tsx` sí se pasa `onSuccess={fetchLoans}` y por eso ahí sí se refresca.)

## Fix

En `src/app/(app)/catalogo/[id]/page.tsx`:

1. Importar `useCallback` desde React (junto a los hooks ya importados).
2. Extraer la carga del libro a una función reutilizable con `useCallback`, y usarla tanto en el `useEffect` inicial como en `onSuccess`:

```tsx
const fetchBook = useCallback(() => {
  return apiClient<{ book: Book }>(`/api/books/${id}`)
    .then(({ data }) => setBook(data.book));
}, [id]);

useEffect(() => {
  fetchBook().finally(() => setIsLoading(false));
}, [fetchBook]);
```

3. Pasar `onSuccess={fetchBook}` al `<LoanModal>`:

```tsx
<LoanModal
  isOpen={isLoanModalOpen}
  onClose={handleCloseLoanModal}
  onSuccess={fetchBook}
  preselectedCopyId={selectedCopyId ?? undefined}
  preselectedBookId={book.id}
/>
```

No cambies el resto de la lógica ni el `LoanModal` (ya soporta `onSuccess` opcional).

## Verificación

- Logueado como Bibliotecario, abrir un libro con copias disponibles, "Prestar esta copia", seleccionar un usuario y registrar.
- La copia prestada debe pasar a **PRESTADO** al instante, sin recargar la página, y su botón "Prestar esta copia" debe desaparecer.
- Confirmar que el KPI del panel y `/prestamos` reflejan el nuevo préstamo.
- `npm run lint` y `npm run build` sin errores nuevos.
