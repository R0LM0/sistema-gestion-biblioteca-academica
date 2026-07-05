# Category Management Specification

## Purpose
Organize books into categories and prevent duplicate category names to keep the catalog consistent.

## Data Model Expectations
- `Category` entity contains `id`, `name`, `description`, `createdAt`, `updatedAt`.
- `name` MUST be unique at the database level.

## API Contract Summary

| Method | Route | Auth | Roles | Description |
|--------|-------|------|-------|-------------|
| GET | `/api/categories` | Yes | Any | List categories. |
| POST | `/api/categories` | Yes | ADMIN, BIBLIOTECARIO | Create a category. |
| GET | `/api/categories/:id` | Yes | Any | Get a single category. |
| PATCH | `/api/categories/:id` | Yes | ADMIN, BIBLIOTECARIO | Update a category. |
| DELETE | `/api/categories/:id` | Yes | ADMIN, BIBLIOTECARIO | Delete a category. |

## Role/Permission Matrix

| Action | ADMIN | BIBLIOTECARIO | ESTUDIANTE |
|--------|-------|---------------|------------|
| View categories | Yes | Yes | Yes |
| Create category | Yes | Yes | No |
| Update category | Yes | Yes | No |
| Delete category | Yes | Yes | No |

## Requirements

### Requirement: Unique Category Names
The system MUST enforce that each category name is unique, case-insensitively.

#### Scenario: Create category with unique name
- GIVEN a name not already in the catalog
- WHEN an authorized user creates a category
- THEN the system persists the category and returns it.

#### Scenario: Create category with duplicate name
- GIVEN a category named "Ficción" already exists
- WHEN an authorized user creates another category with the same name
- THEN the system returns a 409 conflict error.

### Requirement: Category CRUD
The system MUST allow ADMIN and BIBLIOTECARIO roles to manage categories.

#### Scenario: Update category description
- GIVEN an existing category
- WHEN an authorized user submits a new description
- THEN the system updates the category record.

#### Scenario: Delete category with linked books
- GIVEN a category linked to one or more books
- WHEN an authorized user deletes the category
- THEN the system returns a 409 conflict error to preserve referential integrity.

### Requirement: Category Listing
The system MUST allow any authenticated user to browse categories.

#### Scenario: Student views categories
- GIVEN an authenticated ESTUDIANTE
- WHEN the student requests the category list
- THEN the system returns categories without exposing internal IDs unless needed.
