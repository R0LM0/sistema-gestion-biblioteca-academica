# Dashboard Specification

## Purpose
Provide library staff with a concise summary of current activity through key performance indicators.

## Data Model Expectations
- Aggregates from `Loan`, `BookCopy`, and `Book` entities.
- `Loan.status` values: `ACTIVO`, `DEVUELTO`, `VENCIDO`.
- `BookCopy.status` values: `DISPONIBLE`, `PRESTADO`, `NO_DISPONIBLE`.

## API Contract Summary

| Method | Route | Auth | Roles | Description |
|--------|-------|------|-------|-------------|
| GET | `/api/dashboard` | Yes | ADMIN, BIBLIOTECARIO | Get summary KPIs. |

## Role/Permission Matrix

| Action | ADMIN | BIBLIOTECARIO | ESTUDIANTE |
|--------|-------|---------------|------------|
| View dashboard | Yes | Yes | No |

## Requirements

### Requirement: Active Loans Count
The system MUST report the total number of loans with status `ACTIVO`.

#### Scenario: Dashboard shows active loans
- GIVEN 5 active loans and 3 returned loans
- WHEN an authorized user requests the dashboard
- THEN the response includes `activeLoans` equal to 5.

### Requirement: Overdue Loans Count
The system MUST report the number of active loans whose due date has already passed.

#### Scenario: Dashboard shows overdue loans
- GIVEN 2 active loans with due dates in the past and 5 active loans with due dates in the future
- WHEN an authorized user requests the dashboard
- THEN the response includes `overdueLoans` equal to 2.

### Requirement: Available Copies Count
The system MUST report the number of book copies with status `DISPONIBLE`.

#### Scenario: Dashboard shows available copies
- GIVEN 10 copies with status `DISPONIBLE`, 4 with status `PRESTADO`, and 1 with status `NO_DISPONIBLE`
- WHEN an authorized user requests the dashboard
- THEN the response includes `availableCopies` equal to 10.

### Requirement: Response Consistency
The system MUST return dashboard data in a stable JSON shape.

#### Scenario: Empty library dashboard
- GIVEN no loans and no copies exist
- WHEN an authorized user requests the dashboard
- THEN the response returns zeros for all KPIs with a 200 status.
