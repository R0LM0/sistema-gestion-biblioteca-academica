/**
 * Frontend domain types shared across pages and components.
 */

export type Author = {
  id: string;
  name: string;
  bio?: string | null;
};

export type Category = {
  id: string;
  name: string;
  description?: string | null;
};

export type BookCopy = {
  id: string;
  code: string;
  status: string;
  condition?: string | null;
  bookId: string;
};

export type Book = {
  id: string;
  isbn: string;
  title: string;
  description?: string | null;
  publishedYear?: number | null;
  isActive: boolean;
  authorId: string;
  categoryId: string;
  author: Author;
  category: Category;
  copies: BookCopy[];
};

export type Loan = {
  id: string;
  userId: string;
  bookCopyId: string;
  loanDate: string;
  dueDate: string;
  returnDate?: string | null;
  status: string;
  bookCopy: BookCopy & { book: Book };
  user: { id: string; name: string; email: string; role: string };
};
