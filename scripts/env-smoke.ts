import assert from "node:assert/strict";

import { getAuthEnv, getDatabaseEnv } from "../src/infrastructure/config/env";

const databaseUrl = "postgresql://localhost:5433/it_helpdesk";

const authUrl = "http://localhost:3000";

// Fake value for validation tests only.
const authSecret = "a".repeat(32);

// 1. Valid database configuration
assert.deepEqual(
  getDatabaseEnv({
    DATABASE_URL: databaseUrl,
  }),
  {
    DATABASE_URL: databaseUrl,
  },
);

console.log("[OK] Valid database configuration");

// 2. Missing database URL
assert.throws(
  () => getDatabaseEnv({}),
  /Invalid environment configuration: DATABASE_URL/,
);

console.log("[OK] Missing database URL rejected");

// 3. Invalid database protocol
assert.throws(
  () =>
    getDatabaseEnv({
      DATABASE_URL: "https://example.com",
    }),
  /Invalid environment configuration: DATABASE_URL/,
);

console.log("[OK] Invalid database protocol rejected");

// 4. Valid authentication configuration
assert.deepEqual(
  getAuthEnv({
    BETTER_AUTH_SECRET: authSecret,
    BETTER_AUTH_URL: authUrl,
  }),
  {
    BETTER_AUTH_SECRET: authSecret,
    BETTER_AUTH_URL: authUrl,
  },
);

console.log("[OK] Valid authentication configuration");

// 5. Invalid authentication secret
assert.throws(
  () =>
    getAuthEnv({
      BETTER_AUTH_SECRET: "short-secret",
      BETTER_AUTH_URL: authUrl,
    }),
  /Invalid environment configuration: BETTER_AUTH_SECRET/,
);

console.log("[OK] Short authentication secret rejected");

// 6. Invalid authentication URL
assert.throws(
  () =>
    getAuthEnv({
      BETTER_AUTH_SECRET: authSecret,
      BETTER_AUTH_URL: "ftp://localhost",
    }),
  /Invalid environment configuration: BETTER_AUTH_URL/,
);

console.log("[OK] Invalid authentication URL rejected");

// 7. Ensure sensitive values are not exposed
assert.throws(
  () =>
    getDatabaseEnv({
      DATABASE_URL: "invalid-sensitive-value",
    }),
  (error: unknown) =>
    error instanceof Error &&
    error.message === "Invalid environment configuration: DATABASE_URL",
);

console.log("[OK] Sensitive values are not exposed");

console.log("\nEnvironment smoke tests passed.");
