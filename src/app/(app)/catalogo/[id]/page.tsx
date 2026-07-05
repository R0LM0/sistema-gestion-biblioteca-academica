"use client";

/**
 * Book detail page including copies and availability.
 */

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoanModal } from "@/components/loans/LoanModal";
import { BookCover } from "@/components/books/BookCover";
import type { Book } from "@/types/domain";
import type { BadgeColor } from "@/components/ui/Badge";

const COPY_COLORS: Record<string, BadgeColor> = {
  DISPONIBLE: "success",
  PRESTADO: "warning",
  DAÑADO: "danger",
  PERDIDO: "danger",
};

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCopyId, setSelectedCopyId] = useState<string | null>(null);
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);

  const canLend = user?.role === "ADMIN" || user?.role === "BIBLIOTECARIO";

  useEffect(() => {
    apiClient<{ book: Book }>(`/api/books/${id}`)
      .then(({ data }) => setBook(data.book))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleOpenLoanModal = (copyId: string) => {
    setSelectedCopyId(copyId);
    setIsLoanModalOpen(true);
  };

  const handleCloseLoanModal = () => {
    setIsLoanModalOpen(false);
    setSelectedCopyId(null);
  };

  if (isLoading) return <Spinner className="mx-auto mt-12 block" />;
  if (!book) return <EmptyState title="Libro no encontrado" description="El libro que buscás no existe." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 md:flex-row">
        <BookCover
          isbn={book.isbn}
          title={book.title}
          size="lg"
          className="mx-auto w-40 shrink-0 sm:w-48 md:mx-0 md:w-56"
        />

        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-surface-900">{book.title}</h1>
            <p className="text-surface-600">
              {book.author.name} · {book.category.name}
            </p>
            <p className="mt-2 text-sm text-surface-500">
              ISBN: {book.isbn}
              {book.publishedYear ? ` · ${book.publishedYear}` : ""}
            </p>
          </div>

          {book.description && (
            <div className="rounded-lg border border-surface-200 bg-surface-0 p-4 shadow-sm">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-surface-500">
                Sinopsis
              </h2>
              <p className="text-surface-700">{book.description}</p>
            </div>
          )}
        </div>
      </div>

      <Card>
        <h2 className="mb-4 font-semibold text-surface-900">Ejemplares</h2>
        {book.copies.length === 0 ? (
          <EmptyState title="Sin ejemplares" description="Este libro aún no tiene copias registradas." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {book.copies.map((copy) => (
              <li key={copy.id} className="flex items-center justify-between py-3">
                <span className="text-sm font-medium text-surface-700">{copy.code}</span>
                <div className="flex items-center gap-2">
                  <Badge color={COPY_COLORS[copy.status] ?? "neutral"}>{copy.status}</Badge>
                  {canLend && copy.status === "DISPONIBLE" && (
                    <Button
                      size="sm"
                      onClick={() => handleOpenLoanModal(copy.id)}
                    >
                      Prestar esta copia
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <LoanModal
        isOpen={isLoanModalOpen}
        onClose={handleCloseLoanModal}
        preselectedCopyId={selectedCopyId ?? undefined}
        preselectedBookId={book.id}
      />
    </div>
  );
}
