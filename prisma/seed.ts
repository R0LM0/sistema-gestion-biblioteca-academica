import { PrismaClient, Role, type LoanStatus, type BookCopyStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { env } from "../src/server/config/env";

/**
 * Seed idempotente (upsert) con usuarios por defecto y un catálogo variado.
 *
 * Las portadas NO se guardan en la base: se derivan en el frontend a partir del
 * ISBN usando la Open Library Covers API
 *   https://covers.openlibrary.org/b/isbn/{ISBN}-L.jpg
 * Por eso los ISBN de abajo son reales (para que la mayoría de portadas resuelvan).
 * Si un ISBN no tiene portada, el frontend debe mostrar un placeholder (ver prompt Kimi).
 */
const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Usuarios
// ---------------------------------------------------------------------------
const users = [
  { email: "admin@biblio.edu", name: "Administrador", role: Role.ADMIN, password: "Admin123!" },
  { email: "bibliotecario@biblio.edu", name: "Bibliotecario", role: Role.BIBLIOTECARIO, password: "Biblio123!" },
  { email: "estudiante@biblio.edu", name: "Estudiante", role: Role.ESTUDIANTE, password: "Estudiante123!" },
  { email: "ana@biblio.edu", name: "Ana Torres", role: Role.ESTUDIANTE, password: "Estudiante123!" },
  { email: "luis@biblio.edu", name: "Luis Gómez", role: Role.ESTUDIANTE, password: "Estudiante123!" },
  { email: "maria@biblio.edu", name: "María Fernández", role: Role.ESTUDIANTE, password: "Estudiante123!" },
  { email: "carlos@biblio.edu", name: "Carlos Ruiz", role: Role.ESTUDIANTE, password: "Estudiante123!" },
  { email: "sofia@biblio.edu", name: "Sofía Castro", role: Role.ESTUDIANTE, password: "Estudiante123!" },
];

// ---------------------------------------------------------------------------
// Categorías
// ---------------------------------------------------------------------------
const categories = [
  { name: "Cuento", description: "Relatos y narraciones breves." },
  { name: "Novela", description: "Narrativa de ficción de largo aliento." },
  { name: "Ciencia", description: "Divulgación y conocimiento científico." },
  { name: "Ficción", description: "Ciencia ficción, fantasía y relatos imaginarios." },
  { name: "Programación", description: "Desarrollo de software e ingeniería informática." },
  { name: "Matemática", description: "Álgebra, cálculo y matemática pura y aplicada." },
  { name: "Estadística", description: "Estadística, probabilidad y ciencia de datos." },
];

// ---------------------------------------------------------------------------
// Autores
// ---------------------------------------------------------------------------
const authors = [
  { name: "Jorge Luis Borges", bio: "Escritor argentino, maestro del cuento y la literatura fantástica." },
  { name: "Julio Cortázar", bio: "Escritor argentino, referente del boom latinoamericano." },
  { name: "Horacio Quiroga", bio: "Cuentista uruguayo, maestro del relato breve." },
  { name: "Gabriel García Márquez", bio: "Escritor colombiano, premio Nobel de Literatura 1982." },
  { name: "Isabel Allende", bio: "Escritora chilena, una de las voces más leídas en español." },
  { name: "Juan Rulfo", bio: "Escritor mexicano, autor de Pedro Páramo." },
  { name: "Ernesto Sabato", bio: "Escritor y físico argentino." },
  { name: "Stephen Hawking", bio: "Físico teórico británico, referente de la cosmología." },
  { name: "Carl Sagan", bio: "Astrónomo y divulgador científico estadounidense." },
  { name: "Richard Dawkins", bio: "Biólogo evolutivo y divulgador británico." },
  { name: "Isaac Asimov", bio: "Escritor y bioquímico ruso-americano, maestro de la ciencia ficción." },
  { name: "Frank Herbert", bio: "Escritor estadounidense de ciencia ficción, autor de Dune." },
  { name: "George Orwell", bio: "Escritor británico, autor de 1984 y Rebelión en la granja." },
  { name: "Ray Bradbury", bio: "Escritor estadounidense de ciencia ficción y fantasía." },
  { name: "Robert C. Martin", bio: "Ingeniero de software conocido como 'Uncle Bob'." },
  { name: "Andrew Hunt", bio: "Programador, coautor de The Pragmatic Programmer." },
  { name: "Erich Gamma", bio: "Ingeniero de software, coautor de Design Patterns (GoF)." },
  { name: "Thomas H. Cormen", bio: "Profesor de ciencias de la computación, coautor de CLRS." },
  { name: "James Stewart", bio: "Matemático canadiense, autor de reconocidos textos de cálculo." },
  { name: "Gilbert Strang", bio: "Matemático del MIT, referente en álgebra lineal." },
  { name: "Malba Tahan", bio: "Seudónimo del escritor brasileño Júlio César de Mello e Souza." },
  { name: "Gareth James", bio: "Estadístico, coautor de An Introduction to Statistical Learning." },
  { name: "Trevor Hastie", bio: "Estadístico de Stanford, coautor de The Elements of Statistical Learning." },
  { name: "Daniel Kahneman", bio: "Psicólogo, premio Nobel de Economía 2002." },
];

// ---------------------------------------------------------------------------
// Libros (con ISBN real para que resuelvan las portadas por ISBN).
// copies = cantidad de ejemplares físicos a generar (por defecto 2).
// ---------------------------------------------------------------------------
type SeedBook = {
  isbn: string;
  title: string;
  description: string;
  publishedYear: number;
  authorName: string;
  categoryName: string;
  copies?: number;
};

const books: SeedBook[] = [
  // Cuento
  { isbn: "978-8420633114", title: "Ficciones", description: "Colección de cuentos que exploran laberintos, espejos e infinitos.", publishedYear: 1944, authorName: "Jorge Luis Borges", categoryName: "Cuento", copies: 3 },
  { isbn: "978-8420633121", title: "El Aleph", description: "Relatos sobre el punto que contiene todos los puntos del universo.", publishedYear: 1949, authorName: "Jorge Luis Borges", categoryName: "Cuento" },
  { isbn: "978-8437604206", title: "Bestiario", description: "Primer libro de cuentos de Cortázar, entre lo fantástico y lo cotidiano.", publishedYear: 1951, authorName: "Julio Cortázar", categoryName: "Cuento" },
  { isbn: "978-9871138356", title: "Cuentos de la selva", description: "Relatos para niños ambientados en la selva misionera.", publishedYear: 1918, authorName: "Horacio Quiroga", categoryName: "Cuento" },

  // Novela
  { isbn: "978-0307474728", title: "Cien años de soledad", description: "Saga de la familia Buendía en el mítico pueblo de Macondo.", publishedYear: 1967, authorName: "Gabriel García Márquez", categoryName: "Novela", copies: 4 },
  { isbn: "978-0307387264", title: "El amor en los tiempos del cólera", description: "Una historia de amor que atraviesa más de cincuenta años.", publishedYear: 1985, authorName: "Gabriel García Márquez", categoryName: "Novela" },
  { isbn: "978-8437604572", title: "Rayuela", description: "Novela abierta que puede leerse en múltiples órdenes.", publishedYear: 1963, authorName: "Julio Cortázar", categoryName: "Novela", copies: 3 },
  { isbn: "978-8497592192", title: "La casa de los espíritus", description: "Saga familiar con realismo mágico a lo largo de generaciones.", publishedYear: 1982, authorName: "Isabel Allende", categoryName: "Novela" },
  { isbn: "978-8437604176", title: "Pedro Páramo", description: "Un hombre busca a su padre en un pueblo habitado por muertos.", publishedYear: 1955, authorName: "Juan Rulfo", categoryName: "Novela" },
  { isbn: "978-8437601878", title: "El túnel", description: "La confesión obsesiva de un pintor sobre un crimen pasional.", publishedYear: 1948, authorName: "Ernesto Sabato", categoryName: "Novela" },

  // Ciencia
  { isbn: "978-0553380163", title: "Breve historia del tiempo", description: "Del Big Bang a los agujeros negros, explicado para todos.", publishedYear: 1988, authorName: "Stephen Hawking", categoryName: "Ciencia", copies: 3 },
  { isbn: "978-0345539434", title: "Cosmos", description: "Un viaje por el universo, la ciencia y la historia del conocimiento.", publishedYear: 1980, authorName: "Carl Sagan", categoryName: "Ciencia" },
  { isbn: "978-0199291151", title: "El gen egoísta", description: "La evolución vista desde la perspectiva de los genes.", publishedYear: 1976, authorName: "Richard Dawkins", categoryName: "Ciencia" },

  // Ficción
  { isbn: "978-0553293357", title: "Fundación", description: "Primera novela de la trilogía Fundación; la psicohistoria y el Imperio.", publishedYear: 1951, authorName: "Isaac Asimov", categoryName: "Ficción", copies: 3 },
  { isbn: "978-0553294385", title: "Yo, Robot", description: "Relatos que definieron las Tres Leyes de la Robótica.", publishedYear: 1950, authorName: "Isaac Asimov", categoryName: "Ficción" },
  { isbn: "978-0441013593", title: "Dune", description: "Política, religión y ecología en el planeta desértico Arrakis.", publishedYear: 1965, authorName: "Frank Herbert", categoryName: "Ficción", copies: 3 },
  { isbn: "978-0451524935", title: "1984", description: "Una distopía sobre la vigilancia total y el control del pensamiento.", publishedYear: 1949, authorName: "George Orwell", categoryName: "Ficción", copies: 4 },
  { isbn: "978-1451673319", title: "Fahrenheit 451", description: "Un futuro donde los libros están prohibidos y se queman.", publishedYear: 1953, authorName: "Ray Bradbury", categoryName: "Ficción" },

  // Programación
  { isbn: "978-0132350884", title: "Clean Code", description: "Principios y prácticas para escribir código limpio y mantenible.", publishedYear: 2008, authorName: "Robert C. Martin", categoryName: "Programación", copies: 3 },
  { isbn: "978-0201616224", title: "The Pragmatic Programmer", description: "Guía clásica del oficio del desarrollo de software.", publishedYear: 1999, authorName: "Andrew Hunt", categoryName: "Programación" },
  { isbn: "978-0201633610", title: "Design Patterns", description: "Los 23 patrones de diseño de la Gang of Four.", publishedYear: 1994, authorName: "Erich Gamma", categoryName: "Programación" },
  { isbn: "978-0262033848", title: "Introduction to Algorithms", description: "Texto de referencia (CLRS) sobre algoritmos y estructuras de datos.", publishedYear: 2009, authorName: "Thomas H. Cormen", categoryName: "Programación", copies: 2 },

  // Matemática
  { isbn: "978-1285740621", title: "Cálculo de una variable", description: "Texto universitario clásico de cálculo diferencial e integral.", publishedYear: 2015, authorName: "James Stewart", categoryName: "Matemática" },
  { isbn: "978-0980232776", title: "Introduction to Linear Algebra", description: "Álgebra lineal desde la intuición geométrica hasta las aplicaciones.", publishedYear: 2016, authorName: "Gilbert Strang", categoryName: "Matemática" },
  { isbn: "978-8575563021", title: "El hombre que calculaba", description: "Aventuras matemáticas del calculista Beremiz Samir.", publishedYear: 1938, authorName: "Malba Tahan", categoryName: "Matemática", copies: 3 },

  // Estadística
  { isbn: "978-1461471370", title: "An Introduction to Statistical Learning", description: "Introducción accesible al aprendizaje estadístico con ejemplos en R.", publishedYear: 2013, authorName: "Gareth James", categoryName: "Estadística", copies: 2 },
  { isbn: "978-0387848570", title: "The Elements of Statistical Learning", description: "Referencia avanzada sobre minería de datos e inferencia.", publishedYear: 2009, authorName: "Trevor Hastie", categoryName: "Estadística" },
  { isbn: "978-0374533557", title: "Pensar rápido, pensar despacio", description: "Los dos sistemas que gobiernan cómo pensamos y decidimos.", publishedYear: 2011, authorName: "Daniel Kahneman", categoryName: "Estadística", copies: 3 },
];

/** Devuelve un código de ejemplar estable y legible a partir del ISBN. */
function copyCode(isbn: string, index: number): string {
  const compact = isbn.replace(/[^0-9Xx]/g, "");
  return `LIB-${compact.slice(-6)}-${String(index).padStart(3, "0")}`;
}

/** Suma/sustrae días a la fecha actual para simular préstamos históricos. */
function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(12, 0, 0, 0);
  return date;
}

