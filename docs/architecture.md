# IT Helpdesk — Architecture

## Architecture overview

IT Helpdesk is designed as a modular monolith built with
Next.js, TypeScript, PostgreSQL, Prisma ORM and Better Auth.

The application is organized around business modules with
a pragmatic separation of responsibilities.

## Project structure

- `src/app`: routing and application entry points.
- `src/components`: shared UI components.
- `src/i18n`: internationalization.
- `src/modules`: business modules.
- `src/infrastructure`: shared technical infrastructure.
- `src/lib`: generic utilities.
- `src/generated`: generated code.
- `prisma`: database schema and migrations.
- `scripts`: development and maintenance scripts.
- `messages`: translation dictionaries.

## Business modules

- Auth
- Users
- Categories
- Tickets
- Audit
- Dashboard

The Tickets module owns ticket-related operations,
including comments, attachments and ticket history.

## Module organization

Depending on its complexity, a module may contain:

- `domain`: business concepts and rules.
- `application`: use cases and orchestration.
- `infrastructure`: technical implementations.
- `presentation`: module-specific UI components.

## Architectural principles

- Separation of concerns.
- Explicit module responsibilities.
- Business logic separated from UI components.
- Framework-independent domain logic where practical.
- Type safety.
- Progressive implementation.
- Avoidance of premature abstractions.

## Persistence

PostgreSQL 18 is the relational database.

Prisma ORM provides database access and schema migrations.

Entity identifiers use UUID version 7 generated natively
by PostgreSQL.

## Internationalization

French and English are supported from the beginning
using next-intl.
