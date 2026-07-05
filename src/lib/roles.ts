import type { Role } from "@/types/auth";

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrador",
  BIBLIOTECARIO: "Bibliotecario",
  ESTUDIANTE: "Estudiante",
};

export const ROLES: Role[] = ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"];