// ---------------------------------------------------------------------------
// Préstamos de ejemplo (respetan reglas de negocio de loan.service.ts)
// ---------------------------------------------------------------------------
type SeedLoanLabel = "ACTIVO" | "VENCIDO" | "DEVUELTO" | "DEVUELTO_TARDE";

type SeedLoan = {
  email: string;
  isbn: string;
  copyIndex: number;
  label: SeedLoanLabel;
  loanDate: Date;
  dueDate: Date;
  returnDate?: Date;
};

const seedLoans: SeedLoan[] = [
  { email: "ana@biblio.edu", isbn: "978-0307474728", copyIndex: 1, label: "ACTIVO", loanDate: daysFromNow(-3), dueDate: daysFromNow(11) },
  { email: "luis@biblio.edu", isbn: "978-0441013593", copyIndex: 1, label: "ACTIVO", loanDate: daysFromNow(-1), dueDate: daysFromNow(13) },
  { email: "maria@biblio.edu", isbn: "978-0132350884", copyIndex: 1, label: "ACTIVO", loanDate: daysFromNow(-5), dueDate: daysFromNow(9) },
  { email: "carlos@biblio.edu", isbn: "978-0451524935", copyIndex: 1, label: "VENCIDO", loanDate: daysFromNow(-20), dueDate: daysFromNow(-6) },
  { email: "sofia@biblio.edu", isbn: "978-0553293357", copyIndex: 1, label: "VENCIDO", loanDate: daysFromNow(-18), dueDate: daysFromNow(-4) },
  { email: "ana@biblio.edu", isbn: "978-8420633114", copyIndex: 1, label: "DEVUELTO", loanDate: daysFromNow(-30), dueDate: daysFromNow(-16), returnDate: daysFromNow(-18) },
  { email: "luis@biblio.edu", isbn: "978-0553380163", copyIndex: 1, label: "DEVUELTO", loanDate: daysFromNow(-25), dueDate: daysFromNow(-11), returnDate: daysFromNow(-12) },
  { email: "maria@biblio.edu", isbn: "978-8437604572", copyIndex: 1, label: "DEVUELTO_TARDE", loanDate: daysFromNow(-40), dueDate: daysFromNow(-26), returnDate: daysFromNow(-20) },
];

