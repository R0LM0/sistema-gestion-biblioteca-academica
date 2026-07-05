# User Management Specification

## Purpose
Allow administrators to manage system accounts, assign roles, and activate or deactivate users.

## Data Model Expectations
- `User` entity contains `id`, `email`, `passwordHash`, `name`, `role`, `isActive`, `createdAt`, `updatedAt`.
- `role` is one of `ADMIN`, `BIBLIOTECARIO`, `ESTUDIANTE`.

## API Contract Summary

| Method | Route | Auth | Roles | Description |
|--------|-------|------|-------|-------------|
| GET | `/api/users` | Yes | ADMIN | List all users. |
| POST | `/api/users` | Yes | ADMIN | Create a user with a chosen role. |
| GET | `/api/users/:id` | Yes | ADMIN | Get a single user. |
| PUT | `/api/users/:id` | Yes | ADMIN | Update a user's data or role. |
| PATCH | `/api/users/:id/status` | Yes | ADMIN | Activate or deactivate a user. |

## Role/Permission Matrix

| Action | ADMIN | BIBLIOTECARIO | ESTUDIANTE |
|--------|-------|---------------|------------|
| List users | Yes | No | No |
| Create user | Yes | No | No |
| Update user | Yes | No | No |
| Delete user | Yes | No | No |

## Requirements

### Requirement: List Users
The system MUST allow ADMIN users to retrieve a paginated list of all registered users.

#### Scenario: Admin lists users
- GIVEN an authenticated ADMIN
- WHEN the admin requests the user list
- THEN the system returns users with `id`, `email`, `name`, `role`, and `isActive`.

### Requirement: Create User
The system MUST allow ADMIN users to create accounts for any role and skip client-side registration.

#### Scenario: Admin creates a librarian
- GIVEN an authenticated ADMIN
- WHEN the admin submits name, email, password, and role `BIBLIOTECARIO`
- THEN the system creates an active user with that role.

#### Scenario: Duplicate email on admin creation
- GIVEN an email already in use
- WHEN an ADMIN creates a user with that email
- THEN the system returns a 409 conflict error.

### Requirement: Update User
The system MUST allow ADMIN users to change a user's role and active status.

#### Scenario: Admin deactivates a user
- GIVEN an existing active user
- WHEN an ADMIN sets `isActive` to false
- THEN the system persists the change and the user can no longer log in.

#### Scenario: Admin updates self role
- GIVEN the authenticated ADMIN account
- WHEN the admin attempts to remove their own ADMIN role
- THEN the system returns a 400 bad request error to prevent lockout.

### Requirement: Delete User
The system MUST allow ADMIN users to delete accounts but MUST prevent self-deletion.

#### Scenario: Admin deletes another user
- GIVEN an existing user other than the authenticated admin
- WHEN the admin requests deletion
- THEN the system removes the account.

#### Scenario: Admin deletes self
- GIVEN the authenticated ADMIN account
- WHEN the admin requests deletion of their own account
- THEN the system returns a 400 bad request error.
