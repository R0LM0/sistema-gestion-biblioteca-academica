# Business Rules

| ID | Rule | Domain |
|---|---|---|
| RN1 | Each user must have a unique email address. | User |
| RN2 | Public registration creates accounts with the `ESTUDIANTE` role by default. | Auth |
| RN3 | Only active users (`isActive = true`) can log in. | Auth |
| RN4 | Only `ADMIN` users can create, update, or delete other users. | User |
| RN5 | Each book must have a unique ISBN. | Book |
| RN6 | Each physical copy must have a unique code. | Copy |
| RN7 | Author and category names must be unique case-insensitively. | Catalog |
| RN8 | A student can have at most 3 active loans at any time. | Loan |
| RN9 | A loan can only be created when the copy status is `DISPONIBLE` and the book is active. | Loan |
| RN10 | The due date is set to 7 calendar days after the loan creation. | Loan |
| RN11 | Returning a copy sets its status back to `DISPONIBLE` and marks the loan as `DEVUELTO` or `DEVUELTO_TARDE`. | Loan |
| RN12 | Deactivating a book with active loans returns a 409 conflict. | Book |

## Role Definitions

- `ADMIN`: full system access, including user management.
- `BIBLIOTECARIO`: manages catalog, copies, loans, authors, and categories.
- `ESTUDIANTE`: browses the catalog and views own loans.
