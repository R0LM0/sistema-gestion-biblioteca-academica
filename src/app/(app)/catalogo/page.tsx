"use client";

/**
 * Public catalog with grid cards, filters, and URL-backed search.
 */

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Combobox } from "@/components/ui/Combobox";
import { Spinner } from "@/components/ui/Spinner";
import { Book, Search, FilterX } from "lucide-react";
import type { Book as BookType, Author, Category } from "@/types/domain";

export default function CatalogPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const urlAuthorId = searchParams.get("author") ?? "";
  const urlCategoryId = searchParams.get("category") ?? "";
  const urlAvailableOnly = searchParams.get("available") === "true";

  const [search, setSearch] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);
  const [authorId, setAuthorId] = useState(urlAuthorId);
  const [categoryId, setCategoryId] = useState(urlCategoryId);
  const [availableOnly, setAvailableOnly] = useState(urlAvailableOnly);

  const [books, setBooks] = useState<BookType[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Debounce search input by 300ms.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Sync URL when debounced search or filters change.
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (authorId) params.set("author", authorId);
    if (categoryId) params.set("category", categoryId);
    if (availableOnly) params.set("available", "true");

    const query = params.toString();
    router.replace(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
  }, [debouncedSearch, authorId, categoryId, availableOnly, router, pathname]);

  // Fetch filter options.
  useEffect(() => {
    Promise.all([
      apiClient<{ authors: Author[] }>("/api/authors?pageSize=100"),
      apiClient<{ categories: Category[] }>("/api/categories?pageSize=100"),
    ]).then(([authorsRes, categoriesRes]) => {
      setAuthors(authorsRes.data.authors);
      setCategories(categoriesRes.data.categories);
    });
  }, []);

  // Fetch books based on filters.
  const fetchBooks = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ pageSize: "50" });
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (authorId) params.set("authorId", authorId);
      if (categoryId) params.set("categoryId", categoryId);

      const { data } = await apiClient<{ books: BookType[]; total: number }>(`/api/books?${params.toString()}`);
      let result = data.books;
      if (availableOnly) {
        result = result.filter(
          (book) => book.copies.filter((copy) => copy.status === "DISPONIBLE").length > 0,
        );
      }
      setBooks(result);
    } catch {
      setBooks([]);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, authorId, categoryId, availableOnly]);

  useEffect(() => {
    void fetchBooks();
  }, [fetchBooks]);

  const authorOptions = useMemo(
    () => authors.map((author) => ({ value: author.id, label: author.name })),
    [authors],
  );

  const categoryOptions = useMemo(
    () => categories.map((category) => ({ value: category.id, label: category.name })),
    [categories],
  );

  const hasActiveFilters =
    debouncedSearch !== "" || authorId !== "" || categoryId !== "" || availableOnly;

  function clearFilters() {
    setSearch("");
    setDebouncedSearch("");
    setAuthorId("");
    setCategoryId("");
    setAvailableOnly(false);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-surface-900">Catálogo</h1>

      <div className="flex flex-col gap-3 rounded-lg border border-surface-200 bg-surface-0 p-4 shadow-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por título, autor o categoría"
            className="w-full rounded-md border border-surface-300 bg-surface-0 py-2 pl-9 pr-4 text-sm text-surface-900 placeholder:text-surface-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            aria-label="Buscar en el catálogo"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-surface-700">Autor</label>
            <Combobox
              options={authorOptions}
              value={authorId}
              onChange={setAuthorId}
              placeholder="Todos los autores"
              searchPlaceholder="Buscar autor..."
              emptyMessage="No se encontraron autores"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-surface-700">Categoría</label>
            <Combobox
              options={categoryOptions}
              value={categoryId}
              onChange={setCategoryId}
              placeholder="Todas las categorías"
              searchPlaceholder="Buscar categoría..."
              emptyMessage="No se encontraron categorías"
            />
          </div>

          <div className="flex items-end">
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-surface-200 bg-surface-50 px-3 py-2 text-sm text-surface-700 transition-colors hover:bg-surface-100">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(event) => setAvailableOnly(event.target.checked)}
                className="h-4 w-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500"
              />
              Solo disponibles
            </label>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex justify-end">
            <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
              <FilterX className="mr-1 h-4 w-4" />
              Limpiar filtros
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : books.length === 0 ? (
        <EmptyState
          title="Sin resultados"
          description="No se encontraron libros con los filtros seleccionados."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const available = book.copies.filter((copy) => copy.status === "DISPONIBLE").length;
            return (
              <Link key={book.id} href={`/catalogo/${book.id}`} className="block">
                <Card className="h-full transition-shadow duration-150 hover:border-primary-300 hover:shadow-md">
                  <div className="flex flex-col gap-3">
                    <div className="flex aspect-[3/4] items-center justify-center rounded-md bg-surface-100">
                      <Book className="h-12 w-12 text-surface-400" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="font-semibold text-surface-900">{book.title}</h2>
                      <p className="text-sm text-surface-500">
                        {book.author.name} · {book.category.name}
                      </p>
                    </div>
                    <Badge color={available > 0 ? "success" : "neutral"}>
                      {available} disponible{available !== 1 && "s"}
                    </Badge>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
