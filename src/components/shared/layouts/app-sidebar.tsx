"use client";

import { Headset, LayoutDashboard } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    href: "/dashboard",
    label: "dashboard",
    icon: LayoutDashboard,
  },
] as const;

type AppSidebarContentProps = {
  onNavigate?: () => void;
};

export function AppSidebarContent({ onNavigate }: AppSidebarContentProps) {
  const t = useTranslations("Navigation");
  const pathname = usePathname();

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex h-14 items-center gap-3 border-b px-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Headset className="size-5" aria-hidden="true" />
        </div>

        <span className="font-semibold tracking-tight">IT Helpdesk</span>
      </div>

      <nav aria-label={t("mainNavigation")} className="space-y-1 p-3">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />

              <span>{t(item.label)}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function AppSidebar() {
  return (
    <aside className="hidden border-r bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-svh md:w-64 md:shrink-0 md:self-start md:flex-col md:overflow-y-auto">
      <AppSidebarContent />
    </aside>
  );
}
