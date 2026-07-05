import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    loan: {
      count: vi.fn(),
      create: vi.fn(),
      findMany: vi.fn(),
    },
    bookCopy: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/server/config/prisma", () => ({ prisma: mocks.prisma }));

import { prisma } from "@/server/config/prisma";
import { create, list } from "@/server/services/loan.service";

const activeUser = {
  id: "user-1",
  email: "estudiante@biblio.edu",
  name: "Estudiante",
  passwordHash: "hash",
  role: "ESTUDIANTE",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const availableCopy = {
  id: "copy-1",
  code: "CPY-001",
  status: "DISPONIBLE",
  condition: "Buena",
  bookId: "book-1",
  createdAt: new Date(),
  updatedAt: new Date(),
  book: {
    id: "book-1",
    isbn: "978-0307474728",
    title: "Cien años de soledad",
    description: null,
    publishedYear: 1967,
    isActive: true,
    authorId: "author-1",
    categoryId: "category-1",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};

describe("loan.service create", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.$transaction as Mock).mockImplementation(async (fn) => fn(mocks.prisma));
  });

  it("creates a loan when the copy is available and the user is under the limit", async () => {
    (prisma.user.findUnique as Mock).mockResolvedValue(activeUser);
    (prisma.loan.count as Mock).mockResolvedValue(2);
    (prisma.bookCopy.findUnique as Mock).mockResolvedValue(availableCopy);
    (prisma.loan.create as Mock).mockResolvedValue({ id: "loan-1" });

    const result = await create(activeUser.id, availableCopy.id);

    expect(result).toEqual({ id: "loan-1" });
    expect(prisma.bookCopy.update).toHaveBeenCalledWith({
      where: { id: availableCopy.id },
      data: { status: "PRESTADO" },
    });
  });

  it("blocks the 4th active loan for a student", async () => {
    (prisma.user.findUnique as Mock).mockResolvedValue(activeUser);
    (prisma.loan.count as Mock).mockResolvedValue(3);

    await expect(create(activeUser.id, availableCopy.id)).rejects.toThrow(
      "User has reached the maximum of 3 active loans",
    );

    expect(prisma.bookCopy.findUnique).not.toHaveBeenCalled();
  });

  it("rejects a loan when the copy is not available", async () => {
    (prisma.user.findUnique as Mock).mockResolvedValue(activeUser);
    (prisma.loan.count as Mock).mockResolvedValue(0);
    (prisma.bookCopy.findUnique as Mock).mockResolvedValue({
      ...availableCopy,
      status: "PRESTADO",
    });

    await expect(create(activeUser.id, availableCopy.id)).rejects.toThrow(
      "Book copy is not available",
    );
  });

  it("rejects a loan for an inactive user", async () => {
    (prisma.user.findUnique as Mock).mockResolvedValue({ ...activeUser, isActive: false });

    await expect(create(activeUser.id, availableCopy.id)).rejects.toThrow("User is inactive");
  });

  it("uses the provided due date when creating a loan", async () => {
    (prisma.user.findUnique as Mock).mockResolvedValue(activeUser);
    (prisma.loan.count as Mock).mockResolvedValue(0);
    (prisma.bookCopy.findUnique as Mock).mockResolvedValue(availableCopy);
    (prisma.loan.create as Mock).mockResolvedValue({ id: "loan-1" });

    const customDueDate = new Date("2030-01-15T00:00:00Z");
    await create(activeUser.id, availableCopy.id, customDueDate);

    expect(prisma.loan.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ dueDate: customDueDate }),
      }),
    );
  });
});

describe("loan.service list", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("filters overdue loans when status is VENCIDO", async () => {
    (prisma.loan.findMany as Mock).mockResolvedValue([]);
    (prisma.loan.count as Mock).mockResolvedValue(0);

    await list({ status: "VENCIDO", page: 1, pageSize: 10 });

    const expectedWhere = {
      status: "ACTIVO",
      dueDate: { lt: expect.any(Date) as unknown },
    };
    expect(prisma.loan.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expectedWhere }),
    );
  });

  it("filters loans by user name or email", async () => {
    (prisma.loan.findMany as Mock).mockResolvedValue([]);
    (prisma.loan.count as Mock).mockResolvedValue(0);

    await list({ search: "ana", page: 1, pageSize: 10 });

    expect(prisma.loan.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          user: {
            OR: [
              { name: { contains: "ana", mode: "insensitive" } },
              { email: { contains: "ana", mode: "insensitive" } },
            ],
          },
        },
      }),
    );
  });
});
