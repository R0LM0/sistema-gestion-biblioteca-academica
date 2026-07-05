import "server-only";

/**
 * Dashboard aggregation service: compute library KPIs.
 */

import { prisma } from "@/server/config/prisma";

export type DashboardSummary = {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  loanedCopies: number;
  activeLoans: number;
  overdueLoans: number;
  totalUsers: number;
};

/**
 * Return aggregate totals for the dashboard.
 */
export async function getSummary(): Promise<DashboardSummary> {
  const now = new Date();

  const [
    totalBooks,
    totalCopies,
    availableCopies,
    loanedCopies,
    activeLoans,
    overdueLoans,
    totalUsers,
  ] = await Promise.all([
    prisma.book.count(),
    prisma.bookCopy.count(),
    prisma.bookCopy.count({ where: { status: "DISPONIBLE" } }),
    prisma.bookCopy.count({ where: { status: "PRESTADO" } }),
    prisma.loan.count({ where: { status: "ACTIVO" } }),
    prisma.loan.count({ where: { status: "ACTIVO", dueDate: { lt: now } } }),
    prisma.user.count(),
  ]);

  return {
    totalBooks,
    totalCopies,
    availableCopies,
    loanedCopies,
    activeLoans,
    overdueLoans,
    totalUsers,
  };
}
