"use client";

/**
 * Inline modal to create a new author from the book form.
 */

import { useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import type { Author } from "@/types/domain";

export type AuthorModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (author: Author) => void;
};

export function AuthorModal({ isOpen, onClose, onCreated }: AuthorModalProps) {
  const { success: toastSuccess, error: toastError } = useToast();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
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
      const { data } = await apiClient<{ author: Author }>("/api/authors", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), bio: bio.trim() || undefined }),
        headers: { "Content-Type": "application/json" },
      });
      toastSuccess("Autor creado correctamente");
      onCreated(data.author);
      setName("");
      setBio("");
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al crear el autor";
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
      title="Nuevo autor"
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
          placeholder="Nombre del autor"
          autoFocus
          required
        />
        <Input
          label="Biografía"
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          placeholder="Biografía opcional"
        />
        {error && <p className="text-sm text-danger-600">{error}</p>}
      </div>
    </Modal>
  );
}
