"use client";

/**
 * Book creation form for admin/librarian users.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Author, Category } from "@/types/domain";

export default function NewBookPage() {
  const router = useRouter();
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiClient<{ authors: Author[] }>("/api/authors?pageSize=100"),
      apiClient<{ categories: Category[] }>("/api/categories?pageSize=100"),
    ]).then(([a, c]) => {
      setAuthors(a.data.authors);
      setCategories(c.data.categories);
    });
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const body = {
      isbn: String(form.get("isbn")),
      title: String(form.get("title")),
      description: String(form.get("description") ?? ""),
      publishedYear: form.get("publishedYear") ? Number(form.get("publishedYear")) : undefined,
      authorId: String(form.get("authorId")),
      categoryId: String(form.get("categoryId")),
    };

    setIsLoading(true);
    try {
      await apiClient<{ book: unknown }>("/api/books", {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json" },
      });
      router.push("/libros");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear el libro");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Nuevo libro</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input name="isbn" label="ISBN" required />
        <Input name="title" label="Título" required />
        <Input name="description" label="Descripción" />
        <Input name="publishedYear" label="Año de publicación" type="number" />
        <div className="flex flex-col gap-1">
          <label htmlFor="authorId" className="text-sm font-medium text-slate-700">
            Autor
          </label>
          <select
            id="authorId"
            name="authorId"
            required
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Seleccionar autor</option>
            {authors.map((author) => (
              <option key={author.id} value={author.id}>
                {author.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="categoryId" className="text-sm font-medium text-slate-700">
            Categoría
          </label>
          <select
            id="categoryId"
            name="categoryId"
            required
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Seleccionar categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => router.push("/libros")}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Guardar
          </Button>
        </div>
      </form>
    </Card>
  );
}
