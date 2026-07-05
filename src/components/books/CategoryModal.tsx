"use client";

/**
 * Inline modal to create a new category from the book form.
 */

import { useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import type { Category } from "@/types/domain";

export type CategoryModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (category: Category) => void;
};

export function CategoryModal({ isOpen, onClose, onCreated }: CategoryModalProps) {
  const { success: toastSuccess, error: toastError } = useToast();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("El nombre es obligatorio");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      const { data } = await apiClient<{ category: Category }>("/api/categories", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
        }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess("Categoría creada correctamente");
      onCreated(data.category);
      setName("");
      setDescription("");
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al crear la categoría";
      setError(message);
      toastError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nueva categoría"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} isLoading={isSubmitting} disabled={!name.trim()}>
            Guardar
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          label="Nombre"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nombre de la categoría"
          autoFocus
          required
        />
        <Input
          label="Descripción"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Descripción opcional"
        />
        {error && <p className="text-sm text-danger-600">{error}</p>}
      </div>
    </Modal>
  );
}
