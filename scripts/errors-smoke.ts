import assert from "node:assert/strict";

import { AppError } from "../src/lib/errors/app-error";
import { toPublicError } from "../src/lib/errors/public-error";

// 1. Native Error inheritance
const notFound = new AppError("NOT_FOUND", "Ticket not found");

assert.ok(notFound instanceof Error);
assert.ok(notFound instanceof AppError);

console.log("[OK] Error inheritance");

// 2. Error properties
assert.equal(notFound.name, "AppError");
assert.equal(notFound.code, "NOT_FOUND");
assert.equal(notFound.message, "Ticket not found");

console.log("[OK] Error properties");

// 3. Expected application error
assert.deepEqual(toPublicError(notFound), {
  code: "NOT_FOUND",
});

console.log("[OK] Expected error conversion");

// 4. Unexpected technical error
const technicalError = new Error("Database connection failed");

assert.deepEqual(toPublicError(technicalError), {
  code: "INTERNAL_ERROR",
});

console.log("[OK] Unexpected error conversion");

// 5. Unknown thrown values
for (const value of [null, undefined, 42, "error", {}]) {
  assert.deepEqual(toPublicError(value), {
    code: "INTERNAL_ERROR",
  });
}

console.log("[OK] Unknown values handled");

// 6. Preserve the original error
const conflict = new AppError("CONFLICT", "Duplicate resource", {
  cause: technicalError,
});

assert.equal(conflict.cause, technicalError);

console.log("[OK] Original error preserved");

// 7. Prevent sensitive information disclosure
assert.deepEqual(toPublicError(conflict), {
  code: "CONFLICT",
});

console.log("[OK] Internal details are not exposed");

console.log("\nApplication error smoke tests passed.");
