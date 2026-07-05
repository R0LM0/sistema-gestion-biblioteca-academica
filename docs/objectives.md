# Objectives

## General Objective

Build an MVP web application that lets an academic library manage users, catalog, copies, and loans through a single, role-based source of truth.

## Specific Objectives

- Provide secure authentication with JWT and role-based access control.
- Allow administrators to manage user accounts and roles.
- Let librarians maintain authors, categories, books, and copies.
- Enforce loan limits and availability rules with atomic transactions.
- Give students a responsive catalog and a personal loan history view.
- Expose dashboard KPIs for library staff.
- Document architecture, setup, and deployment for new developers.

## MVP Scope

### In Scope

- Auth (register, login, me, logout) with JWT stored in `localStorage`.
- User CRUD with role and status management.
- Author, category, book, and copy CRUD with duplicate prevention.
- Loan creation and return with a 7-day due date and a 3-active-loan student limit.
- Dashboard summary KPIs.
- Responsive Next.js frontend with role-based navigation.
- Vitest tests for services and route handlers.
- README and `docs/` with Mermaid diagrams.

### Out of Scope

- Real-time notifications, reservations, fines, multi-branch support, bulk import, and advanced reporting.