async function createSampleLoans() {
  let created = 0;
  let active = 0;
  let overdue = 0;
  let returned = 0;
  let returnedLate = 0;

  for (const entry of seedLoans) {
    const user = await prisma.user.findUnique({ where: { email: entry.email } });
    const copy = await prisma.bookCopy.findUnique({ where: { code: copyCode(entry.isbn, entry.copyIndex) } });
    if (!user || !copy) continue;

    const exists = await prisma.loan.findFirst({
      where: { userId: user.id, bookCopyId: copy.id },
    });
    if (exists) continue;

    const loanStatus: LoanStatus = entry.label === "VENCIDO" ? "ACTIVO" : (entry.label as LoanStatus);
    const copyStatus: BookCopyStatus = entry.label === "ACTIVO" || entry.label === "VENCIDO" ? "PRESTADO" : "DISPONIBLE";

    await prisma.$transaction([
      prisma.loan.create({
        data: {
          userId: user.id,
          bookCopyId: copy.id,
          loanDate: entry.loanDate,
          dueDate: entry.dueDate,
          returnDate: entry.returnDate ?? null,
          status: loanStatus,
        },
      }),
      prisma.bookCopy.update({ where: { id: copy.id }, data: { status: copyStatus } }),
    ]);

    created++;
    if (entry.label === "ACTIVO") active++;
    if (entry.label === "VENCIDO") overdue++;
    if (entry.label === "DEVUELTO") returned++;
    if (entry.label === "DEVUELTO_TARDE") returnedLate++;
  }

  return { created, active, overdue, returned, returnedLate };
}

