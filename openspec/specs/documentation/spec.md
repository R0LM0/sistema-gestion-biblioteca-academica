# Documentation Specification

## Purpose
Document the project so a new developer or reviewer can install, understand, run, and deploy the system without insider knowledge.

## Artifacts

| Artifact | Path | Purpose |
|----------|------|---------|
| README | `README.md` | Setup, scripts, test users, stack overview. |
| Environment example | `.env.example` | Required environment variables. |
| Architecture diagram | `docs/architecture.md` | Mermaid component diagram. |
| ER diagram | `docs/er-diagram.md` | Mermaid entity-relationship diagram. |
| Business rules | `docs/business-rules.md` | Domain rules and role definitions. |
| Deploy guide | `docs/deploy.md` | Vercel and Neon deployment steps. |

## Requirements

### Requirement: README Setup Instructions
The system MUST include a README with step-by-step local setup instructions.

#### Scenario: New developer onboarding
- GIVEN a developer clones the repository
- WHEN they follow the README
- THEN they can install dependencies, run migrations, seed the database, and start the dev server.

### Requirement: Environment Variables Example
The system MUST provide a `.env.example` listing all required and optional environment variables.

#### Scenario: Configure environment
- GIVEN a new environment setup
- WHEN the developer copies `.env.example` to `.env`
- THEN all required variables are documented with comments explaining their purpose.

### Requirement: Architecture Diagram
The system MUST document the high-level architecture with a Mermaid diagram.

#### Scenario: Review architecture
- GIVEN a reviewer opens `docs/architecture.md`
- WHEN they view the diagram
- THEN they see the Next.js frontend, Route Handlers, service layer, Prisma, and Neon database.

### Requirement: Entity-Relationship Diagram
The system MUST document the data model with a Mermaid ER diagram.

#### Scenario: Review data model
- GIVEN a reviewer opens `docs/er-diagram.md`
- WHEN they view the diagram
- THEN they see `User`, `Author`, `Category`, `Book`, `BookCopy`, `Loan`, and their relationships.

### Requirement: Deployment Guide
The system MUST include a guide for deploying to Vercel with Neon PostgreSQL.

#### Scenario: Deploy to production
- GIVEN a production environment
- WHEN the deployer follows `docs/deploy.md`
- THEN they configure the database, environment variables, build command, and verify the deployment.
