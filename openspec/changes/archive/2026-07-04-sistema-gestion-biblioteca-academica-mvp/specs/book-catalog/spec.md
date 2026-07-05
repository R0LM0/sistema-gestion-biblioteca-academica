# Book Catalog Specification

## Purpose
Provide a searchable, maintainable catalog of books linked to authors and categories, with active/inactive status control.

## Data Model Expectations
- `Book` entity contains `id`, `isbn`, `title`, `description`, `publishedYear`, `isActive`, `authorId`, `categoryId`, `createdAt`, `updatedAt`.
- `isbn` MUST be unique.
- Each book belongs to one `Author` and one `Category`.

## API Contract Summary

| Method | Route | Auth | Roles | Description |
|--------|-------|------|-------|-------------|
| GET | `/api/books` | Yes | Any | Search and list books. |
| POST | `/api/books` | Yes | ADMIN, BIBLIOTECARIO | Create a book. |
| GET | `/api/books/:id` | Yes | Any | Get book details. |
| PUT | `/api/books/:id` | Yes | ADMIN, BIBLIOTECARIO | Update a book. |
| PATCH | `/api/books/:id/status` | Yes | ADMIN, BIBLIOTECARIO | Activate or deactivate a book. |

## Role/Permission Matrix

| Action | ADMIN | BIBLIOTECARIO | ESTUDIANTE |
|--------|-------|---------------|------------|
| Search books | Yes | Yes | Yes |
| Create book | Yes | Yes | No |
| Update book | Yes | Yes | No |
| Deactivate book | Yes | Yes | No |

## Requirements

### Requirement: Unique ISBN
The system MUST enforce that each book ISBN is unique.

#### Scenario: Create book with unique ISBN
- GIVEN a title, author, category, and ISBN not in use
- WHEN an authorized user creates a book
- THEN the system persists the book as active and returns it.

#### Scenario: Create book with duplicate ISBN
- GIVEN an ISBN already assigned to another book
- WHEN an authorized user creates a book with that ISBN
- THEN the system returns a 409 conflict error.

### Requirement: Book Search
The system MUST allow any authenticated user to search books by title, author name, or category name.

#### Scenario: Search by title
- GIVEN books titled "Cien años de soledad" and "El amor en los tiempos del cólera"
- WHEN a user searches for "amor"
- THEN the system returns only the matching book.

#### Scenario: Empty search results
- GIVEN no books match the query
- WHEN a user searches
- THEN the system returns an empty list with a 200 status.

### Requirement: Book Status
The system MUST allow ADMIN and BIBLIOTECARIO roles to activate or deactivate books.

#### Scenario: Deactivate book
- GIVEN an active book with no available copies currently loaned
- WHEN an authorized user deactivates the book
- THEN the system sets `isActive` to false and hides it from student catalog searches.

#### Scenario: Deactivate book with active loans
- GIVEN a book with at least one active loan
- WHEN an authorized user attempts to deactivate it
- THEN the system returns a 409 conflict error.

### Requirement: Book Detail Includes Copies
The system MUST include the related book copies when returning a single book's details.

#### Scenario: View book detail
- GIVEN a book with three copies
- WHEN any authenticated user requests the book detail
- THEN the system returns the book along with its copies and their statuses.