async function seed() {
  // Usuarios
  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, env.BCRYPT_SALT_ROUNDS);
    const { password, ...data } = u;
    await prisma.user.upsert({ where: { email: data.email }, update: {}, create: { ...data, passwordHash } });
  }

  // Categorías y autores
  for (const c of categories) await prisma.category.upsert({ where: { name: c.name }, update: {}, create: c });
  for (const a of authors) await prisma.author.upsert({ where: { name: a.name }, update: {}, create: a });

  // Libros + ejemplares
  for (const b of books) {
    const [author, category] = await Promise.all([
      prisma.author.findUniqueOrThrow({ where: { name: b.authorName } }),
      prisma.category.findUniqueOrThrow({ where: { name: b.categoryName } }),
    ]);
    const { authorName, categoryName, copies = 2, ...data } = b;

    const book = await prisma.book.upsert({
      where: { isbn: data.isbn },
      update: {},
      create: { ...data, authorId: author.id, categoryId: category.id },
    });

    for (let i = 1; i <= copies; i++) {
      const code = copyCode(data.isbn, i);
      await prisma.bookCopy.upsert({
        where: { code },
        update: {},
        create: { code, condition: "Buena", bookId: book.id },
      });
    }
  }

  // Préstamos de ejemplo
  const { created, active, overdue, returned, returnedLate } = await createSampleLoans();

  const [bookCount, copyCount, loanCount] = await Promise.all([
    prisma.book.count(),
    prisma.bookCopy.count(),
    prisma.loan.count(),
  ]);
  console.log(
    `Seed completado: ${bookCount} libros, ${copyCount} ejemplares, ${categories.length} categorías, ${authors.length} autores, ${loanCount} préstamos.`
  );
  if (created > 0) {
    console.log(
      `  Préstamos de ejemplo creados: ${created} (activos: ${active}, vencidos: ${overdue}, devueltos: ${returned}, devueltos tarde: ${returnedLate})`
    );
  }
}

seed()
  .then(async () => await prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
