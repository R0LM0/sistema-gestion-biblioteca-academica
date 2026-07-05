# Authentication Specification

## Purpose
Control who can access the library system and enforce role-based access through signed JWT tokens stored client-side.

## Data Model Expectations
- `User` entity contains `id`, `email`, `passwordHash`, `name`, `role`, `isActive`, `createdAt`, `updatedAt`.
- `role` is one of `ADMIN`, `BIBLIOTECARIO`, `ESTUDIANTE`.

## API Contract Summary

| Method | Route | Auth | Roles | Description |
|--------|-------|------|-------|-------------|
| POST | `/api/auth/register` | No | Any | Create a new user account. |
| POST | `/api/auth/login` | No | Any | Authenticate and receive a JWT. |
| GET | `/api/auth/me` | Yes | Any | Return the current authenticated user. |
| POST | `/api/auth/logout` | Yes | Any | Client-side token removal signal. |

## Role/Permission Matrix

| Role | Permissions |
|------|-------------|
| ADMIN | Full system access. |
| BIBLIOTECARIO | Manage catalog, copies, loans, authors, categories. |
| ESTUDIANTE | Browse catalog and view own loans. |

## Requirements

### Requirement: User Registration
The system MUST allow new users to register with a unique email, a password, and a name. The default role MUST be `ESTUDIANTE` unless an ADMIN creates the account.

#### Scenario: Successful student registration
- GIVEN a valid email, name, and password
- WHEN the user submits the registration form
- THEN the system creates an active `ESTUDIANTE` account
- AND returns a success response without exposing the password hash.

#### Scenario: Duplicate email registration
- GIVEN an email already registered
- WHEN a new registration uses that email
- THEN the system returns a 409 conflict error.

### Requirement: User Login
The system MUST authenticate users by email and password and issue a signed JWT for active accounts only.

#### Scenario: Successful login
- GIVEN an active user with valid credentials
- WHEN the user logs in
- THEN the system returns a signed JWT containing `userId`, `role`, and `email`.

#### Scenario: Inactive user login
- GIVEN a user with `isActive` set to false
- WHEN the user attempts to log in
- THEN the system returns a 403 forbidden error.

### Requirement: Authenticated Session
The system MUST verify the JWT on protected routes and make the authenticated user's identity available to handlers.

#### Scenario: Access protected route with valid token
- GIVEN a request with a valid `Authorization: Bearer <token>` header
- WHEN the request reaches a protected endpoint
- THEN the system allows access and exposes the user's `id` and `role`.

#### Scenario: Access protected route without token
- GIVEN a request without an `Authorization` header
- WHEN the request reaches a protected endpoint
- THEN the system returns a 401 unauthorized error.

### Requirement: Role-Based Guards
The system MUST reject requests when the authenticated user's role does not match the required role for an endpoint.

#### Scenario: Student accesses admin endpoint
- GIVEN an authenticated `ESTUDIANTE` user
- WHEN the user calls an endpoint restricted to `ADMIN`
- THEN the system returns a 403 forbidden error.
