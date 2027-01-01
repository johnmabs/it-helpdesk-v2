import "dotenv/config";

import { hashPassword } from "better-auth/crypto";
import { z } from "zod";

import { getDatabaseEnv } from "../src/infrastructure/config/env";
import { AppError } from "../src/lib/errors/app-error";
import { parseInput } from "../src/lib/validation/parse-input";

const bootstrapAdminSchema = z.object({
  name: z.string().trim().min(1),

  email: z.string().trim().toLowerCase().pipe(z.email()),

  password: z.string().min(12).max(128),
});

function assertDevelopmentDatabase(): void {
  const { DATABASE_URL } = getDatabaseEnv();
  const url = new URL(DATABASE_URL);

  const isLocalDatabase =
    process.env.NODE_ENV !== "production" &&
    url.hostname === "127.0.0.1" &&
    url.port === "5433" &&
    url.pathname === "/it_helpdesk" &&
    (url.searchParams.get("schema") ?? "public") === "public";

  if (!isLocalDatabase) {
    throw new AppError(
      "FORBIDDEN",
      "Admin bootstrap is restricted to the local development database",
    );
  }
}

async function main(): Promise<void> {
  assertDevelopmentDatabase();

  const input = parseInput(bootstrapAdminSchema, {
    name: process.env.BOOTSTRAP_ADMIN_NAME,
    email: process.env.BOOTSTRAP_ADMIN_EMAIL,
    password: process.env.BOOTSTRAP_ADMIN_PASSWORD,
  });

  console.log("[OK] Bootstrap configuration validated");

  const passwordHash = await hashPassword(input.password);

  console.log("[OK] Password securely hashed");

  const { prisma } = await import("../src/infrastructure/database/prisma");

  try {
    await prisma.$transaction(
      async (tx) => {
        // Prevent repeated administrator initialization.
        const existingAdmin = await tx.user.findFirst({
          where: {
            role: "ADMIN",
          },
          select: {
            id: true,
          },
        });

        if (existingAdmin) {
          throw new AppError("CONFLICT", "An administrator already exists");
        }

        // Never promote or overwrite an existing account.
        const existingUser = await tx.user.findUnique({
          where: {
            email: input.email,
          },
          select: {
            id: true,
          },
        });

        if (existingUser) {
          throw new AppError(
            "CONFLICT",
            "A user with this email already exists",
          );
        }

        const user = await tx.user.create({
          data: {
            name: input.name,
            email: input.email,
            role: "ADMIN",
            isActive: true,
          },
          select: {
            id: true,
          },
        });

        const account = await tx.account.create({
          data: {
            userId: user.id,
            accountId: user.id,
            providerId: "credential",
            password: passwordHash,
          },
          select: {
            id: true,
          },
        });

        const uuidV7Schema = z.uuidv7();

        if (
          !uuidV7Schema.safeParse(user.id).success ||
          !uuidV7Schema.safeParse(account.id).success
        ) {
          throw new AppError(
            "BUSINESS_RULE_VIOLATION",
            "Expected native UUID v7 identifiers",
          );
        }
      },
      {
        isolationLevel: "Serializable",
      },
    );

    console.log("[OK] Administrator created");
    console.log("[OK] Credential account created");
    console.log("[OK] Native UUID v7 identifiers verified");

    console.log("\nAdministrator bootstrap completed.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  if (error instanceof AppError) {
    console.error(`[FAILED] ${error.code}: ${error.message}`);
  } else {
    console.error("[FAILED] Unexpected bootstrap error");
  }

  process.exitCode = 1;
});
