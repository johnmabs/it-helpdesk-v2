import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/modules/auth/infrastructure/auth.server";

export const runtime = "nodejs";

export const { GET, POST } = toNextJsHandler(auth);
