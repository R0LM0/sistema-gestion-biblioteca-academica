# Author Management Specification

## Purpose
Maintain the catalog of authors and prevent duplicate entries so books can be reliably linked to their creators.

## Data Model Expectations
- `Author` entity contains `id`, `name`, `bio`, `createdAt`, `updatedAt`.
- `name` MUST be unique at the database level.

## API Contract Summary

| Method | Route | Auth | Roles | Description |
|--------|-------|------|-------|-------------|
| GET | `/api/authors` | Yes | Any | List authors. |
| POST | `/api/authors` | Yes | ADMIN, BIBLIOTECARIO | Create an author. |
| GET | `/api/authors/:id` | Yes | Any | Get a single author. |
| PATCH | `/api/authors/:id` | Yes | ADMIN, BIBLIOTECARIO | Update an author. |
| DELETE | `/api/authors/:id` | Yes | ADMIN, BIBLIOTECARIO | Delete an author. |

## Role/Permission Matrix

| Action | ADMIN | BIBLIOTECARIO | ESTUDIANTE |
|--------|-------|---------------|------------|
| View authors | Yes | Yes | Yes |
| Create author | Yes | Yes | No |
| Update author | Yes | Yes | No |
| Delete author | Yes | Yes | No |

## Requirements

### Requirement: Unique Author Names
The system MUST enforce that each author name is unique, case-insensitively.

#### Scenario: Create author with unique name
- GIVEN a name not already in the catalog
- WHEN an authorized user creates an author
- THEN the system persists the author and returns it.

#### Scenario: Create author with duplicate name
- GIVEN an author named "Gabriel García Márquez" already exists
- WHEN an authorized user creates another author with the same name
- THEN the system returns a 409 conflict error.

### Requirement: Author CRUD
The system MUST allow ADMIN and BIBLIOTECARIO roles to create, read, update, and delete authors.

#### Scenario: Update author bio
- GIVEN an existing author
- WHEN an authorized user submits a new bio
- THEN the system updates the author record.

#### Scenario: Delete author with linked books
- GIVEN an author linked to one or more books
- WHEN an authorized user deletes the author
- THEN the system returns a 409 conflict error to preserve referential integrity.

### Requirement: Author Listing
The system MUST allow any authenticated user to browse the author catalog.

#### Scenario: Student views authors
- GIVEN an authenticated ESTUDIANTE
- WHEN the student requests the author list
- THEN the system returns authors without exposing internal IDs unless needed.
