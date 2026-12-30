import "dotenv/config";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "../../../infrastructure/database/prisma";

export const auth = betterAuth({
  appName: "IT Helpdesk",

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
