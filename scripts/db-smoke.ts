import "dotenv/config";

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { getDatabaseEnv } from "../src/infrastructure/config/env";

function assertUuidV7(id: string): void {
  assert.match(
    id,
    /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  );
}

function assertDevelopmentDatabase(): void {
  const { DATABASE_URL } = getDatabaseEnv();

  const url = new URL(DATABASE_URL);

  assert.ok(
    process.env.NODE_ENV !== "production" &&
      url.hostname === "127.0.0.1" &&
      url.port === "5433" &&
      url.pathname === "/it_helpdesk" &&
      (url.searchParams.get("schema") ?? "public") === "public",
    "Smoke tests must run against the local development database",
  );
}

async function main(): Promise<void> {
  assertDevelopmentDatabase();

  const { prisma } = await import("../src/infrastructure/database/prisma");

  const email = `smoke-${randomUUID()}@example.invalid`;
  const categoryCode = `SMOKE_${randomUUID()}`;

  const rollback = new Error("Intentional rollback");

  try {
    await prisma.$connect();

    console.log("[OK] Database connection");

    await assert.rejects(
      prisma.$transaction(async (tx) => {
        // 1. Create a user
        const user = await tx.user.create({
          data: {
            name: "Smoke Test User",
            email,
          },
        });

        assertUuidV7(user.id);
        assert.equal(user.role, "USER");
        assert.equal(user.isActive, true);
        assert.equal(user.emailVerified, false);

        console.log("[OK] User creation and defaults");

        // 2. Create a category
        const category = await tx.category.create({
          data: {
            code: categoryCode,
            nameFr: "Catégorie de test",
            nameEn: "Test category",
          },
        });

        assertUuidV7(category.id);
        assert.equal(category.isActive, true);

        console.log("[OK] Category creation");

        // 3. Create a ticket
        const ticket = await tx.ticket.create({
          data: {
            title: "Smoke test ticket",
            description: "Database persistence verification",
            requesterId: user.id,
            categoryId: category.id,
          },
        });

        assertUuidV7(ticket.id);
        assert.ok(ticket.number > 0);
        assert.equal(ticket.status, "OPEN");
        assert.equal(ticket.priority, "MEDIUM");
        assert.equal(ticket.assigneeId, null);

        console.log("[OK] Ticket creation and defaults");

        // 4. Create the initial history entry
        const history = await tx.ticketHistory.create({
          data: {
            ticketId: ticket.id,
            actorId: user.id,
            event: "CREATED",
          },
        });

        assertUuidV7(history.id);

        console.log("[OK] Ticket history creation");

        // 5. Create a comment
        const comment = await tx.comment.create({
          data: {
            ticketId: ticket.id,
            authorId: user.id,
            content: "Smoke test comment",
          },
        });

        assertUuidV7(comment.id);
        assert.equal(comment.visibility, "PUBLIC");

        console.log("[OK] Comment creation");

        // 6. Read the ticket and its relations
        const result = await tx.ticket.findUniqueOrThrow({
          where: {
            id: ticket.id,
          },
          include: {
            requester: true,
            category: true,
            comments: true,
            history: true,
          },
        });

        assert.equal(result.requester.id, user.id);
        assert.equal(result.category.id, category.id);
        assert.equal(result.comments.length, 1);
        assert.equal(result.history.length, 1);

        console.log("[OK] Relational queries");

        // 7. Update the ticket
        const updatedTicket = await tx.ticket.update({
          where: {
            id: ticket.id,
          },
          data: {
            priority: "HIGH",
          },
        });

        assert.equal(updatedTicket.priority, "HIGH");

        await tx.ticketHistory.create({
          data: {
            ticketId: ticket.id,
            actorId: user.id,
            event: "PRIORITY_CHANGED",
            changes: {
              previous: "MEDIUM",
              current: "HIGH",
            },
          },
        });

        console.log("[OK] Ticket update");

        // Roll back all test data
        throw rollback;
      }),
      (error: unknown) => error === rollback,
    );

    // 8. Verify transaction rollback
    assert.equal(
      await prisma.user.findUnique({
        where: { email },
      }),
      null,
    );

    assert.equal(
      await prisma.category.findUnique({
        where: { code: categoryCode },
      }),
      null,
    );

    console.log("[OK] Transaction rollback");

    // 9. Verify the unique constraint
    await assert.rejects(
      prisma.$transaction(async (tx) => {
        const data = {
          code: categoryCode,
          nameFr: "Test",
          nameEn: "Test",
        };

        await tx.category.create({ data });
        await tx.category.create({ data });

        throw new Error("Unique constraint was not enforced");
      }),
      { code: "P2002" },
    );

    console.log("[OK] Unique constraint");

    // 10. Verify foreign key constraints
    await assert.rejects(
      prisma.$transaction(async (tx) => {
        await tx.ticket.create({
          data: {
            title: "Invalid ticket",
            description: "Foreign key constraint test",
            requesterId: randomUUID(),
            categoryId: randomUUID(),
          },
        });

        throw new Error("Foreign key constraint was not enforced");
      }),
      { code: "P2003" },
    );

    console.log("[OK] Foreign key constraint");

    console.log("\nDatabase smoke tests passed.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("[FAILED]", error);
  process.exitCode = 1;
});
