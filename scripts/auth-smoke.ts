import { z } from "zod";

const baseURL = "http://localhost:3000";

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(12).max(128),
});

const sessionSchema = z.object({
  user: z.object({
    id: z.uuidv7(),
    role: z.literal("ADMIN"),
    isActive: z.literal(true),
  }),

  session: z.object({
    id: z.uuidv7(),
    userId: z.uuidv7(),
  }),
});

async function getSession(cookie?: string): Promise<unknown> {
  const response = await fetch(`${baseURL}/api/auth/get-session`, {
    headers: cookie ? { Cookie: cookie } : {},
    redirect: "error",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Session request failed");
  }

  return response.json();
}

async function signOut(cookie: string): Promise<void> {
  const response = await fetch(`${baseURL}/api/auth/sign-out`, {
    method: "POST",
    headers: {
      Origin: baseURL,
      Cookie: cookie,
    },
    redirect: "error",
  });

  if (!response.ok) {
    throw new Error("Sign-out failed");
  }
}

async function main() {
  let cookie: string | undefined;
  let step = "Environment validation";

  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Production environment forbidden");
    }

    const credentials = credentialsSchema.parse({
      email: process.env.AUTH_SMOKE_EMAIL,
      password: process.env.AUTH_SMOKE_PASSWORD,
    });

    console.log("[OK] Test credentials validated");

    step = "Anonymous session";

    if ((await getSession()) !== null) {
      throw new Error("Unexpected anonymous session");
    }

    console.log("[OK] Anonymous session");

    step = "Email and password authentication";

    const response = await fetch(`${baseURL}/api/auth/sign-in/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: baseURL,
      },
      body: JSON.stringify({
        ...credentials,
        rememberMe: false,
      }),
      redirect: "error",
    });

    if (!response.ok) {
      console.error(`HTTP status: ${response.status}`);
      throw new Error("Authentication failed");
    }

    console.log("[OK] Email and password authentication");

    step = "Session cookie extraction";

    cookie = response.headers
      .getSetCookie()
      .map((value) => value.split(";")[0])
      .join("; ");

    if (!cookie) {
      throw new Error("Missing session cookie");
    }

    console.log("[OK] Session cookie received");

    step = "Authenticated session";

    const result = sessionSchema.safeParse(await getSession(cookie));

    if (!result.success) {
      throw new Error("Invalid administrator session");
    }

    console.log("[OK] Authenticated session");
    console.log("[OK] Administrator role");
    console.log("[OK] Active user");
    console.log("[OK] User UUID v7");
    console.log("[OK] Session UUID v7");

    step = "Session ownership";

    if (result.data.user.id !== result.data.session.userId) {
      throw new Error("Invalid session owner");
    }

    console.log("[OK] Session ownership");

    step = "Sign-out";

    await signOut(cookie);

    console.log("[OK] Sign-out");

    step = "Session invalidation";

    if ((await getSession(cookie)) !== null) {
      throw new Error("Session is still valid");
    }

    cookie = undefined;

    console.log("[OK] Session invalidation");
    console.log("\nAuthentication smoke tests passed.");
  } catch {
    console.error(`[FAIL] ${step}`);
    process.exitCode = 1;
  } finally {
    if (cookie) {
      try {
        await signOut(cookie);
      } catch {
        console.error("[WARN] Session cleanup failed");
        process.exitCode = 1;
      }
    }
  }
}

void main();
