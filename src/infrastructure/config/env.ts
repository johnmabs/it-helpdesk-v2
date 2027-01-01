import { env as runtimeEnv } from "node:process";

import { z } from "zod";

type EnvInput = Record<string, string | undefined>;

const databaseEnvSchema = z.object({
  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
    hostname: /.+/,
  }),
});

const authEnvSchema = z.object({
  BETTER_AUTH_SECRET: z.string().min(32),

  BETTER_AUTH_URL: z.url({
    protocol: /^https?$/,
  }),
});

function parseEnv<T>(schema: z.ZodType<T>, values: EnvInput): T {
  const result = schema.safeParse(values);

  if (!result.success) {
    const invalidVariables = result.error.issues
      .map((issue) => issue.path.join("."))
      .join(", ");

    throw new Error(`Invalid environment configuration: ${invalidVariables}`);
  }

  return result.data;
}

export function getDatabaseEnv(values: EnvInput = runtimeEnv) {
  return parseEnv(databaseEnvSchema, values);
}

export function getAuthEnv(values: EnvInput = runtimeEnv) {
  return parseEnv(authEnvSchema, values);
}
