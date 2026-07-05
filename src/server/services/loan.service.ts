import "server-only";

import type { Prisma, LoanStatus } from "@prisma/client";
import { prisma } from "@/server/config/prisma";
import { AppError } from "@/server/utils/AppError";

const LOAN_DAYS = 14;
const MAX_ACTIVE_LOANS = 3;

const detailInclude = {
  user: true,
  bookCopy: { include: { book: true } },
};

export type LoanFilters = {
  status?: string;
  userId?: string;
  search?: string;
  page: number;
  pageSize: number;
};

/**
 * Count active loans for a user.
 */
export async function countActiveByUser(userId: string): Promise<number> {
  return prisma.loan.count({
    where: { userId, status: "ACTIVO" },
  });
}

async function ensureUserCanBorrow(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(404, "User not found");
  if (!user.isActive) throw new AppError(400, "User is inactive");

  const activeCount = await countActiveByUser(userId);
  if (activeCount >= MAX_ACTIVE_LOANS) {
    throw new AppError(409, "User has reached the maximum of 3 active loans");
  }
}

async function ensureCopyAvailable(bookCopyId: string) {
  const copy = await prisma.bookCopy.findUnique({
    where: { id: bookCopyId },
    include: { book: true },
  });
  if (!copy) throw new AppError(404, "Book copy not found");
  if (copy.status !== "DISPONIBLE") {
    throw new AppError(409, "Book copy is not available");
  }
  if (!copy.book.isActive) {
    throw new AppError(409, "Book is inactive");
  }
}

/**
 * Create a loan atomically and mark the copy as PRESTADO.
 */
export async function create(userId: string, bookCopyId: string, dueDateInput?: Date) {
  await ensureUserCanBorrow(userId);
  await ensureCopyAvailable(bookCopyId);

  const dueDate = dueDateInput ? new Date(dueDateInput) : new Date();
  if (!dueDateInput) {
    dueDate.setDate(dueDate.getDate() + LOAN_DAYS);
  }

  return prisma.$transaction(async (tx) => {
    const loan = await tx.loan.create({
      data: { userId, bookCopyId, dueDate, status: "ACTIVO" },
      include: detailInclude,
    });

    await tx.bookCopy.update({
      where: { id: bookCopyId },
      data: { status: "PRESTADO" },
    });

    return loan;
  });
}

/**
 * Return a loan atomically and mark the copy as DISPONIBLE.
 */
export async function returnLoan(loanId: string) {
  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: { bookCopy: true },
  });
  if (!loan) throw new AppError(404, "Loan not found");
  if (loan.status !== "ACTIVO") {
    throw new AppError(409, "Loan is not active");
  }

  const returnDate = new Date();
  const status: LoanStatus = returnDate > loan.dueDate ? "DEVUELTO_TARDE" : "DEVUELTO";

  return prisma.$transaction(async (tx) => {
    const updated = await tx.loan.update({
      where: { id: loanId },
      data: { returnDate, status },
      include: detailInclude,
    });

    await tx.bookCopy.update({
      where: { id: loan.bookCopyId },
      data: { status: "DISPONIBLE" },
    });

    return updated;
  });
}

/**
 * List loans with optional status/user filters and pagination.
 */
export async function list(filters: LoanFilters) {
  const { status, userId, search, page, pageSize } = filters;
  const where: Prisma.LoanWhereInput = {};

  if (status) {
    if (status === "VENCIDO") {
      where.status = "ACTIVO";
      where.dueDate = { lt: new Date() };
    } else {
      where.status = status as LoanStatus;
    }
  }
  if (userId) where.userId = userId;
  if (search) {
    where.user = {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    };
  }

  const skip = (page - 1) * pageSize;
  const [loans, total] = await Promise.all([
    prisma.loan.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { loanDate: "desc" },
      include: detailInclude,
    }),
    prisma.loan.count({ where }),
  ]);

  return { loans, total, page, pageSize };
}

/**
 * Fetch all loans for a user, newest first.
 */
export async function myLoans(userId: string) {
  return prisma.loan.findMany({
    where: { userId },
    orderBy: { loanDate: "desc" },
    include: detailInclude,
  });
}
