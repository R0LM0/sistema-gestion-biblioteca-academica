"use client";

/**
 * User management page for administrators.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Table } from "@/components/ui/Table";
import { TablePagination } from "@/components/ui/TablePagination";
import { Badge } from "@/components/ui/Badge";
import { ROLE_LABELS, ROLES } from "@/lib/roles";
import { IconButton } from "@/components/ui/IconButton";
import type { UserWithoutPassword, Role } from "@/types/auth";
import { Pencil, Power, PowerOff } from "lucide-react";

const PAGE_SIZE = 10;

type UserListResponse = {
  users: UserWithoutPassword[];
  total: number;
  page: number;
  pageSize: number;
};

function RoleSelect({
  label,
  value,
  onChange,
  includeEmpty = false,
  emptyLabel = "Todos los roles",
  disabled = false,
}: {
  label?: string;
  value: Role | "";
  onChange: (value: Role | "") => void;
  includeEmpty?: boolean;
  emptyLabel?: string;
  disabled?: boolean;
}) {
  const selectId = label ? `role-select-${label}` : undefined;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-surface-700">
          {label}
        </label>
      )}
      <select
        id={selectId}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as Role | "")}
        className="rounded-md border border-surface-300 bg-surface-0 px-3 py-2 text-sm text-surface-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:cursor-not-allowed disabled:bg-surface-100 disabled:opacity-60"
      >
        {includeEmpty && <option value="">{emptyLabel}</option>}
        {ROLES.map((role) => (
          <option key={role} value={role}>
            {ROLE_LABELS[role]}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = useMemo(
    () => Math.max(1, parseInt(searchParams.get("page") ?? "1", 10)),
    [searchParams],
  );
  const roleFilter = (searchParams.get("role") as Role | "") ?? "";
  const searchQuery = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [users, setUsers] = useState<UserWithoutPassword[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "ESTUDIANTE" as Role,
    isActive: true,
  });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [editingUser, setEditingUser] = useState<UserWithoutPassword | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState<Role>("ESTUDIANTE");
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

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

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("pageSize", String(PAGE_SIZE));
    if (searchQuery) params.set("search", searchQuery);
    if (roleFilter) params.set("role", roleFilter);

    try {
      const { data } = await apiClient<UserListResponse>(`/api/users?${params.toString()}`);
      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al cargar los usuarios";
      toastError(message);
    } finally {
      setIsLoading(false);
    }
  }, [page, roleFilter, searchQuery, toastError]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleFilterChange = (value: Role | "") => {
    updateUrlParams((params) => {
      if (value) params.set("role", value);
      else params.delete("role");
      params.set("page", "1");
    });
  };

  const handlePageChange = (newPage: number) => {
    updateUrlParams((params) => params.set("page", String(newPage)));
  };

  const openCreateModal = () => {
    setCreateForm({ name: "", email: "", password: "", role: "ESTUDIANTE", isActive: true });
    setCreateError("");
    setIsCreateOpen(true);
  };

  const handleCreate = async () => {
    if (!createForm.name.trim() || !createForm.email.trim() || !createForm.password) {
      setCreateError("Completa todos los campos obligatorios");
      return;
    }
    setIsCreating(true);
    setCreateError("");
    try {
      await apiClient<{ user: UserWithoutPassword }>("/api/users", {
        method: "POST",
        body: JSON.stringify({
          name: createForm.name.trim(),
          email: createForm.email.trim(),
          password: createForm.password,
          role: createForm.role,
          isActive: createForm.isActive,
        }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess("Usuario creado correctamente");
      setIsCreateOpen(false);
      fetchUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al crear el usuario";
      setCreateError(message);
      toastError(message);
    } finally {
      setIsCreating(false);
    }
  };

  const openEditModal = (user: UserWithoutPassword) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditRole(user.role);
    setEditError("");
  };

  const handleEdit = async () => {
    if (!editingUser) return;
    if (!editName.trim()) {
      setEditError("El nombre es obligatorio");
      return;
    }
    setIsSavingEdit(true);
    setEditError("");
    try {
      await apiClient<{ user: UserWithoutPassword }>(`/api/users/${editingUser.id}`, {
        method: "PUT",
        body: JSON.stringify({ name: editName.trim(), role: editRole }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess("Usuario actualizado correctamente");
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al actualizar el usuario";
      setEditError(message);
      toastError(message);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleStatus = async (targetUser: UserWithoutPassword) => {
    const nextStatus = !targetUser.isActive;
    try {
      await apiClient<{ user: UserWithoutPassword }>(`/api/users/${targetUser.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextStatus }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess(nextStatus ? "Usuario activado" : "Usuario desactivado");
      fetchUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al cambiar el estado";
      toastError(message);
    }
  };

  const isSelf = (targetUser: UserWithoutPassword) => currentUser?.id === targetUser.id;

  const columns = [
    { key: "name", header: "Nombre" },
    { key: "email", header: "Email" },
    {
      key: "role",
      header: "Rol",
      render: (u: UserWithoutPassword) => ROLE_LABELS[u.role],
    },
    {
      key: "isActive",
      header: "Estado",
      render: (u: UserWithoutPassword) => (
        <Badge color={u.isActive ? "success" : "neutral"}>
          {u.isActive ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Acciones",
      className: "w-48",
      render: (u: UserWithoutPassword) => (
        <div className="flex items-center gap-2">
          <IconButton
            icon={<Pencil className="h-4 w-4" />}
            label="Editar usuario"
            onClick={() => openEditModal(u)}
          />
          <IconButton
            icon={u.isActive ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
            label={u.isActive ? "Desactivar usuario" : "Activar usuario"}
            variant={u.isActive ? "danger" : "primary"}
            onClick={() => handleToggleStatus(u)}
            disabled={isSelf(u)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-surface-900">Usuarios</h2>
        <Button size="sm" onClick={openCreateModal}>
          Nuevo usuario
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input
          label="Buscar"
          placeholder="Nombre o email"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          className="sm:w-72"
        />
        <RoleSelect
          label="Rol"
          value={roleFilter}
          onChange={handleRoleFilterChange}
          includeEmpty
          emptyLabel="Todos los roles"
        />
      </div>

      <Table
        data={users}
        columns={columns}
        keyExtractor={(u) => u.id}
        isLoading={isLoading}
        emptyTitle="Sin usuarios"
        emptyDescription="No se encontraron usuarios con los filtros aplicados."
      />

      <TablePagination page={page} pageSize={PAGE_SIZE} total={total} onChangePage={handlePageChange} />

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Nuevo usuario"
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
            placeholder="Nombre completo"
            autoFocus
            required
          />
          <Input
            label="Email"
            type="email"
            value={createForm.email}
            onChange={(event) => setCreateForm((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="usuario@ejemplo.com"
            required
          />
          <Input
            label="Contraseña"
            type="password"
            value={createForm.password}
            onChange={(event) => setCreateForm((prev) => ({ ...prev, password: event.target.value }))}
            placeholder="Mínimo 8 caracteres"
            required
          />
          <RoleSelect
            label="Rol"
            value={createForm.role}
            onChange={(value) => setCreateForm((prev) => ({ ...prev, role: value as Role }))}
          />
          <label className="flex items-center gap-2 text-sm text-surface-700">
            <input
              type="checkbox"
              checked={createForm.isActive}
              onChange={(event) => setCreateForm((prev) => ({ ...prev, isActive: event.target.checked }))}
              className="h-4 w-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500"
            />
            Activo
          </label>
          {createError && <p className="text-sm text-danger-600">{createError}</p>}
        </div>
      </Modal>

      <Modal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        title="Editar usuario"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingUser(null)} disabled={isSavingEdit}>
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
            value={editName}
            onChange={(event) => setEditName(event.target.value)}
            placeholder="Nombre completo"
            autoFocus
            required
          />
          <RoleSelect
            label="Rol"
            value={editRole}
            onChange={(value) => setEditRole(value as Role)}
          />
          {editError && <p className="text-sm text-danger-600">{editError}</p>}
        </div>
      </Modal>
    </div>
  );
}
