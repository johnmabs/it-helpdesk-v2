import assert from "node:assert/strict";

import { z } from "zod";

import { AppError } from "../src/lib/errors/app-error";
import { toPublicError } from "../src/lib/errors/public-error";
import { parseInput } from "../src/lib/validation/parse-input";

const schema = z.strictObject({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  categoryId: z.uuidv7(),
});

const validInput = {
  title: "Printer issue",
  description: "Unable to print",
  categoryId: "019b6f0a-1234-7abc-8def-123456789abc",
};

function isValidationError(error: unknown): boolean {
  return error instanceof AppError && error.code === "VALIDATION_ERROR";
}

// 1. Valid input
assert.deepEqual(parseInput(schema, validInput), validInput);

console.log("[OK] Valid input accepted");

// 2. Input normalization
const normalized = parseInput(schema, {
  ...validInput,
  title: "  Printer issue  ",
});

assert.equal(normalized.title, "Printer issue");

console.log("[OK] Input normalization");

// 3. Missing required fields
assert.throws(() => parseInput(schema, {}), isValidationError);

console.log("[OK] Missing fields rejected");

// 4. Invalid field type
assert.throws(
  () =>
    parseInput(schema, {
      ...validInput,
      title: 123,
    }),
  isValidationError,
);

console.log("[OK] Invalid field type rejected");

// 5. Blank title
assert.throws(
  () =>
    parseInput(schema, {
      ...validInput,
      title: "   ",
    }),
  isValidationError,
);

console.log("[OK] Blank title rejected");

// 6. Invalid UUID
assert.throws(
  () =>
    parseInput(schema, {
      ...validInput,
      categoryId: "invalid-uuid",
    }),
  isValidationError,
);

console.log("[OK] Invalid UUID rejected");

// 7. Unexpected fields
assert.throws(
  () =>
    parseInput(schema, {
      ...validInput,
      role: "ADMIN",
    }),
  isValidationError,
);

console.log("[OK] Unexpected fields rejected");

// 8. Preserve the original Zod error
assert.throws(
  () => parseInput(schema, null),
  (error: unknown) =>
    error instanceof AppError &&
    error.code === "VALIDATION_ERROR" &&
    error.cause instanceof z.ZodError,
);

console.log("[OK] Original Zod error preserved");

// 9. Safe public error conversion
assert.throws(
  () => parseInput(schema, {}),
  (error: unknown) => {
    assert.deepEqual(toPublicError(error), {
      code: "VALIDATION_ERROR",
    });

    return true;
  },
);

console.log("[OK] Safe public error conversion");

console.log("\nInput validation smoke tests passed.");
