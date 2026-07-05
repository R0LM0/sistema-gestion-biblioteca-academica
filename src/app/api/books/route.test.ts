import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  prisma: {
    book: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    author: {
      findUnique: vi.fn(),
    },
    category: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/server/config/prisma", () => ({ prisma: mocks.prisma }));

import { prisma } from "@/server/config/prisma";
import { signToken } from "@/server/utils/jwt";
import { POST } from "@/app/api/books/route";

const bookPayload = {
  isbn: "978-0307474728",
  title: "Cien años de soledad",
  description: "Saga de la familia Buendía en Macondo.",
  publishedYear: 1967,
  authorId: "author-1",
  categoryId: "category-1",
};

function createRequest(token: string | null) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  return new NextRequest("http://localhost/api/books", {
    method: "POST",
    headers,
    body: JSON.stringify(bookPayload),
  });
}

describe("POST /api/books", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.$transaction as Mock).mockImplementation(async (fn) => fn(mocks.prisma));
  });

  it("returns 201 when an authorized role creates a book", async () => {
    const token = signToken({ userId: "admin-1", email: "admin@biblio.edu", role: "ADMIN" });

    (prisma.book.findUnique as Mock).mockResolvedValue(null);
    (prisma.author.findUnique as Mock).mockResolvedValue({ id: bookPayload.authorId, name: "Gabriel García Márquez" });
    (prisma.category.findUnique as Mock).mockResolvedValue({ id: bookPayload.categoryId, name: "Ficción" });
    (prisma.book.create as Mock).mockResolvedValue({ id: "book-1", ...bookPayload });

    const response = await POST(createRequest(token), { params: Promise.resolve({}) });

    expect(response.status).toBe(201);
    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.data.book.id).toBe("book-1");
  });

  it("returns 403 when a student tries to create a book", async () => {
    const token = signToken({
      userId: "student-1",
      email: "estudiante@biblio.edu",
      role: "ESTUDIANTE",
    });

    const response = await POST(createRequest(token), { params: Promise.resolve({}) });

    expect(response.status).toBe(403);
    const json = await response.json();
    expect(json.success).toBe(false);
  });

  it("returns 401 when no token is provided", async () => {
    const response = await POST(createRequest(null), { params: Promise.resolve({}) });

    expect(response.status).toBe(401);
    const json = await response.json();
    expect(json.success).toBe(false);
  });
});
