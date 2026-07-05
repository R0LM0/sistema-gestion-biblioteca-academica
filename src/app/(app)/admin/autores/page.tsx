"use client";

/**
 * Author management page for administrators.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { useToast } from "@/components/ui/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Table } from "@/components/ui/Table";
import { TablePagination } from "@/components/ui/TablePagination";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { IconButton } from "@/components/ui/IconButton";
import type { Author } from "@/types/domain";
import { Pencil, Trash2 } from "lucide-react";

const PAGE_SIZE = 10;

type AuthorListResponse = {
  authors: Author[];
  total: number;
  page: number;
  pageSize: number;
};

type AuthorFormState = {
  name: string;
  bio: string;
};

export default function AdminAuthorsPage() {
  const { success: toastSuccess, error: toastError } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = useMemo(
    () => Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
    [searchParams],
  );
  const searchQuery = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<AuthorFormState>({ name: "", bio: "" });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [editForm, setEditForm] = useState<AuthorFormState>({ name: "", bio: "" });
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  const [deletingAuthor, setDeletingAuthor] = useState<Author | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const updateUrlParams = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      updater(params);
      router.replace(`${pathname}?${params.toString()}`);
    },
    [pathname, router, searchParams],
  );

  // Debounce search input and sync it with the URL.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      updateUrlParams((params) => {
        if (searchInput.trim()) {
          params.set("search", searchInput.trim());
        } else {
          params.delete("search");
        }
        params.set("page", "1");
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, updateUrlParams]);

  const fetchAuthors = useCallback(async () => {
    setIsLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("pageSize", String(PAGE_SIZE));
    if (searchQuery) params.set("search", searchQuery);

    try {
      const { data } = await apiClient<AuthorListResponse>(`/api/authors?${params.toString()}`);
      setAuthors(data.authors);
      setTotal(data.total);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al cargar los autores";
      toastError(message);
    } finally {
      setIsLoading(false);
    }
  }, [page, searchQuery, toastError]);

  useEffect(() => {
    fetchAuthors();
  }, [fetchAuthors]);

  const handlePageChange = (newPage: number) => {
    updateUrlParams((params) => params.set("page", String(newPage)));
  };

  const openCreateModal = () => {
    setCreateForm({ name: "", bio: "" });
    setCreateError("");
    setIsCreateOpen(true);
  };

  const handleCreate = async () => {
    if (!createForm.name.trim()) {
      setCreateError("El nombre es obligatorio");
      return;
    }
    setIsCreating(true);
    setCreateError("");
    try {
      await apiClient<{ author: Author }>("/api/authors", {
        method: "POST",
        body: JSON.stringify({
          name: createForm.name.trim(),
          bio: createForm.bio.trim() || undefined,
        }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess("Autor creado correctamente");
      setIsCreateOpen(false);
      fetchAuthors();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al crear el autor";
      setCreateError(message);
      toastError(message);
    } finally {
      setIsCreating(false);
    }
  };

  const openEditModal = (author: Author) => {
    setEditingAuthor(author);
    setEditForm({ name: author.name, bio: author.bio ?? "" });
    setEditError("");
  };

  const handleEdit = async () => {
    if (!editingAuthor) return;
    if (!editForm.name.trim()) {
      setEditError("El nombre es obligatorio");
      return;
    }
    setIsSavingEdit(true);
    setEditError("");
    try {
      await apiClient<{ author: Author }>(`/api/authors/${editingAuthor.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editForm.name.trim(),
          bio: editForm.bio.trim() || undefined,
        }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess("Autor actualizado correctamente");
      setEditingAuthor(null);
      fetchAuthors();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al actualizar el autor";
      setEditError(message);
      toastError(message);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingAuthor) return;
    setIsDeleting(true);
    try {
      await apiClient<{ author: Author }>(`/api/authors/${deletingAuthor.id}`, {
        method: "DELETE",
      });
      toastSuccess("Autor eliminado correctamente");
      setDeletingAuthor(null);
      fetchAuthors();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al eliminar el autor";
      toastError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    { key: "name", header: "Nombre" },
    {
      key: "bio",
      header: "Biografía",
      render: (author: Author) => author.bio || <span className="text-surface-400">—</span>,
    },
    {
      key: "actions",
      header: "Acciones",
      className: "w-40",
      render: (author: Author) => (
        <div className="flex items-center gap-2">
          <IconButton
            icon={<Pencil className="h-4 w-4" />}
            label="Editar autor"
            onClick={() => openEditModal(author)}
          />
          <IconButton
            icon={<Trash2 className="h-4 w-4" />}
            label="Eliminar autor"
            variant="danger"
            onClick={() => setDeletingAuthor(author)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-surface-900">Autores</h2>
        <Button size="sm" onClick={openCreateModal}>
          Nuevo autor
        </Button>
      </div>

      <Input
        label="Buscar"
        placeholder="Nombre del autor"
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        className="sm:w-72"
      />

      <Table
        data={authors}
        columns={columns}
        keyExtractor={(a) => a.id}
        isLoading={isLoading}
        emptyTitle="Sin autores"
        emptyDescription="No se encontraron autores con los filtros aplicados."
      />

      <TablePagination page={page} pageSize={PAGE_SIZE} total={total} onChangePage={handlePageChange} />

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Nuevo autor"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)} disabled={isCreating}>
              Cancelar
            </Button>
            <Button onClick={handleCreate} isLoading={isCreating}>
              Guardar
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Nombre"
            value={createForm.name}
            onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Nombre del autor"
            autoFocus
            required
          />
          <Input
            label="Biografía"
            value={createForm.bio}
            onChange={(event) => setCreateForm((prev) => ({ ...prev, bio: event.target.value }))}
            placeholder="Biografía opcional"
          />
          {createError && <p className="text-sm text-danger-600">{createError}</p>}
        </div>
      </Modal>

      <Modal
        isOpen={!!editingAuthor}
        onClose={() => setEditingAuthor(null)}
        title="Editar autor"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingAuthor(null)} disabled={isSavingEdit}>
              Cancelar
            </Button>
            <Button onClick={handleEdit} isLoading={isSavingEdit}>
              Guardar
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Nombre"
            value={editForm.name}
            onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="Nombre del autor"
            autoFocus
            required
          />
          <Input
            label="Biografía"
            value={editForm.bio}
            onChange={(event) => setEditForm((prev) => ({ ...prev, bio: event.target.value }))}
            placeholder="Biografía opcional"
          />
          {editError && <p className="text-sm text-danger-600">{editError}</p>}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingAuthor}
        onClose={() => setDeletingAuthor(null)}
        onConfirm={handleDelete}
        title="Eliminar autor"
        description={`¿Estás seguro de que querés eliminar a ${deletingAuthor?.name}? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
