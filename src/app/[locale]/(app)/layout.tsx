import type { ReactNode } from "react";

import { AppHeader } from "@/components/shared/layouts/app-header";
import { AppSidebar } from "@/components/shared/layouts/app-sidebar";

import { getCurrentSession } from "@/modules/auth/infrastructure/session";

type AppLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default async function AppLayout({ children }: AppLayoutProps) {
  const session = await getCurrentSession();

  const user = session
    ? {
        name: session.user.name,
        role: session.user.role,
      }
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <AppSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader user={user} />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
