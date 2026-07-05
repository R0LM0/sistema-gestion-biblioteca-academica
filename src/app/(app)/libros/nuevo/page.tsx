"use client";

/**
 * Book creation form for admin/librarian users.
 */

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Combobox } from "@/components/ui/Combobox";
import { useToast } from "@/components/ui/ToastProvider";
import { AuthorModal } from "@/components/books/AuthorModal";
import { CategoryModal } from "@/components/books/CategoryModal";
import type { Author, Category, Book } from "@/types/domain";

type BookFormData = {
  isbn: string;
  title: string;
  description: string;
  publishedYear: string;
  authorId: string;
  categoryId: string;
  initialCopies: string;
};

type FormErrors = Partial<Record<keyof BookFormData, string>>;

const INITIAL_FORM_DATA: BookFormData = {
  isbn: "",
  title: "",
  description: "",
  publishedYear: "",
  authorId: "",
  categoryId: "",
  initialCopies: "1",
};

export default function NewBookPage() {
  const router = useRouter();
  const { success: toastSuccess } = useToast();
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [generatedCodes, setGeneratedCodes] = useState<string[]>([]);
  const [showCodesModal, setShowCodesModal] = useState(false);
  const [isAuthorModalOpen, setIsAuthorModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [formData, setFormData] = useState<BookFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof BookFormData, boolean>>>({});

  useEffect(() => {
    Promise.all([
      apiClient<{ authors: Author[] }>("/api/authors?pageSize=100"),
      apiClient<{ categories: Category[] }>("/api/categories?pageSize=100"),
    ]).then(([a, c]) => {
      setAuthors(a.data.authors);
      setCategories(c.data.categories);
    });
  }, []);

  const authorOptions = useMemo(
    () => authors.map((author) => ({ value: author.id, label: author.name })),
    [authors],
  );

  const categoryOptions = useMemo(
    () => categories.map((category) => ({ value: category.id, label: category.name })),
    [categories],
  );

  function validate(values: BookFormData): FormErrors {
    const next: FormErrors = {};
    if (!values.isbn.trim()) next.isbn = "El ISBN es obligatorio";
    if (!values.title.trim()) next.title = "El título es obligatorio";
    if (!values.authorId) next.authorId = "Seleccioná un autor";
    if (!values.categoryId) next.categoryId = "Seleccioná una categoría";
    if (!values.initialCopies.trim()) {
      next.initialCopies = "La cantidad inicial es obligatoria";
    } else {
      const copies = Number(values.initialCopies);
      if (Number.isNaN(copies) || copies < 0 || copies > 100) {
        next.initialCopies = "Debe ser un número entre 0 y 100";
      }
    }
    if (values.publishedYear.trim()) {
      const year = Number(values.publishedYear);
      if (Number.isNaN(year) || year < 1000 || year > 9999) {
        next.publishedYear = "Año inválido";
      }
    }
    return next;
  }

  function updateField(field: keyof BookFormData, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const validationErrors = validate(formData);
    setErrors(validationErrors);
    setTouched({
      isbn: true,
      title: true,
      authorId: true,
      categoryId: true,
      initialCopies: true,
      publishedYear: true,
      description: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorField = Object.keys(validationErrors)[0] as keyof BookFormData;
      document.getElementById(firstErrorField)?.focus();
      return;
    }

    const body = {
      isbn: formData.isbn.trim(),
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      publishedYear: formData.publishedYear ? Number(formData.publishedYear) : undefined,
      authorId: formData.authorId,
      categoryId: formData.categoryId,
      initialCopies: Number(formData.initialCopies || "1"),
    };

    setIsLoading(true);
    try {
      const { data } = await apiClient<{ book: Book; copies: { code: string }[] }>("/api/books", {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess(`Libro "${data.book.title}" creado correctamente`);
      const codes = data.copies.map((copy) => copy.code);
      if (codes.length > 0) {
        setGeneratedCodes(codes);
        setShowCodesModal(true);
      } else {
        router.push("/libros");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al crear el libro";
      setError(message === "ISBN already exists" ? "Ya existe un libro con ese ISBN." : message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleAuthorCreated(author: Author) {
    setAuthors((prev) => [...prev, author]);
    updateField("authorId", author.id);
  }

  function handleCategoryCreated(category: Category) {
    setCategories((prev) => [...prev, category]);
    updateField("categoryId", category.id);
  }

  const showFieldError = (field: keyof BookFormData) =>
    touched[field] ? errors[field] : undefined;

  return (
    <>
      <Card className="max-w-2xl">
        <h1 className="mb-4 text-2xl font-bold text-surface-900">Nuevo libro</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="isbn"
            name="isbn"
            label="ISBN"
            placeholder="Ej.: 978-84-08-04364-5"
            required
            autoFocus
            value={formData.isbn}
            onChange={(event) => updateField("isbn", event.target.value)}
            error={showFieldError("isbn")}
          />
          <p className="text-xs text-surface-500">
            Código ISBN del libro (lo provee la editorial). Los códigos de ejemplar se generan automáticamente al guardar.
          </p>
          <Input
            id="title"
            name="title"
            label="Título"
            required
            value={formData.title}
            onChange={(event) => updateField("title", event.target.value)}
            error={showFieldError("title")}
          />
          <Input
            id="description"
            name="description"
            label="Descripción"
            value={formData.description}
            onChange={(event) => updateField("description", event.target.value)}
            error={showFieldError("description")}
          />
          <Input
            id="publishedYear"
            name="publishedYear"
            label="Año de publicación"
            type="number"
            value={formData.publishedYear}
            onChange={(event) => updateField("publishedYear", event.target.value)}
            error={showFieldError("publishedYear")}
          />
          <Input
            id="initialCopies"
            name="initialCopies"
            label="Número de copias iniciales"
            type="number"
            min={0}
            max={100}
            value={formData.initialCopies}
            onChange={(event) => updateField("initialCopies", event.target.value)}
            required
            error={showFieldError("initialCopies")}
          />

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium text-surface-700">Autor</label>
              <Combobox
                options={authorOptions}
                value={formData.authorId}
                onChange={(value) => updateField("authorId", value)}
                placeholder="Seleccionar autor"
                searchPlaceholder="Buscar autor..."
                emptyMessage="No se encontraron autores"
              />
              {showFieldError("authorId") && (
                <p className="mt-1 text-sm text-danger-600">{showFieldError("authorId")}</p>
              )}
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsAuthorModalOpen(true)}
              className="mb-0.5"
            >
              + Nuevo
            </Button>
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium text-surface-700">Categoría</label>
              <Combobox
                options={categoryOptions}
                value={formData.categoryId}
                onChange={(value) => updateField("categoryId", value)}
                placeholder="Seleccionar categoría"
                searchPlaceholder="Buscar categoría..."
                emptyMessage="No se encontraron categorías"
              />
              {showFieldError("categoryId") && (
                <p className="mt-1 text-sm text-danger-600">{showFieldError("categoryId")}</p>
              )}
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsCategoryModalOpen(true)}
              className="mb-0.5"
            >
              + Nuevo
            </Button>
          </div>

          {error && <p className="text-sm text-danger-600">{error}</p>}
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={() => router.push("/libros")}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isLoading}>Guardar</Button>
          </div>
        </form>
      </Card>

      <Modal
        isOpen={showCodesModal}
        onClose={() => {
          setShowCodesModal(false);
          router.push("/libros");
        }}
        title="Códigos de ejemplar generados"
        footer={
          <Button
            onClick={() => {
              setShowCodesModal(false);
              router.push("/libros");
            }}
          >
            Continuar
          </Button>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-surface-600">
            Se generaron {generatedCodes.length} código{generatedCodes.length !== 1 && "s"} de ejemplar automáticamente. Estos son los códigos internos de biblioteca; el ISBN del libro lo cargaste manualmente.
          </p>
          <ul className="divide-y divide-surface-100 rounded-md border border-surface-200">
            {generatedCodes.map((code) => (
              <li key={code} className="px-3 py-2 font-mono text-sm text-surface-800">
                {code}
              </li>
            ))}
          </ul>
        </div>
      </Modal>

      <AuthorModal
        isOpen={isAuthorModalOpen}
        onClose={() => setIsAuthorModalOpen(false)}
        onCreated={handleAuthorCreated}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onCreated={handleCategoryCreated}
      />
    </>
  );
}
