"use client";

/**
 * Reusable modal to register a new loan.
 */

import { useEffect, useMemo, useState, useCallback } from "react";
import { apiClient } from "@/lib/apiClient";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Combobox } from "@/components/ui/Combobox";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/ToastProvider";
import type { UserWithoutPassword } from "@/types/auth";
import type { Book, BookCopy, Loan } from "@/types/domain";

export type LoanModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  preselectedCopyId?: string;
  preselectedBookId?: string;
};

const PAGE_SIZE_USERS = 20;
const PAGE_SIZE_COPIES = 100;

function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function LoanModal({
  isOpen,
  onClose,
  onSuccess,
  preselectedCopyId,
  preselectedBookId,
}: LoanModalProps) {
  const { success: toastSuccess, error: toastError } = useToast();

  const [userId, setUserId] = useState("");
  const [bookCopyId, setBookCopyId] = useState(preselectedCopyId ?? "");
  const [dueDate, setDueDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 14);
    return formatDateInput(date);
  });

  const [users, setUsers] = useState<UserWithoutPassword[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [debouncedUserSearch, setDebouncedUserSearch] = useState("");
  const [copies, setCopies] = useState<(BookCopy & { book: Book })[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isLoadingCopies, setIsLoadingCopies] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form when the modal opens or the preselected copy changes.
  useEffect(() => {
    if (!isOpen) return;
    setUserId("");
    setBookCopyId(preselectedCopyId ?? "");
    const date = new Date();
    date.setDate(date.getDate() + 14);
    setDueDate(formatDateInput(date));
  }, [isOpen, preselectedCopyId]);

  const fetchUsers = useCallback(async (search: string) => {
    setIsLoadingUsers(true);
    try {
      const { data } = await apiClient<{
        users: UserWithoutPassword[];
        total: number;
      }>(`/api/users?search=${encodeURIComponent(search)}&pageSize=${PAGE_SIZE_USERS}`);
      setUsers(data.users);
    } catch {
      setUsers([]);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  const fetchCopies = useCallback(async () => {
    setIsLoadingCopies(true);
    try {
      const params = new URLSearchParams({
        status: "DISPONIBLE",
        pageSize: String(PAGE_SIZE_COPIES),
      });
      if (preselectedBookId) {
        params.set("bookId", preselectedBookId);
      }
      const { data } = await apiClient<{
        copies: (BookCopy & { book: Book })[];
        total: number;
      }>(`/api/book-copies?${params.toString()}`);
      setCopies(data.copies);
    } catch {
      setCopies([]);
    } finally {
      setIsLoadingCopies(false);
    }
  }, [preselectedBookId]);

  // Debounce user search input by 300ms.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedUserSearch(userSearch), 300);
    return () => clearTimeout(timer);
  }, [userSearch]);

  useEffect(() => {
    if (isOpen) {
      void fetchCopies();
    }
  }, [isOpen, fetchCopies]);

  useEffect(() => {
    if (isOpen) {
      void fetchUsers(debouncedUserSearch);
    }
  }, [isOpen, debouncedUserSearch, fetchUsers]);

  const userOptions = useMemo(
    () =>
      users.map((user) => ({
        value: user.id,
        label: `${user.name} (${user.email})`,
      })),
    [users],
  );

  const copyOptions = useMemo(
    () =>
      copies.map((copy) => ({
        value: copy.id,
        label: `${copy.code} - ${copy.book.title}`,
      })),
    [copies],
  );

  const selectedCopyLabel = useMemo(() => {
    const copy = copies.find((item) => item.id === bookCopyId);
    return copy ? `${copy.code} - ${copy.book.title}` : "";
  }, [copies, bookCopyId]);

  const handleSubmit = async () => {
    if (!userId || !bookCopyId || !dueDate) return;

    setIsSubmitting(true);
    try {
      const dueDateTime = new Date(dueDate);
      dueDateTime.setHours(23, 59, 59, 999);
      await apiClient<{ loan: Loan }>("/api/loans", {
        method: "POST",
        body: JSON.stringify({
          userId,
          bookCopyId,
          dueDate: dueDateTime.toISOString(),
        }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess("Préstamo registrado correctamente");
      onSuccess?.();
      onClose();
    } catch (error) {
      toastError(error instanceof Error ? error.message : "Error al registrar el préstamo");
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit = Boolean(userId && bookCopyId && dueDate);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrar préstamo"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} isLoading={isSubmitting} disabled={!canSubmit}>
            Registrar préstamo
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-surface-700">Usuario</label>
          <Combobox
            options={userOptions}
            value={userId}
            onChange={setUserId}
            onSearchChange={(search) => setUserSearch(search)}
            placeholder="Buscar usuario..."
            searchPlaceholder="Escribí nombre o email..."
            isLoading={isLoadingUsers}
            emptyMessage="No se encontraron usuarios."
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-surface-700">Ejemplar</label>
          {preselectedCopyId ? (
            <div className="rounded-md border border-surface-300 bg-surface-50 px-3 py-2 text-sm text-surface-700">
              {selectedCopyLabel || <Spinner className="h-4 w-4" />}
            </div>
          ) : (
            <Combobox
              options={copyOptions}
              value={bookCopyId}
              onChange={setBookCopyId}
              placeholder="Buscar ejemplar disponible..."
              searchPlaceholder="Escribí código o título..."
              isLoading={isLoadingCopies}
              emptyMessage="No hay ejemplares disponibles."
            />
          )}
        </div>

        <Input
          type="date"
          label="Fecha de vencimiento"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          min={formatDateInput(new Date())}
        />
      </div>
    </Modal>
  );
}
