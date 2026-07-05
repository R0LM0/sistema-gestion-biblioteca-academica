# Copy Inventory Specification

## Purpose
Track individual physical copies of books, their availability status, and their condition, ensuring each copy has a unique identifier.

## Data Model Expectations
- `BookCopy` entity contains `id`, `code`, `status`, `condition`, `bookId`, `createdAt`, `updatedAt`.
- `code` MUST be unique across all copies.
- `status` is one of `DISPONIBLE`, `PRESTADO`, `DAÑADO`, `PERDIDO`.

## API Contract Summary

| Method | Route | Auth | Roles | Description |
|--------|-------|------|-------|-------------|
| GET | `/api/book-copies` | Yes | Any | Search and list copies. |
| POST | `/api/book-copies` | Yes | ADMIN, BIBLIOTECARIO | Create a copy. |
| GET | `/api/book-copies/:id` | Yes | Any | Get copy details. |
| PUT | `/api/book-copies/:id` | Yes | ADMIN, BIBLIOTECARIO | Update copy data or condition. |
| PATCH | `/api/book-copies/:id/status` | Yes | ADMIN, BIBLIOTECARIO | Update copy status. |
| DELETE | `/api/book-copies/:id` | Yes | ADMIN, BIBLIOTECARIO | Remove a copy. |

## Role/Permission Matrix

| Action | ADMIN | BIBLIOTECARIO | ESTUDIANTE |
|--------|-------|---------------|------------|
| View copies | Yes | Yes | Yes |
| Create copy | Yes | Yes | No |
| Update copy | Yes | Yes | No |
| Delete copy | Yes | Yes | No |

## Requirements

### Requirement: Unique Copy Code
The system MUST enforce that every book copy has a unique code.

#### Scenario: Create copy with unique code
- GIVEN a book and a code not already in use
- WHEN an authorized user creates a copy
- THEN the system persists the copy with status `DISPONIBLE`.

#### Scenario: Create copy with duplicate code
- GIVEN a copy with code "CPY-001" already exists
- WHEN an authorized user creates another copy with code "CPY-001"
- THEN the system returns a 409 conflict error.

### Requirement: Copy Status Lifecycle
The system MUST maintain copy status and update it automatically when loans are created or returned.

#### Scenario: Copy becomes loaned
- GIVEN a copy with status `DISPONIBLE`
- WHEN a loan is created for that copy
- THEN the system sets the copy status to `PRESTADO`.

#### Scenario: Copy becomes available
- GIVEN a copy with status `PRESTADO`
- WHEN the loan is returned
- THEN the system sets the copy status to `DISPONIBLE`.

### Requirement: Copy Deletion Guards
The system MUST prevent deletion of copies that are currently loaned.

#### Scenario: Delete available copy
- GIVEN a copy with status `DISPONIBLE`
- WHEN an authorized user deletes the copy
- THEN the system removes the copy.

#### Scenario: Delete loaned copy
- GIVEN a copy with status `PRESTADO`
- WHEN an authorized user attempts to delete the copy
- THEN the system returns a 409 conflict error.
