/**
 * Shared auth types used by the server and the client.
 */

export const ROLE = ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"] as const;

export type Role = (typeof ROLE)[number];

export type UserWithoutPassword = {
  id: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type AuthenticatedContext = {
  userId: string;
  email: string;
  role: Role;
};
