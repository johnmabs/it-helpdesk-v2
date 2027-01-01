import { z } from "zod";

import { AppError } from "../errors/app-error";

export function parseInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);

  if (!result.success) {
    throw new AppError("VALIDATION_ERROR", "Invalid input data", {
      cause: result.error,
    });
  }

  return result.data;
}
