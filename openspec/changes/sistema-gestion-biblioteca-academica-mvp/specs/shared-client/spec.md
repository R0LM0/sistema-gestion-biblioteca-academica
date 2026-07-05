# Shared Client Specification

## Purpose
Provide the frontend with a consistent way to call the same-origin API, store the JWT, guard routes, and reuse common UI patterns.

## API Contract Summary

| Concern | Location | Notes |
|---------|----------|-------|
| HTTP client | `src/lib/apiClient.ts` | Same-origin fetch with JWT header. |
| Token storage | Client-side | `localStorage` key `biblioteca-token`. |
| Route guards | Client components / middleware | Redirect unauthenticated users to `/login`. |
| UI components | `src/components/` | Reusable buttons, inputs, tables, modals. |

## Role/Permission Matrix

| Concern | ADMIN | BIBLIOTECARIO | ESTUDIANTE |
|---------|-------|---------------|------------|
| Access login page | Yes | Yes | Yes |
| Access dashboard | Yes | Yes | No |
| Access catalog | Yes | Yes | Yes |
| Access admin CRUDs | Yes | No | No |
| Access loan workflows | Yes | Yes | No |
| View own loans | Yes | Yes | Yes |

## Requirements

### Requirement: Same-Origin API Client
The system MUST provide an `apiClient` that reads the JWT from `localStorage` and sends it on every authenticated request.

#### Scenario: Authenticated request
- GIVEN a valid JWT exists in `localStorage`
- WHEN the client calls a protected endpoint
- THEN the request includes `Authorization: Bearer <token>`.

#### Scenario: Unauthenticated request to protected endpoint
- GIVEN no JWT exists in `localStorage`
- WHEN the client calls a protected endpoint
- THEN the client redirects the user to `/login`.

### Requirement: JWT Storage
The system MUST store the JWT in `localStorage` after login and remove it on logout.

#### Scenario: Store token after login
- GIVEN a successful login response containing a token
- WHEN the login handler receives it
- THEN the token is saved to `localStorage` under `biblioteca-token`.

#### Scenario: Clear token on logout
- GIVEN a user clicks logout
- WHEN the logout action runs
- THEN the token is removed from `localStorage` and the user is redirected to `/login`.

### Requirement: Role-Based Navigation
The system MUST render navigation links based on the authenticated user's role.

#### Scenario: Admin navigation
- GIVEN an authenticated ADMIN
- WHEN the navigation renders
- THEN links for users, authors, categories, books, copies, loans, and dashboard are visible.

#### Scenario: Student navigation
- GIVEN an authenticated ESTUDIANTE
- WHEN the navigation renders
- THEN only catalog and my-loans links are visible.

### Requirement: Reusable UI Components
The system MUST provide reusable components for forms, tables, buttons, and feedback states.

#### Scenario: Render data table
- GIVEN a list of books
- WHEN the catalog page renders
- THEN a reusable table component displays title, author, category, and availability.
