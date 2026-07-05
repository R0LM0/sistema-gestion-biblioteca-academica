import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: {
    book: {
      findUnique: vi.fn(),
    },
    bookCopy: {
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/server/config/prisma", () => ({ prisma: mocks.prisma }));

import { prisma } from "@/server/config/prisma";
import { createBookCopy } from "@/server/services/bookCopy.service";

const book = {
  id: "3f2a9b1c-1234-5678-9abc-def012345678",
  isbn: "978-0307474728",
  title: "Cien años de soledad",
  description: null,
  publishedYear: 1967,
  isActive: true,
  authorId: "author-1",
  categoryId: "category-1",
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("bookCopy.service createBookCopy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.$transaction as Mock).mockImplementation(async (fn) => fn(mocks.prisma));
  });

  it("generates a code automatically when omitted", async () => {
    (prisma.book.findUnique as Mock).mockResolvedValue(book);
    (prisma.bookCopy.count as Mock).mockResolvedValue(0);
    (prisma.bookCopy.findUnique as Mock).mockResolvedValue(null);
    (prisma.bookCopy.create as Mock).mockResolvedValue({ id: "copy-1" });

    const result = await createBookCopy({ bookId: book.id });

    expect(result).toEqual({ id: "copy-1" });
    expect(prisma.bookCopy.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ code: `LIB-${book.id.slice(0, 6).toUpperCase()}-001` }),
      }),
    );
  });

  it("increments the sequence based on existing copies", async () => {
    (prisma.book.findUnique as Mock).mockResolvedValue(book);
    (prisma.bookCopy.count as Mock).mockResolvedValue(5);
    (prisma.bookCopy.findUnique as Mock).mockResolvedValue(null);
    (prisma.bookCopy.create as Mock).mockResolvedValue({ id: "copy-6" });

    await createBookCopy({ bookId: book.id });

    expect(prisma.bookCopy.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ code: `LIB-${book.id.slice(0, 6).toUpperCase()}-006` }),
      }),
    );
  });

  it("uses the provided code when supplied", async () => {
    (prisma.book.findUnique as Mock).mockResolvedValue(book);
    (prisma.bookCopy.findUnique as Mock).mockResolvedValue(null);
    (prisma.bookCopy.create as Mock).mockResolvedValue({ id: "copy-2" });

    const result = await createBookCopy({ bookId: book.id, code: "MANUAL-001" });

    expect(result).toEqual({ id: "copy-2" });
    expect(prisma.bookCopy.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ code: "MANUAL-001" }),
      }),
    );
  });

  it("retries generation when a collision occurs", async () => {
    (prisma.book.findUnique as Mock).mockResolvedValue(book);
    (prisma.bookCopy.count as Mock)
      .mockResolvedValueOnce(0)
      .mockResolvedValueOnce(1);
    (prisma.bookCopy.findUnique as Mock)
      .mockResolvedValueOnce({ id: "existing" })
      .mockResolvedValueOnce(null);
    (prisma.bookCopy.create as Mock).mockResolvedValue({ id: "copy-2" });

    await createBookCopy({ bookId: book.id });

    expect(prisma.bookCopy.create).toHaveBeenCalledTimes(1);
    expect(prisma.bookCopy.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ code: `LIB-${book.id.slice(0, 6).toUpperCase()}-002` }),
      }),
    );
  });
});
