# Loan Lifecycle Specification

## Purpose
Manage the borrowing and returning of book copies atomically while enforcing student loan limits and due dates.

## Data Model Expectations
- `Loan` entity contains `id`, `userId`, `bookCopyId`, `loanDate`, `dueDate`, `returnDate`, `status`, `createdAt`, `updatedAt`.
- `status` is one of `ACTIVO`, `DEVUELTO`, `DEVUELTO_TARDE`, `VENCIDO`.
- Each loan links one `User` and one `BookCopy`.

## API Contract Summary

| Method | Route | Auth | Roles | Description |
|--------|-------|------|-------|-------------|
| GET | `/api/loans` | Yes | ADMIN, BIBLIOTECARIO | List all loans. |
| POST | `/api/loans` | Yes | ADMIN, BIBLIOTECARIO | Create a loan. |
| POST | `/api/loans/:id/return` | Yes | ADMIN, BIBLIOTECARIO | Return a loan. |
| GET | `/api/loans/my-loans` | Yes | Any | View own loans. |

## Role/Permission Matrix

| Action | ADMIN | BIBLIOTECARIO | ESTUDIANTE |
|--------|-------|---------------|------------|
| List all loans | Yes | Yes | No |
| Create loan | Yes | Yes | No |
| Return loan | Yes | Yes | No |
| View own loans | Yes | Yes | Yes |

## Requirements

### Requirement: Create Loan Atomically
The system MUST create a loan inside a transaction that also marks the copy as `PRESTADO` and enforces all business rules.

#### Scenario: Successful loan creation
- GIVEN an active student, a `DISPONIBLE` copy, and the student has fewer than 3 active loans
- WHEN a BIBLIOTECARIO creates a loan
- THEN the system creates a loan with `dueDate` 7 days from today and sets the copy status to `PRESTADO`.

#### Scenario: Exceed active loan limit
- GIVEN a student already has 3 active loans
- WHEN a BIBLIOTECARIO attempts to create another loan for that student
- THEN the system returns a 409 conflict error.

### Requirement: Loan Eligibility
The system MUST only allow loans for active users and available copies.

#### Scenario: Loan for inactive user
- GIVEN a user with `isActive` set to false
- WHEN a BIBLIOTECARIO attempts to create a loan
- THEN the system returns a 400 bad request error.

#### Scenario: Loan for unavailable copy
- GIVEN a copy with status `PRESTADO`
- WHEN a BIBLIOTECARIO attempts to create a loan
- THEN the system returns a 409 conflict error.

### Requirement: Return Loan Atomically
The system MUST process returns inside a transaction that updates the loan status and the copy status.

#### Scenario: Successful return on time
- GIVEN an active loan not yet overdue
- WHEN a BIBLIOTECARIO returns the loan
- THEN the system sets `returnDate` to now, `status` to `DEVUELTO`, and the copy status to `DISPONIBLE`.

#### Scenario: Successful overdue return
- GIVEN an active loan whose due date has passed
- WHEN a BIBLIOTECARIO returns the loan
- THEN the system marks it `DEVUELTO_TARDE`, records the return date, and sets the copy status to `DISPONIBLE`.

### Requirement: Overdue Detection
The system MUST identify loans whose due date has passed and expose them as overdue.

#### Scenario: List overdue loans
- GIVEN loans with due dates in the past and loans with due dates in the future
- WHEN an authorized user requests overdue loans
- THEN the system returns only the loans past their due date.
