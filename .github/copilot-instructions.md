# Project Engineering Rules
- Follow strict Test-Driven Development (TDD): write failing Jest + Supertest tests BEFORE implementation code.
- Architecture: routes -> controllers -> services -> repositories (SOLID principles, single responsibility).
- Stack: Node.js, TypeScript, Express, Prisma (SQLite file), Zod validation, JWT + bcryptjs.
- Never use in-memory SQLite (:memory:); always use a persistent SQLite file.
- Wrap ticket booking and cancellation in atomic Prisma $transaction blocks to prevent overbooking.
