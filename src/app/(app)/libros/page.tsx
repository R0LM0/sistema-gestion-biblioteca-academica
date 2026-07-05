"use client";

/**
 * Admin/librarian book list with a link to create a new book.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Book } from "@/types/domain";

export default function BooksPage() {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiClient<{ books: Book[]; total: number }>("/api/books?pageSize=100")
      .then(({ data }) => setBooks(data.books))
      .finally(() => setIsLoading(false));
  }, []);

  const canManage = user?.role === "ADMIN" || user?.role === "BIBLIOTECARIO";

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-surface-900">Libros</h1>
        {canManage && (
          <Link href="/libros/nuevo">
            <Button size="sm">Nuevo libro</Button>
          </Link>
        )}
      </div>

      {isLoading ? (
        <Spinner className="mx-auto mt-12 block" />
      ) : books.length === 0 ? (
        <EmptyState title="Sin libros" description="Todavía no hay libros cargados." />
      ) : (
        <div className="grid gap-3">
          {books.map((book) => (
            <Card key={book.id} className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-surface-900">{book.title}</h2>
                <p className="text-sm text-surface-500">
                  {book.author.name} · {book.isbn}
                </p>
              </div>
              <Badge color={book.isActive ? "success" : "neutral"}>
                {book.isActive ? "Activo" : "Inactivo"}
              </Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
