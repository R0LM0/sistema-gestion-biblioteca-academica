"use client";

/**
 * Category management page for administrators.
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
import type { Category } from "@/types/domain";
import { Pencil, Trash2 } from "lucide-react";

const PAGE_SIZE = 10;

type CategoryListResponse = {
  categories: Category[];
  total: number;
  page: number;
  pageSize: number;
};

type CategoryFormState = {
  name: string;
  description: string;
};

export default function AdminCategoriesPage() {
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
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CategoryFormState>({ name: "", description: "" });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editForm, setEditForm] = useState<CategoryFormState>({ name: "", description: "" });
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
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

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("pageSize", String(PAGE_SIZE));
    if (searchQuery) params.set("search", searchQuery);

    try {
      const { data } = await apiClient<CategoryListResponse>(`/api/categories?${params.toString()}`);
      setCategories(data.categories);
      setTotal(data.total);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al cargar las categorías";
      toastError(message);
    } finally {
      setIsLoading(false);
    }
  }, [page, searchQuery, toastError]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handlePageChange = (newPage: number) => {
    updateUrlParams((params) => params.set("page", String(newPage)));
  };

  const openCreateModal = () => {
    setCreateForm({ name: "", description: "" });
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
      await apiClient<{ category: Category }>("/api/categories", {
        method: "POST",
        body: JSON.stringify({
          name: createForm.name.trim(),
          description: createForm.description.trim() || undefined,
        }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess("Categoría creada correctamente");
      setIsCreateOpen(false);
      fetchCategories();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al crear la categoría";
      setCreateError(message);
      toastError(message);
    } finally {
      setIsCreating(false);
    }
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setEditForm({ name: category.name, description: category.description ?? "" });
    setEditError("");
  };

  const handleEdit = async () => {
    if (!editingCategory) return;
    if (!editForm.name.trim()) {
      setEditError("El nombre es obligatorio");
      return;
    }
    setIsSavingEdit(true);
    setEditError("");
    try {
      await apiClient<{ category: Category }>(`/api/categories/${editingCategory.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editForm.name.trim(),
          description: editForm.description.trim() || undefined,
        }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess("Categoría actualizada correctamente");
      setEditingCategory(null);
      fetchCategories();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al actualizar la categoría";
      setEditError(message);
      toastError(message);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;
    setIsDeleting(true);
    try {
      await apiClient<{ category: Category }>(`/api/categories/${deletingCategory.id}`, {
        method: "DELETE",
      });
      toastSuccess("Categoría eliminada correctamente");
      setDeletingCategory(null);
      fetchCategories();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al eliminar la categoría";
      toastError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    { key: "name", header: "Nombre" },
    {
      key: "description",
      header: "Descripción",
      render: (category: Category) =>
        category.description || <span className="text-surface-400">—</span>,
    },
    {
      key: "actions",
      header: "Acciones",
      className: "w-40",
      render: (category: Category) => (
        <div className="flex items-center gap-2">
          <IconButton
            icon={<Pencil className="h-4 w-4" />}
            label="Editar categoría"
            onClick={() => openEditModal(category)}
          />
          <IconButton
            icon={<Trash2 className="h-4 w-4" />}
            label="Eliminar categoría"
            variant="danger"
            onClick={() => setDeletingCategory(category)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-surface-900">Categorías</h2>
        <Button size="sm" onClick={openCreateModal}>
          Nueva categoría
        </Button>
      </div>

      <Input
        label="Buscar"
        placeholder="Nombre de la categoría"
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        className="sm:w-72"
      />

      <Table
        data={categories}
        columns={columns}
        keyExtractor={(c) => c.id}
        isLoading={isLoading}
        emptyTitle="Sin categorías"
        emptyDescription="No se encontraron categorías con los filtros aplicados."
      />

      <TablePagination page={page} pageSize={PAGE_SIZE} total={total} onChangePage={handlePageChange} />

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Nueva categoría"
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
            placeholder="Nombre de la categoría"
            autoFocus
            required
          />
          <Input
            label="Descripción"
            value={createForm.description}
            onChange={(event) => setCreateForm((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="Descripción opcional"
          />
          {createError && <p className="text-sm text-danger-600">{createError}</p>}
        </div>
      </Modal>

      <Modal
        isOpen={!!editingCategory}
        onClose={() => setEditingCategory(null)}
        title="Editar categoría"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingCategory(null)} disabled={isSavingEdit}>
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
            placeholder="Nombre de la categoría"
            autoFocus
            required
          />
          <Input
            label="Descripción"
            value={editForm.description}
            onChange={(event) => setEditForm((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="Descripción opcional"
          />
          {editError && <p className="text-sm text-danger-600">{editError}</p>}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingCategory}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDelete}
        title="Eliminar categoría"
        description={`¿Estás seguro de que querés eliminar ${deletingCategory?.name}? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
