import "dotenv/config";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { getAuthEnv } from "../../../infrastructure/config/env";
import { prisma } from "../../../infrastructure/database/prisma";

const { BETTER_AUTH_SECRET, BETTER_AUTH_URL } = getAuthEnv();

export const auth = betterAuth({
  appName: "IT Helpdesk",

  secret: BETTER_AUTH_SECRET,
  baseURL: BETTER_AUTH_URL,

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
  },

  user: {
    additionalFields: {
      role: {
        type: ["USER", "TECHNICIAN", "ADMIN"],
        required: true,
        defaultValue: "USER",
        input: false,
      },

      isActive: {
        type: "boolean",
        required: true,
        defaultValue: true,
        input: false,
      },
    },
  },

  advanced: {
    database: {
      generateId: false,
    },
  },
});
