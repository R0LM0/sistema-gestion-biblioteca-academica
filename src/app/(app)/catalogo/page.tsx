"use client";

/**
 * Public catalog search and list.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/apiClient";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Book } from "@/types/domain";

export default function CatalogPage() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function search(term: string) {
    setIsLoading(true);
    try {
      const { data } = await apiClient<{ books: Book[]; total: number }>(
        `/api/books?search=${encodeURIComponent(term)}&pageSize=50`,
      );
      setBooks(data.books);
    } catch {}
    setIsLoading(false);
  }

  useEffect(() => {
    search("");
  }, []);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Catálogo</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(query);
        }}
        className="mb-6 flex gap-2"
      >
        <Input
          placeholder="Buscar por título, autor o categoría"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" disabled={isLoading}>
          Buscar
        </Button>
      </form>

      {isLoading ? (
        <p className="text-center text-slate-500">Cargando...</p>
      ) : books.length === 0 ? (
        <EmptyState title="Sin resultados" description="No se encontraron libros para tu búsqueda." />
      ) : (
        <div className="grid gap-4">
          {books.map((book) => {
            const available = book.copies.filter((copy) => copy.status === "DISPONIBLE").length;
            return (
              <Link key={book.id} href={`/catalogo/${book.id}`} className="block">
                <Card className="hover:border-blue-300">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-semibold text-slate-900">{book.title}</h2>
                      <p className="text-sm text-slate-500">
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
