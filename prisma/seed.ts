import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { env } from "../src/server/config/env";

/** Idempotent seed script with default users, categories, authors, books and copies. */
const prisma = new PrismaClient();

const users = [
  { email: "admin@biblio.edu", name: "Administrador", role: Role.ADMIN, password: "Admin123!" },
  { email: "bibliotecario@biblio.edu", name: "Bibliotecario", role: Role.BIBLIOTECARIO, password: "Biblio123!" },
  { email: "estudiante@biblio.edu", name: "Estudiante", role: Role.ESTUDIANTE, password: "Estudiante123!" },
];

const categories = [
  { name: "Ficción", description: "Narrativa literaria imaginaria." },
  { name: "Ciencia", description: "Divulgación y conocimiento científico." },
  { name: "Historia", description: "Estudio de eventos históricos." },
];

const authors = [
  { name: "Gabriel García Márquez", bio: "Escritor colombiano, premio Nobel de Literatura 1982." },
  { name: "Isaac Asimov", bio: "Escritor y bioquímico ruso-americano, maestro de la ciencia ficción." },
];

const books = [
  { isbn: "978-0307474728", title: "Cien años de soledad", description: "Saga de la familia Buendía en Macondo.", publishedYear: 1967, authorName: "Gabriel García Márquez", categoryName: "Ficción" },
  { isbn: "978-0553294385", title: "Fundación", description: "Primera novela de la trilogía Fundación.", publishedYear: 1951, authorName: "Isaac Asimov", categoryName: "Ciencia" },
];

const copies = [
  { code: "CPY-001", isbn: "978-0307474728", condition: "Buena" },
  { code: "CPY-002", isbn: "978-0307474728", condition: "Buena" },
  { code: "CPY-003", isbn: "978-0553294385", condition: "Excelente" },
];

async function seed() {
  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, env.BCRYPT_SALT_ROUNDS);
    const { password, ...data } = u;
    await prisma.user.upsert({ where: { email: data.email }, update: {}, create: { ...data, passwordHash } });
  }

  for (const c of categories) await prisma.category.upsert({ where: { name: c.name }, update: {}, create: c });
  for (const a of authors) await prisma.author.upsert({ where: { name: a.name }, update: {}, create: a });

  for (const b of books) {
    const [author, category] = await Promise.all([
      prisma.author.findUniqueOrThrow({ where: { name: b.authorName } }),
      prisma.category.findUniqueOrThrow({ where: { name: b.categoryName } }),
    ]);
    const { authorName, categoryName, ...data } = b;
    await prisma.book.upsert({ where: { isbn: data.isbn }, update: {}, create: { ...data, authorId: author.id, categoryId: category.id } });
  }

  for (const c of copies) {
    const book = await prisma.book.findUniqueOrThrow({ where: { isbn: c.isbn } });
    const { isbn, ...data } = c;
    await prisma.bookCopy.upsert({ where: { code: data.code }, update: {}, create: { ...data, bookId: book.id } });
  }
}

seed()
  .then(async () => await prisma.$disconnect())
  .catch(async (error) => { console.error(error); await prisma.$disconnect(); process.exit(1); });
